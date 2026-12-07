'use client';

import { ORGANIZATION_NAME } from '@/lib/brand';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { I } from '@/components/icons';
import { TopAppBar } from '@/components/ui/TopAppBar';
import { SectionHead } from '@/components/ui/Primitives';


interface NavProps {
  onNav: (page: string, param?: string | number | null) => void;
  onBack?: () => void;
}

// ===================== MORE =====================
export function MoreScreen({ onNav }: NavProps) {
  const { isLoggedIn, profile, user } = useAuth();
  const nick    = profile?.nick || user?.email?.split('@')[0] || 'Visitante';
  const email   = user?.email || 'Faça login para acessar sua conta';
  const initial = nick[0]?.toUpperCase() || '?';

  const items = [
    { id: 'profile',      icon: 'person',  label: 'Meu perfil',     sub: isLoggedIn ? nick : 'Entrar / criar conta' },
    { id: 'saved',        icon: 'star',    label: 'Salvos',         sub: 'Clubes favoritos, partidas e notícias' },
    { id: 'search',       icon: 'search',  label: 'Buscar',         sub: 'Clubes, jogadores, notícias' },
    { id: 'rules',        icon: 'rules',   label: 'Regulamento',    sub: 'Regras oficiais' },
    { id: 'support',      icon: 'support', label: 'Suporte',        sub: 'FAQ e contato' },
    { id: 'settings',     icon: 'cog',     label: 'Configurações',  sub: 'Tema · Notificações' },
  ];

  return (
    <>
      <TopAppBar large title="Mais" />
      <div style={{ padding: '0 16px 12px' }}>
        <button
          onClick={() => onNav(isLoggedIn ? 'profile' : 'login')}
          className="tap card-filled"
          style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px' }}
        >
          <div style={{ width: 52, height: 52, borderRadius: 999, background: isLoggedIn ? 'var(--primary)' : 'var(--surface-c-high)', color: isLoggedIn ? 'var(--on-primary)' : 'var(--on-surface-variant)', display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 800 }}>
            {isLoggedIn ? initial : I.person}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15.5, fontWeight: 700 }}>{isLoggedIn ? nick : 'Entrar na conta'}</div>
            <div style={{ fontSize: 12.5, color: 'var(--on-surface-variant)' }}>{isLoggedIn ? email : 'Favoritos e preferências'}</div>
          </div>
          <span style={{ width: 22, height: 22, color: 'var(--on-surface-variant)' }}>{I.chevR}</span>
        </button>
      </div>
      <div style={{ padding: '0 16px' }}>
        <div className="card-filled">
          {items.map((it, i) => (
            <button key={it.id} onClick={() => onNav(it.id)} className="tap"
              style={{ width: '100%', textAlign: 'left', display: 'grid', gridTemplateColumns: '40px 1fr 24px', alignItems: 'center', gap: 14, padding: '14px 16px', borderTop: i ? '1px solid var(--outline-variant)' : 'none' }}>
              <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--surface-c-high)', color: 'var(--on-surface)', display: 'grid', placeItems: 'center' }}>{I[it.icon]}</span>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{it.label}</div>
                <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{it.sub}</div>
              </div>
              <span style={{ width: 22, height: 22, color: 'var(--on-surface-variant)' }}>{I.chevR}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ padding: '32px 24px 16px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
        <div className="mono" style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase' }}>v2026.05 · CNL</div>
        <div style={{ fontSize: 12, marginTop: 4 }}>{ORGANIZATION_NAME}</div>
      </div>
    </>
  );
}

// ===================== SAVED =====================
export { SavedScreen } from './LibraryScreens';

export { ProfileScreen, SettingsScreen } from './SettingsScreens';

// ===================== RULES =====================
// Conteúdo removido a pedido — texto era fictício/placeholder. Volta quando
// tiver o regulamento oficial definido (idealmente editável pelo Admin).
export function RulesScreen({ onBack }: { onBack?: () => void }) {
  return (
    <>
      <TopAppBar large title="Regulamento" showBack onBack={onBack} />
      <div className="empty" style={{ marginTop: 24 }}>
        <div className="empty-icon">{I.rules}</div>
        <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 700, color: 'var(--on-surface)' }}>Em preparação</h3>
        <p style={{ margin: 0, fontSize: 14 }}>O regulamento oficial ainda está sendo definido.</p>
      </div>
    </>
  );
}

// ===================== SUPPORT =====================
function FAQItem({ q, a, last }: { q: string; a: string; last?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="tap"
      style={{ width: '100%', textAlign: 'left', padding: '14px 16px', borderBottom: !last ? '1px solid var(--outline-variant)' : 'none', display: 'block' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{q}</span>
        <span style={{ color: 'var(--on-surface-variant)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s', width: 20, height: 20 }}>{I.chevD}</span>
      </div>
      {open && <p style={{ margin: '10px 0 0', fontSize: 13.5, color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>{a}</p>}
    </button>
  );
}

export function SupportScreen({ onBack }: { onBack?: () => void }) {
  const faqs = [
    { q: 'Como funciona o fair play?', a: 'Gravação obrigatória do lance, enviada em até 7 minutos.' },
    { q: 'Quem pode jogar?', a: 'Os critérios de participação dependem do regulamento de cada competição.' },
    { q: 'Como troco meu nick?', a: 'Em Perfil → Editar perfil. Mudanças passam por validação.' },
  ];
  return (
    <>
      <TopAppBar title="Suporte" showBack onBack={onBack} />
      <SectionHead title="Perguntas frequentes" />
      <div style={{ padding: '0 16px' }}>
        <div className="card-filled">
          {faqs.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} last={i === faqs.length - 1} />)}
        </div>
      </div>
    </>
  );
}

// ===================== SEARCH =====================
export { SearchScreen } from './SearchScreen';
