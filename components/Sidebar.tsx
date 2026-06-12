'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Calculator,
  History,
  TrendingUp,
  LogOut,
  Zap,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useLoading } from '@/context/LoadingContext';
import { useSidebar } from '@/context/SidebarContext';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/calculator', label: 'Calculator', icon: Calculator },
  { href: '/history', label: 'History', icon: History },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { showLoading } = useLoading();
  const { isOpen, close } = useSidebar();

  function handleNavClick(href: string) {
    if (pathname === href || pathname.startsWith(href + '/')) {
      close();
      return;
    }
    showLoading();
    close();
    router.push(href);
  }

  async function handleLogout() {
    close();
    await supabase.auth.signOut();
    toast.success('Logged out');
    router.push('/');
    router.refresh();
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`sidebar-backdrop ${isOpen ? 'active' : ''}`}
        onClick={close}
      />

      <aside
        className={`sidebar-desktop ${isOpen ? 'sidebar-open' : ''}`}
        style={{
          width: 240,
          minHeight: '100vh',
          backgroundColor: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 30,
          padding: '0 0 24px',
        }}
      >
        {/* Logo + mobile close */}
        <div
          style={{
            padding: '24px 24px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link
            href="/"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
            onClick={close}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <TrendingUp size={18} color="white" />
            </div>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '-0.5px',
              }}
            >
              Sellytics
            </span>
          </Link>

          {/* Close button — visible only on mobile via CSS */}
          <button
            className="hamburger-btn"
            onClick={close}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          <div style={{ marginBottom: 8 }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '1.5px',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                padding: '0 12px',
                display: 'block',
                marginBottom: 8,
              }}
            >
              Main Menu
            </span>
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(href + '/');
              return (
                <div
                  key={href}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleNavClick(href)}
                  onKeyDown={(e) => e.key === 'Enter' && handleNavClick(href)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 10,
                    marginBottom: 4,
                    fontSize: 14,
                    fontWeight: active ? 600 : 400,
                    color: active
                      ? 'var(--accent-light)'
                      : 'var(--text-secondary)',
                    backgroundColor: active
                      ? 'rgba(124,58,237,0.12)'
                      : 'transparent',
                    border: active
                      ? '1px solid rgba(124,58,237,0.2)'
                      : '1px solid transparent',
                    transition: 'all 0.15s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      (
                        e.currentTarget as HTMLElement
                      ).style.backgroundColor = 'var(--bg-card-hover)';
                      (e.currentTarget as HTMLElement).style.color =
                        'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (
                        e.currentTarget as HTMLElement
                      ).style.backgroundColor = 'transparent';
                      (e.currentTarget as HTMLElement).style.color =
                        'var(--text-secondary)';
                    }
                  }}
                >
                  <Icon size={17} />
                  {label}
                </div>
              );
            })}
          </div>
        </nav>

        {/* Upgrade CTA */}
        <div style={{ padding: '0 12px', marginBottom: 8 }}>
          <button
            onClick={() => handleNavClick('/pricing')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 10,
              width: '100%',
              fontSize: 14,
              fontWeight: 700,
              color: 'var(--text-primary)',
              background:
                'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(124,58,237,0.05) 100%)',
              border: '1px solid rgba(124,58,237,0.3)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(124,58,237,0.1)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                'linear-gradient(135deg, rgba(124,58,237,0.3) 0%, rgba(124,58,237,0.1) 100%)';
              (e.currentTarget as HTMLElement).style.transform =
                'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(124,58,237,0.05) 100%)';
              (e.currentTarget as HTMLElement).style.transform =
                'translateY(0)';
            }}
          >
            <div
              style={{
                background: 'rgba(124,58,237,0.2)',
                padding: 4,
                borderRadius: 6,
                display: 'flex',
              }}
            >
              <Zap size={15} color="var(--accent)" />
            </div>
            Upgrade to Pro
          </button>
        </div>

        {/* Logout */}
        <div style={{ padding: '0 12px' }}>
          <button
            id="sidebar-logout"
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 10,
              width: '100%',
              fontSize: 14,
              fontWeight: 500,
              color: 'var(--text-secondary)',
              backgroundColor: 'transparent',
              border: '1px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor =
                'var(--danger-bg)';
              (e.currentTarget as HTMLElement).style.color = 'var(--danger)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor =
                'transparent';
              (e.currentTarget as HTMLElement).style.color =
                'var(--text-secondary)';
            }}
          >
            <LogOut size={17} />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
}
