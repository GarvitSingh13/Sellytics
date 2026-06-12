import Sidebar from '@/components/Sidebar';
import { SidebarProvider } from '@/context/SidebarContext';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  return (
    <SidebarProvider>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main
          className="main-content"
          style={{
            flex: 1,
            marginLeft: 240,
            minHeight: '100vh',
            backgroundColor: 'var(--bg-primary)',
          }}
        >
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
