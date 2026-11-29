import './globals.css';
export const metadata = { title: 'Project Over - Chat Social', description: 'Production ready chat with admin private rooms' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
