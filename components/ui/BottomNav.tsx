'use client';

import { CpmIcon } from './CpmUi';
const icons = {home:'home', jogos:'calendar', tournaments:'table', news:'searchNews', more:'more'} as const;
import { NAV_ITEMS, resolveActive } from '@/lib/navConfig';
import type { Page } from '@/lib/types';

interface BottomNavProps {
  page: Page;
  onNav: (id: string) => void;
}

export function BottomNav({ page, onNav }: BottomNavProps) {
  const active = resolveActive(page);
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {NAV_ITEMS.map(it => {
        const isActive = active === it.id;
        return (
          <button
            key={it.id} type="button" aria-current={isActive ? 'page' : undefined}
            className={`bottom-nav-item tap${isActive ? ' is-active' : ''}`}
            onClick={() => onNav(it.id)}
          >
            <span className="ind">
              <CpmIcon name={icons[it.id]} />
            </span>
            <span className="label">{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
