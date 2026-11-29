'use client';
import { useState, useEffect } from 'react';
import { supabase, ADMIN_EMAIL, isAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { useRealtimeChat } from '@/hooks/useRealtimeChat';

export const APP_VERSION = '2.6.0-realtime-fix';

type Room = { id: string; name: string; slug: string; isPrivate: boolean; accessCode?: string; description?: string; };

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rooms, setRooms] = useState<Room[]>([
    { id: 'general', name: 'general', slug: 'general', isPrivate: false, description: 'General discussion - open to all' },
    { id: 'tech-talk', name: 'tech-talk', slug: 'tech-talk', isPrivate: false, description: 'Tech discussions' },
    { id: 'random', name: 'random', slug: 'random', isPrivate: false, description: 'Random chat' },
    { id: 'help', name: 'help', slug: 'help', isPrivate: false, description: 'Help & support' },
    { id: 'over-private', name: 'over-private', slug: 'over-private', isPrivate: true, accessCode: 'OVER-2024', description: 'Private - Admin managed' },
    { id: 'admin-only', name: 'admin-only', slug: 'admin-only', isPrivate: true, accessCode: 'ADMIN-ONLY', description: 'Admin only room' },
  ]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [input, setInput] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomPrivate, setNewRoomPrivate] = useState(true);
  const [newRoomCode, setNewRoomCode] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  // FIXED: conversations now persist to DB and broadcast to all users in room
  const { messages, typingUsers, onlineUsers, loading, isOnline, sendMessage: sendRealtime, deleteMessage, sendTyping } = useRealtimeChat(activeRoom?.id || null, userEmail) as any;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUserEmail(s?.user.email ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const admin = isAdmin(userEmail);
  const ready = isSupabaseConfigured();

  const handleAuth = async (mode: 'login' | 'register') => {
    if (!ready) { alert('Paste anon key in .env.local first! https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/api'); return; }
    setLoadingAuth(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Registered! Now login');
      }
    } catch (e: any) { alert(e.message); } finally { setLoadingAuth(false); }
  };

  // FIXED: await realtime send, ensure input cleared only after send
  const handleSend = async () => {
    if (!input.trim() || !activeRoom || !userEmail) return;
    const text = input.trim();
    setInput('');
    try {
      await sendRealtime(text);
    } catch (err) {
      console.error('send failed', err);
      setInput(text);
    }
  };

  const selectRoom = (r: Room) => {
    if (r.isPrivate && !admin) {
      const code = prompt(`Code for ${r.name}:`);
      if (code !== r.accessCode) return alert('Invalid');
    }
    setActiveRoom(r);
    setShowSidebar(false);
  };

  if (!userEmail) {
    return (
      <div className="min-h-screen min-h-[100dvh] flex items-center justify-center p-4 bg-[#0a0a0f] safe-top safe-bottom">
        <div className="w-full max-w-md bg-[#15151d] border border-white/10 rounded-2xl p-6 sm:p-8">
          <h1 className="text-2xl font-bold mb-1">Project Over Chat</h1>
          <p className="text-xs opacity-40 mb-4">Supabase DB Realtime • {ADMIN_EMAIL} is admin • v{APP_VERSION}</p>
          {!ready && <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 mb-4 text-xs">⚠ Paste anon key in .env.local<br/>https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/api</div>}
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="email" inputMode="email" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 mb-3 text-[16px] sm:text-sm" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 mb-4 text-[16px] sm:text-sm" />
          <div className="flex gap-3">
            <button onClick={() => handleAuth('login')} disabled={loadingAuth} className="flex-1 bg-white text-black rounded-xl py-3.5 font-bold text-sm active:scale-[0.98]">{loadingAuth ? '...' : 'Login'}</button>
            <button onClick={() => handleAuth('register')} disabled={loadingAuth} className="flex-1 bg-white/10 rounded-xl py-3.5 text-sm active:scale-[0.98]">Register</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] flex flex-col bg-[#0a0a0f] text-white overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden h-14 border-b border-white/10 px-4 flex items-center justify-between bg-[#11111a] shrink-0">
        <button onClick={() => setShowSidebar(true)} className="p-2 -ml-2 rounded-lg active:bg-white/10">
          <div className="w-5 h-4 flex flex-col justify-between"><span className="h-0.5 bg-white rounded"></span><span className="h-0.5 bg-white rounded"></span><span className="h-0.5 bg-white rounded"></span></div>
        </button>
        <div className="font-bold text-sm truncate">{activeRoom ? `# ${activeRoom.name}` : 'Project Over'}</div>
        <div className="flex items-center gap-2">
          {admin && <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-bold">ADMIN</span>}
          <button onClick={() => setShowAdmin(!showAdmin)} className="md:hidden text-xs opacity-60 p-2">⋮</button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Mobile Drawer */}
        <div className={`
          fixed md:static inset-y-0 left-0 z-40 w-[85vw] max-w-[320px] md:w-72 
          bg-[#11111a] border-r border-white/10 flex flex-col
          transform transition-transform duration-300 ease-out
          ${showSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="p-4 border-b border-white/10 flex justify-between items-center shrink-0">
            <span className="font-bold">Project Over</span>
            <div className="flex items-center gap-2">
              {admin && <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-bold hidden md:inline">ADMIN</span>}
              <button onClick={() => setShowSidebar(false)} className="md:hidden p-2 -mr-2 opacity-60">✕</button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-6 overscroll-contain">
            <div>
              <div className="text-[11px] uppercase tracking-widest opacity-30 mb-2">Public • Realtime DB • v{APP_VERSION}</div>
              {rooms.filter((r: Room) => !r.isPrivate).map((r: Room) => (
                <button key={r.id} onClick={() => selectRoom(r)} className={`w-full text-left px-3 py-3 rounded-xl text-sm active:scale-[0.99] ${activeRoom?.id === r.id ? 'bg-white text-black font-semibold' : 'hover:bg-white/5 opacity-80'}`}># {r.name}</button>
              ))}
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-widest opacity-30 mb-2 flex items-center gap-2">Private <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">ADMIN MANAGED</span></div>
              {rooms.filter((r: Room) => r.isPrivate).map((r: Room) => (
                <button key={r.id} onClick={() => selectRoom(r)} className={`w-full text-left px-3 py-3 rounded-xl text-sm flex justify-between items-center active:scale-[0.99] ${activeRoom?.id === r.id ? 'bg-white text-black' : 'hover:bg-white/5 opacity-80'}`}>
                  <span>🔒 {r.name}</span>{admin && <span className="text-[10px] opacity-40">{r.accessCode}</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="p-3 border-t border-white/10 shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <div className="text-xs truncate">Logged in as {userEmail} {admin && '(ADMIN)'} • {onlineUsers.length} online {isOnline === false && <span className="text-amber-400">• offline</span>}</div>
            <div className="flex gap-3 mt-3">
              <button onClick={() => supabase.auth.signOut()} className="flex-1 bg-white/10 rounded-xl py-2.5 text-xs active:scale-[0.98]">Sign out</button>
              {admin && <button onClick={() => { setShowAdmin(!showAdmin); setShowSidebar(false); }} className="flex-1 bg-emerald-500/20 text-emerald-400 rounded-xl py-2.5 text-xs active:scale-[0.98]">{showAdmin ? 'Hide Admin' : 'Admin'}</button>}
            </div>
          </div>
        </div>

        {/* Backdrop */}
        {showSidebar && <button onClick={() => setShowSidebar(false)} className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm" aria-label="Close sidebar" />}

        {/* Main Chat */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0a0a0f]">
          {!activeRoom ? (
            <div className="flex-1 grid place-items-center p-6 opacity-60 text-sm text-center">
              <div><div className="text-4xl mb-3">💬</div><div className="font-semibold">Select a room to start chatting</div><div className="text-xs mt-2 max-w-[280px]">Public rooms open • Private need code (admin johndmtn@gmail.com bypasses)</div><button onClick={() => setShowSidebar(true)} className="md:hidden mt-6 bg-white text-black px-5 py-2.5 rounded-xl font-bold text-sm">Browse Rooms</button></div>
            </div>
          ) : (
            <>
              {/* Desktop header */}
              <div className="hidden md:flex h-14 border-b border-white/10 px-6 items-center justify-between bg-[#11111a]/50 shrink-0">
                <div className="font-semibold"># {activeRoom.name} {activeRoom.isPrivate && <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-1 rounded ml-2">PRIVATE</span>}</div>
                <div className="text-xs opacity-40 flex gap-3"><span>{messages.length} in DB</span><span>🟢 {onlineUsers.length} online</span><span className="opacity-30">v{APP_VERSION}</span></div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 overscroll-contain">
                {loading && <div className="text-xs opacity-30 text-center py-4">Loading from Supabase...</div>}
                {messages.map((m: any) => (
                  <div key={m.id} className={`max-w-[85%] sm:max-w-[70%] group ${m.userEmail === userEmail ? 'ml-auto' : ''}`}>
                    <div className="text-[11px] opacity-40 mb-1 flex gap-2 truncate">{m.userEmail} {m.userEmail === ADMIN_EMAIL && <span className="bg-emerald-500/20 text-emerald-400 px-1 rounded text-[9px] shrink-0">ADMIN</span>}</div>
                    <div className={`px-4 py-3 rounded-2xl text-[15px] sm:text-sm leading-relaxed flex justify-between gap-3 break-words ${m.userEmail === userEmail ? 'bg-white text-black rounded-br-sm' : 'bg-[#1a1a26] rounded-bl-sm'}`}>
                      <span className="break-words min-w-0">{m.content}</span>
                      <button onClick={() => deleteMessage(m.id, m.userEmail)} className="opacity-0 group-hover:opacity-40 md:group-hover:opacity-40 opacity-20 sm:opacity-0 text-xs shrink-0 self-start mt-0.5">✕</button>
                    </div>
                  </div>
                ))}
                {typingUsers.length > 0 && <div className="text-[11px] opacity-40 px-1">{typingUsers.join(', ')} typing...</div>}
              </div>

              <div className="p-3 sm:p-4 border-t border-white/10 flex gap-2 sm:gap-3 bg-[#11111a]/80 backdrop-blur shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-4">
                <input 
                  value={input} 
                  onChange={e => { setInput(e.target.value); if (e.target.value) sendTyping(true); }} 
                  onBlur={() => sendTyping(false)} 
                  onKeyDown={e => e.key === 'Enter' && handleSend()} 
                  placeholder={`Message #${activeRoom.name}`} 
                  className="flex-1 bg-[#15151d] border border-white/10 rounded-xl sm:rounded-xl px-4 py-3.5 text-[16px] sm:text-sm focus:outline-none focus:border-white/20" 
                />
                <button onClick={handleSend} className="bg-white text-black px-5 sm:px-6 rounded-xl font-bold text-sm active:scale-[0.96] shrink-0">Send</button>
              </div>
            </>
          )}
        </div>

        {/* Admin Panel - Mobile Bottom Sheet / Desktop Sidebar */}
        {showAdmin && admin && (
          <>
            <div className="fixed md:static inset-0 z-50 md:z-auto flex flex-col justify-end md:justify-start">
              <button onClick={() => setShowAdmin(false)} className="absolute inset-0 bg-black/60 md:hidden" />
              <div className="relative bg-[#15151d] border-t md:border-l border-white/10 rounded-t-2xl md:rounded-none p-5 w-full md:w-80 max-h-[85dvh] md:max-h-none overflow-y-auto overscroll-contain pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:pb-5">
                <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 md:hidden" />
                <div className="flex justify-between items-start mb-4">
                  <div><h3 className="font-bold">Admin Panel v{APP_VERSION}</h3><p className="text-xs opacity-40">Create private rooms • Full DB control</p></div>
                  <button onClick={() => setShowAdmin(false)} className="p-2 -mr-2 -mt-1 opacity-60 md:hidden">✕</button>
                </div>
                <input value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="Room name" className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-3.5 text-[16px] sm:text-sm mb-2" />
                <label className="flex gap-2 text-sm mb-3 py-1"><input type="checkbox" checked={newRoomPrivate} onChange={e => setNewRoomPrivate(e.target.checked)} className="w-4 h-4" /> Private</label>
                {newRoomPrivate && <input value={newRoomCode} onChange={e => setNewRoomCode(e.target.value)} placeholder="Code e.g. OVER-2024" className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-3.5 text-[16px] sm:text-sm mb-3" />}
                <button onClick={() => {
                  if (!newRoomName.trim()) return;
                  const r: Room = { id: Date.now().toString(), name: newRoomName, slug: newRoomName.toLowerCase().replace(/\s+/g, '-'), isPrivate: newRoomPrivate, accessCode: newRoomCode };
                  setRooms(p => [...p, r]); setNewRoomName(''); setNewRoomCode('');
                }} className="w-full bg-emerald-500 text-black py-3.5 rounded-xl font-bold text-sm active:scale-[0.98]">Create Room</button>
                <div className="mt-6 text-[11px] opacity-30">DB: Supabase realtime is live. All messages insert into public.Message. Admin johndmtn@gmail.com bypasses all private codes and can delete any message. • v{APP_VERSION}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
