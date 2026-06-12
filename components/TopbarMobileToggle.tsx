'use client';

import { Menu } from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';

/**
 * Client component for the hamburger button in the server-rendered Topbar.
 * Only visible on mobile (< 768px) via the `.hamburger-btn` CSS class.
 */
export default function TopbarMobileToggle() {
  const { toggle } = useSidebar();

  return (
    <button
      className="hamburger-btn"
      onClick={toggle}
      aria-label="Toggle sidebar navigation"
    >
      <Menu size={18} />
    </button>
  );
}
