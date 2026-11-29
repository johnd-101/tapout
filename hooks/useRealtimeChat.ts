'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, isAdmin } from '@/lib/supabase';

type Msg = {
  id: string;
  content: string;
  userEmail: string;
  roomId: string;
  createdAt: string;
};

export function useRealtimeChat(roomId: string | null, userEmail: string | null) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Mobile-first: detect mobile for smaller limits
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const messageLimit = isMobile ? 100 : 200;

  // Mobile-first: track online/offline
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadMessages = useCallback(async () => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await supabase
        .from('Message')
        .select('*')
        .eq('roomId', roomId)
        .order('createdAt', { ascending: true })
        .limit(messageLimit);
      if (res.error) {
        console.warn('Load error:', res.error.message);
      } else if (res.data) {
        const mapped = res.data.map((m: any) => ({
          id: m.id,
          content: m.content,
          userEmail: m.userEmail,
          roomId: m.roomId,
          createdAt: m.createdAt,
        }));
        setMessages(mapped);
      }
    } finally {
      setLoading(false);
    }
  }, [roomId, messageLimit]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Mobile-first: reload when app comes back to foreground
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && roomId) {
        loadMessages();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [roomId, loadMessages]);

  useEffect(() => {
    if (!roomId) return;

    const channel = supabase.channel('room-' + roomId, {
      config: { broadcast: { self: true } }
    });

    channel
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'Message',
        filter: 'roomId=eq.' + roomId
      }, (payload) => {
        const m = payload.new as any;
        setMessages((prev) => {
          const exists = prev.find((x) => x.id === m.id);
          if (exists) return prev;
          // Mobile-first: keep array bounded
          const next = [...prev, {
            id: m.id,
            content: m.content,
            userEmail: m.userEmail,
            roomId: m.roomId,
            createdAt: m.createdAt
          }];
          if (next.length > messageLimit) return next.slice(-messageLimit);
          return next;
        });
      })
      .on('broadcast', { event: 'typing' }, (event) => {
        const payload = event.payload as any;
        if (payload.roomId !== roomId) return;
        setTypingUsers((prev) => {
          if (payload.isTyping) {
            if (prev.includes(payload.email)) return prev;
            return [...prev, payload.email];
          }
          return prev.filter((e) => e !== payload.email);
        });
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const allPresences = Object.values(state) as any[];
        const emails: string[] = [];
        allPresences.forEach((arr: any) => {
          arr.forEach((p: any) => {
            if (p.email) emails.push(p.email);
          });
        });
        const unique = Array.from(new Set(emails));
        setOnlineUsers(unique);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && userEmail) {
          await channel.track({ email: userEmail, online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, userEmail, messageLimit]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || !roomId || !userEmail) return;
    const trimmed = content.trim();
    const tempId = 'temp-' + Date.now();
    const optimistic: Msg = {
      id: tempId,
      content: trimmed,
      userEmail: userEmail,
      roomId: roomId,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => {
      const next = [...prev, optimistic];
      if (next.length > messageLimit) return next.slice(-messageLimit);
      return next;
    });

    // Mobile-first: if offline, keep locally and return
    if (!isOnline) {
      console.warn('Offline - message queued locally');
      setMessages((prev) => prev.map((m) => {
        if (m.id === tempId) return { ...m, id: 'offline-' + Date.now() };
        return m;
      }));
      return;
    }

    try {
      const result = await supabase.from('Message').insert({
        content: trimmed,
        roomId: roomId,
        userEmail: userEmail
      }).select().single();

      if (result.error) {
        console.warn('Insert failed, keep local:', result.error.message);
        setMessages((prev) => prev.map((m) => {
          if (m.id === tempId) return { ...m, id: 'local-' + Date.now() };
          return m;
        }));
        return;
      }

      if (result.data) {
        const data = result.data as any;
        setMessages((prev) => prev.map((m) => {
          if (m.id === tempId) return {
            id: data.id,
            content: data.content,
            userEmail: data.userEmail,
            roomId: data.roomId,
            createdAt: data.createdAt
          };
          return m;
        }));
      }
    } catch (e) {
      console.error('send error', e);
    }
  };

  // Mobile-first: debounced typing to save battery/data
  const sendTyping = (isTyping: boolean) => {
    if (!roomId || !userEmail) return;
    if (!isOnline) return;

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    if (isTyping) {
      const ch = supabase.channel('room-' + roomId + '-typing');
      ch.subscribe((s) => {
        if (s === 'SUBSCRIBED') {
          ch.send({
            type: 'broadcast',
            event: 'typing',
            payload: { email: userEmail, roomId: roomId, isTyping: true }
          });
        }
      });
      // Auto-stop typing after 3s (mobile saves data)
      typingTimeoutRef.current = setTimeout(() => {
        const ch2 = supabase.channel('room-' + roomId + '-typing');
        ch2.subscribe((s) => {
          if (s === 'SUBSCRIBED') {
            ch2.send({
              type: 'broadcast',
              event: 'typing',
              payload: { email: userEmail, roomId: roomId, isTyping: false }
            });
          }
        });
      }, 3000);
    } else {
      const ch = supabase.channel('room-' + roomId + '-typing');
      ch.subscribe((s) => {
        if (s === 'SUBSCRIBED') {
          ch.send({
            type: 'broadcast',
            event: 'typing',
            payload: { email: userEmail, roomId: roomId, isTyping: false }
          });
        }
      });
    }
  };

  const deleteMessage = async (id: string, ownerEmail: string) => {
    const admin = isAdmin(userEmail);
    if (ownerEmail !== userEmail && !admin) {
      alert('Only owner or admin can delete');
      return;
    }
    try {
      const res = await supabase.from('Message').delete().eq('id', id);
      if (res.error) console.warn('DB delete failed:', res.error.message);
    } finally {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return {
    messages,
    typingUsers,
    onlineUsers,
    loading,
    isOnline,
    sendMessage,
    sendTyping,
    deleteMessage,
    setMessages,
    reload: loadMessages
  };
}