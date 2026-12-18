'use client';

import Image from 'next/image';
import { CpmIcon } from '@/components/ui/CpmUi';
import { HEADER_CREST } from '@/lib/brand';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

import { useData } from '@/contexts/DataContext';



interface NavProps {
  onNav: (page: string, param?: string | number | null) => void;
  onBack?: () => void;
}

// ===================== MORE =====================
export function MoreScreen({onNav}:NavProps) {
  const {isLoggedIn,isStaff,profile}=useAuth();
  const {competitions,activeComp}=useData();
  const [choosing,choose]=useState(false);
  if(choosing)return <main className="cnl-more">
    <h1><button aria-label="Voltar" className="cnl-mark" onClick={()=>choose(false)}><CpmIcon name="authBack"/></button> Competições</h1>
    <div>{competitions.length?competitions.map(c=><button key={c.id} className="cnl-menu-row" onClick={()=>onNav('tournaments',c.id)}>
      <CpmIcon name={c.classification_format==='league'?'trophy':'bracket'}/>{c.nome} {c.edicao}<CpmIcon name={c.id===activeComp?.id?'check':'searchChevron'}/>
    </button>):<p>Nenhuma competição disponível.</p>}</div><aside className="cnl-more-art" aria-hidden="true"/>
  </main>;
  const links = [
    ['saved','bookmark','Salvos'],['notices','authBell','Avisos'],['tournaments','trophy','Competições'],
    ['settings','settings','Configurações'],['rules','rules','Regulamento'],['support','support','Suporte'],
    ['admin','dashboard','Painel staff']
  ] as const;
  return <main className="cnl-more">
    <h1>Mais</h1>
    <div>
      <button className="cnl-pass" onClick={()=>onNav(isLoggedIn?'profile':'login')}>
        <Image unoptimized src={HEADER_CREST} width={48} height={48} alt=""/>
        {isLoggedIn?profile?.nick||'Minha conta':'Entrar na conta'}<CpmIcon name="arrow"/>
      </button>
      {links.map(([to,icon,label])=>to!=='admin'||isStaff?<button key={to} className="cnl-menu-row" onClick={()=>to==='tournaments'?choose(true):onNav(to)}>
        <CpmIcon name={icon}/>{label}<CpmIcon name="searchChevron"/>
      </button>:null)}
    </div>
    <aside className="cnl-more-art" aria-hidden="true"/>
  </main>;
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
      <h1 className="cnl-page-title"><button className="cnl-mark" aria-label="Voltar" onClick={onBack}><CpmIcon name="authBack"/></button>Regulamento</h1>
      <div className="empty" style={{ marginTop: 24 }}>
        <div className="empty-icon"><CpmIcon name="rules"/></div>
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
    <button aria-expanded={open} onClick={() => setOpen(!open)} className="tap"
      style={{ width: '100%', textAlign: 'left', padding: '14px 16px', borderBottom: !last ? '1px solid var(--outline-variant)' : 'none', display: 'block' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{q}</span>
        <span style={{ color: 'var(--on-surface-variant)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s', width: 20, height: 20 }}><CpmIcon name="chevron"/></span>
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
      <h1 className="cnl-page-title"><button className="cnl-mark" aria-label="Voltar" onClick={onBack}><CpmIcon name="authBack"/></button>Suporte</h1>
      <h2 className="cnl-faq">Perguntas frequentes</h2>
      <div style={{ padding: '0 16px' }}>
        <div className="cnl-questions">
          {faqs.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} last={i === faqs.length - 1} />)}
        </div>
      </div>
    </>
  );
}

// ===================== SEARCH =====================
export { SearchScreen } from './SearchScreen';
