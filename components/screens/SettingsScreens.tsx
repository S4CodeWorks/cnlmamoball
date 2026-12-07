'use client';

import { SITE_NAME } from '@/lib/brand';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { CpmAction, CpmIcon, type CpmIconName } from '@/components/ui/CpmUi';
import { supabase } from '@/lib/supabase';
import { shareLink } from '@/lib/share';
import { getPushSubscription, isPushSupported, subscribeToPush, unsubscribeFromPush } from '@/lib/push';

type Nav = (page: string, param?: string | number | null, extra?: string | null) => void;
type Dialog = 'delete' | 'logout' | 'unsaved' | 'push' | null;
interface Props { onNav: Nav; onBack?: () => void }

function Heading({ icon, children }: { icon: CpmIconName; children: ReactNode }) {
  return <div className="cpm-account-section-title"><CpmIcon name={icon}/><h2>{children}</h2></div>;
}
function Row({ icon, label, meta, onClick, disabled = false }: { icon: CpmIconName; label: string; meta?: string; onClick: () => void; disabled?: boolean }) {
  return <button type="button" className={'cpm-account-row'+(icon === 'settingsLogout' ? ' is-logout' : '')} onClick={onClick} disabled={disabled}><span className="cpm-account-icon-zone"><CpmIcon name={icon}/></span><span className="cpm-account-row-copy"><span>{label}</span>{meta && <small>{meta}</small>}</span><CpmIcon name="searchChevron"/></button>;
}
function Switch({ label, checked, busy, disabled, onChange }: { label: string; checked: boolean; busy?: boolean; disabled?: boolean; onChange: () => void }) {
  return <button type="button" role="switch" aria-label={label} aria-checked={checked} aria-busy={busy || undefined} disabled={disabled || busy} onClick={onChange} className={'cpm-settings-switch '+(checked ? 'is-on' : '')}>{busy ? <CpmIcon name="feedbackProgress" className="cpm-account-spinner"/> : checked ? <CpmIcon name="authCheck"/> : null}<span/></button>;
}
function ThemeChoice({ value, label, selected, onSelect }: { value: 'light' | 'dark' | 'auto'; label: string; selected: boolean; onSelect: () => void }) {
  return <button type="button" role="radio" tabIndex={selected ? 0 : -1} aria-checked={selected} className={'cpm-settings-theme '+(selected ? 'is-selected' : '')} onClick={onSelect}><span aria-hidden="true" className={'cpm-settings-preview is-'+value}><i/><span><i/><i/></span></span><span className="cpm-settings-theme-label">{label}{selected ? <CpmIcon name="authCheck"/> : <i aria-hidden="true"/>}</span></button>;
}
function AccountDialog({ children, title, busy, onClose }: { children: ReactNode; title: string; busy?: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null), id = useId(), reduced = useReducedMotion();
  const latest = useRef({ busy, onClose });
  useEffect(() => { latest.current = { busy, onClose }; }, [busy, onClose]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const app = document.querySelector('.app-root');
    const siblings = [...(app?.children || [])].filter(el => !el.contains(ref.current)) as HTMLElement[];
    const saved = siblings.map(el => el.inert); siblings.forEach(el => { el.inert = true; });
    const scroll = document.querySelector('.scroll') as HTMLElement | null, overflow = scroll?.style.overflow;
    if (scroll) scroll.style.overflow = 'hidden';
    ref.current?.querySelector<HTMLElement>('[data-dialog-cancel]')?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); if (!latest.current.busy) latest.current.onClose(); }
      if (event.key !== 'Tab') return;
      const items = [...(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]') || [])];
      const first = items[0], last = items.at(-1);
      if (!first) { event.preventDefault(); ref.current?.focus(); }
      else if (event.shiftKey && (document.activeElement === first || !ref.current?.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !ref.current?.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); siblings.forEach((el, i) => { el.inert = saved[i]; }); if (scroll) scroll.style.overflow = overflow || ''; if (previous?.isConnected) previous.focus(); };
  }, []);
  const app = typeof document !== 'undefined' ? document.querySelector('.app-root') : null;
  return app ? createPortal(<div className="cpm-account-modal-layer"><div className="cpm-account-modal-backdrop" onClick={() => !busy && onClose()}/><motion.div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} aria-busy={busy || undefined} tabIndex={-1} className="cpm-account-dialog" initial={reduced ? false : { opacity: .85, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .12, ease: [0.16, 1, 0.3, 1] }}><h2 id={id} className="cpm-sr-only">{title}</h2>{children}</motion.div></div>, app) : null;
}

function AccountScreen({ onNav, onBack, editing }: Props & { editing: boolean }) {
  const { user, profile, isStaff, updateNick, loading: authLoading } = useAuth();
  const { theme, setTheme, notifs, setSavedKey, savedLoading, savedError, reloadSaved, showToast } = useApp();
  const { competitions, initialLoad, error: dataError, refresh } = useData();
  const nick = profile?.nick || user?.email?.split('@')[0] || 'Usuário', email = user?.email || '';
  const [draft, setDraft] = useState(nick), [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState<'save' | 'delete' | 'logout' | null>(null), [error, setError] = useState('');
  const [dialog, setDialog] = useState<Dialog>(null), [dialogError, setDialogError] = useState('');
  const [push, setPush] = useState<'checking' | 'off' | 'on' | 'blocked' | 'unsupported' | 'error'>('checking');
  const [pushBusy, setPushBusy] = useState(false), [topicBusy, setTopicBusy] = useState<string[]>([]), [topicError, setTopicError] = useState('');
  const navigationAllowed = useRef(false), accountRemoved = useRef(false);
  const singleFlight = useRef(false), topics = useRef(new Set<string>()), leave = useRef<((value: boolean) => void) | null>(null);
  const nickId = useId(), reduced = useReducedMotion();
  const dirty = editing && draft.trim() !== nick;
  const validNick = draft.trim().length > 0 && draft.trim().length <= 40;
  useEffect(() => { if (!editing) return; queueMicrotask(() => setDraft(nick)); }, [nick, editing]);
  useEffect(() => {
    let alive = true;
    const read = async () => {
      try { const value = !isPushSupported() ? 'unsupported' : Notification.permission === 'denied' ? 'blocked' : await getPushSubscription() ? 'on' : 'off'; if (alive) setPush(value); }
      catch { if (alive) setPush('error'); }
    };
    void read(); window.addEventListener('focus', read);
    return () => { alive = false; window.removeEventListener('focus', read); };
  }, []);
  useEffect(() => {
    if (!dirty && !busy) return;
    const unload = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    const guard = (event: Event) => {
      if (navigationAllowed.current) return;
      const e = event as CustomEvent<{ waitUntil: (value: Promise<boolean>) => void }>;
      if (busy) { e.detail.waitUntil(Promise.resolve(false)); return; }
      e.detail.waitUntil(new Promise<boolean>(resolve => { leave.current?.(false); leave.current = resolve; setDialog('unsaved'); }));
    };
    window.addEventListener('beforeunload', unload); window.addEventListener('cpm:before-navigate', guard);
    return () => { window.removeEventListener('beforeunload', unload); window.removeEventListener('cpm:before-navigate', guard); };
  }, [dirty, busy]);
  useEffect(() => () => { leave.current?.(false); }, []);
  const closeDialog = () => { if (busy) return; leave.current?.(false); leave.current = null; setDialog(null); setDialogError(''); };
  const discard = () => { setDialog(null); const resolve = leave.current; leave.current = null; resolve?.(true); };
  const navigate = (page: string) => onNav(page);
  const openDialog = (value: Dialog) => { setDialogError(''); setDialog(value); };
  const share = async () => {
    const result = await shareLink({ title: nick, text: `Perfil de ${nick} · ${SITE_NAME}` });
    if (result === 'copied') showToast('Link copiado', { variant: 'copied' });
    else if (result === 'failed') showToast('Não foi possível compartilhar.', { variant: 'error', action: { label: 'Tentar novamente', onClick: share } });
  };
  const save = async () => {
    setAttempted(true); if (!validNick || !dirty || singleFlight.current) return;
    singleFlight.current = true; setBusy('save'); setError('');
    try { await updateNick(draft.trim()); showToast('Perfil atualizado', { icon: 'user' }); }
    catch { setError('Não foi possível salvar. Tente novamente.'); }
    finally { singleFlight.current = false; setBusy(null); }
  };
  const accountAction = async (remove: boolean) => {
    if (singleFlight.current) return;
    singleFlight.current = true; setBusy(remove ? 'delete' : 'logout'); setDialogError('');
    try {
      if (remove && !accountRemoved.current) { const { error } = await supabase.rpc('delete_my_account'); if (error) throw error; accountRemoved.current = true; }
      const { error: outError } = await supabase.auth.signOut({ scope: 'local' });
      if (outError) throw outError;
      navigationAllowed.current = true; setDialog(null); showToast(remove ? 'Conta excluída' : 'Você saiu da conta', { icon: remove ? 'registrationTrash' : 'settingsLogout' });
      // Navigate only after the busy leave guard has unmounted on sign-out.
      onNav('settings');
    } catch { setDialogError(accountRemoved.current ? 'Conta excluída. Tente encerrar a sessão novamente.' : remove ? 'Não foi possível excluir. Tente novamente.' : 'Não foi possível sair. Tente novamente.'); }
    finally { singleFlight.current = false; setBusy(null); }
  };
  const togglePush = async () => {
    if (pushBusy || push === 'checking') return;
    if (push === 'blocked') { openDialog('push'); return; }
    if (push === 'unsupported') return;
    setPushBusy(true);
    try {
      if (push === 'on') { await unsubscribeFromPush(); setPush('off'); }
      else { const ok = await subscribeToPush(); setPush(ok ? 'on' : Notification.permission === 'denied' ? 'blocked' : 'error'); }
    } catch { setPush('error'); }
    finally { setPushBusy(false); }
  };
  const toggleTopic = async (id: string) => {
    if (topics.current.has(id)) return;
    topics.current.add(id); setTopicBusy([...topics.current]); setTopicError('');
    try { await setSavedKey('notif:'+id, !notifs.has(id)); }
    catch { setTopicError('Não foi possível salvar a preferência. Tente novamente.'); }
    finally { topics.current.delete(id); setTopicBusy([...topics.current]); }
  };
  const identity = <div className="cpm-account-identity"><span className="cpm-account-avatar">{user ? nick[0]?.toUpperCase() : <CpmIcon name="user"/>}</span><span><strong>{user ? nick : 'Sua conta'}</strong><small>{authLoading ? 'Carregando conta…' : user ? email : 'Conta desconectada'}</small></span></div>;
  const navRows = <><Row icon="user" label="Editar perfil" onClick={() => navigate('profile')}/><Row icon="settings" label="Preferências" onClick={() => navigate('settings')}/><Row icon="support" label="Ajuda" onClick={() => navigate('support')}/></>;
  return <section className={'cpm-account-screen '+(editing ? 'is-profile' : 'is-settings')}>
    <div className="cpm-account-content"><div className="cpm-account-page-actions"><CpmAction onClick={onBack}><CpmIcon name="authBack"/>Voltar</CpmAction><h1>{editing ? 'Editar perfil' : 'Configurações'}</h1></div>
      <div className="cpm-account-layout"><aside className="cpm-account-rail">{identity}<nav aria-label="Sua conta" className={'cpm-account-rail-nav '+(editing ? 'on-profile' : 'on-settings')}>{navRows}</nav></aside>
        <motion.div className="cpm-account-main" initial={false} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .12 }}>
          {editing ? <><form className="cpm-account-profile-form" onSubmit={event => { event.preventDefault(); void save(); }} aria-busy={busy === 'save'}>
            <Heading icon="user">Seu perfil</Heading><div className="cpm-account-role"><span className="cpm-account-avatar">{nick[0]?.toUpperCase()}</span><span>{isStaff ? 'Staff CNL' : 'Torcedor'}<small>Conta CNL</small></span></div>
            <div className="cpm-account-field"><label htmlFor={nickId}>Nick</label><div className="cpm-account-nick"><span><CpmIcon name="user"/></span><input id={nickId} name="nick" autoComplete="nickname" value={draft} maxLength={40} onChange={e => { setDraft(e.target.value); setError(''); }} disabled={!!busy} aria-invalid={attempted && !validNick} aria-describedby={attempted && !validNick ? nickId+'-error' : undefined}/></div>{attempted && !validNick && <p id={nickId+'-error'} className="cpm-account-inline-error"><CpmIcon name="authAlert"/>Informe um nick.</p>}</div>
            <div className="cpm-account-field"><label htmlFor={nickId+'-email'}>E-mail</label><div className="cpm-account-readonly"><CpmIcon name="authMail"/><input id={nickId+'-email'} value={email} readOnly aria-label="E-mail da conta, somente leitura"/><CpmIcon name="authLock"/></div></div>
            <div className="cpm-account-form-actions"><CpmAction type="submit" primary disabled={!dirty || !!busy} busy={busy === 'save'}>{busy === 'save' ? 'Salvando…' : 'Salvar alterações'}</CpmAction><CpmAction onClick={() => navigate('settings')} disabled={!!busy}>Cancelar</CpmAction></div>
            {error && <div className="cpm-account-status" role="alert"><CpmIcon name="authAlert"/><span>{error}</span><CpmAction onClick={() => void save()}>Tentar novamente</CpmAction></div>}
          </form><div className="cpm-account-controls"><Row icon="matchShare" label="Compartilhar perfil" onClick={() => void share()} disabled={!!busy}/><Row icon="authLock" label="Redefinir senha" onClick={() => onNav('login', null, 'forgot')} disabled={!!busy}/><Row icon="settingsLogout" label="Sair da conta" onClick={() => openDialog('logout')} disabled={!!busy}/><div className="cpm-account-delete-row"><Row icon="registrationTrash" label="Excluir conta" meta="Ação permanente" onClick={() => openDialog('delete')} disabled={!!busy}/></div></div></>
          : <><section className="cpm-account-appearance"><Heading icon="settingsSun">Aparência</Heading><div role="radiogroup" aria-label="Tema" className="cpm-settings-themes" onKeyDown={event => { if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return; event.preventDefault(); const items = ['light','dark','auto'] as const, current = Math.max(0, items.indexOf(theme)), next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (current + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? 2 : 1)) % 3; setTheme(items[next]); event.currentTarget.querySelectorAll<HTMLButtonElement>('button')[next]?.focus(); }}><ThemeChoice value="light" label="Claro" selected={theme === 'light'} onSelect={() => setTheme('light')}/><ThemeChoice value="dark" label="Escuro" selected={theme === 'dark'} onSelect={() => setTheme('dark')}/><ThemeChoice value="auto" label="Aparelho" selected={theme === 'auto'} onSelect={() => setTheme('auto')}/></div></section>
          <section className="cpm-account-notifications"><Heading icon="authBell">Notificações</Heading><div className="cpm-account-card">
            <div className="cpm-account-pref-row"><span className="cpm-account-icon-zone"><CpmIcon name="settingsDevice"/></span><span className="cpm-account-row-copy">No aparelho<small>Avisos no navegador</small></span><Switch label="Notificações no aparelho" checked={push === 'on'} busy={pushBusy || push === 'checking'} disabled={push === 'unsupported'} onChange={() => void togglePush()}/></div>
            {(push === 'blocked' || push === 'unsupported' || push === 'error') && <div className="cpm-account-status" role={push === 'error' ? 'alert' : 'status'}><CpmIcon name={push === 'blocked' ? 'authLock' : 'settingsDevice'}/><span>{push === 'blocked' ? 'Permissão bloqueada no navegador.' : push === 'unsupported' ? 'Este navegador não oferece notificações.' : 'Não foi possível ativar.'}</span>{push !== 'unsupported' && <CpmAction onClick={() => push === 'blocked' ? openDialog('push') : void togglePush()} disabled={pushBusy}>{push === 'blocked' ? 'Como permitir' : 'Tentar novamente'}</CpmAction>}</div>}
            {initialLoad ? <div className="cpm-account-status" role="status"><CpmIcon name="feedbackProgress" className="cpm-account-spinner"/>Carregando competições…</div> : dataError ? <div className="cpm-account-status" role="alert"><CpmIcon name="authAlert"/>Não foi possível carregar.<CpmAction onClick={refresh}>Tentar novamente</CpmAction></div> : competitions.length ? competitions.map(c => <div className="cpm-account-pref-row" key={c.id}><span className="cpm-account-icon-zone"><CpmIcon name="ticket"/></span><span className="cpm-account-row-copy">{c.nome} {c.edicao}<small>Jogos e resultados</small></span><Switch label={'Notificações de '+c.nome+' '+c.edicao} checked={notifs.has('comp:'+c.id)} busy={topicBusy.includes('comp:'+c.id)} disabled={savedLoading || !!savedError} onChange={() => void toggleTopic('comp:'+c.id)}/></div>) : <div className="cpm-account-status"><CpmIcon name="ticket"/>Nenhuma competição disponível.</div>}
            <div className="cpm-account-pref-row"><span className="cpm-account-icon-zone"><CpmIcon name="searchNews"/></span><span className="cpm-account-row-copy">Notícias da CNL<small>Comunicados oficiais</small></span><Switch label="Notícias da CNL" checked={notifs.has('news:general')} busy={topicBusy.includes('news:general')} disabled={savedLoading || !!savedError} onChange={() => void toggleTopic('news:general')}/></div>
            {(savedError || topicError) && <div className="cpm-account-status" role="alert"><CpmIcon name="authAlert"/><span>{topicError || 'Não foi possível carregar suas preferências.'}</span><CpmAction onClick={() => { reloadSaved(); setTopicError(''); }}>Tentar novamente</CpmAction></div>}
          </div></section>
          <section className="cpm-account-actions"><Heading icon="user">Conta</Heading><div className="cpm-account-card">{user ? <><Row icon="registrationEdit" label="Editar perfil" onClick={() => navigate('profile')}/><Row icon="matchShare" label="Compartilhar perfil" onClick={() => void share()}/></> : <Row icon="user" label="Entrar na conta" meta="Acesse seu perfil" onClick={() => navigate('login')}/>}<Row icon="support" label="Ajuda" onClick={() => navigate('support')}/>{user && <><Row icon="settingsLogout" label="Sair da conta" onClick={() => openDialog('logout')}/><Row icon="registrationTrash" label="Excluir conta" onClick={() => openDialog('delete')}/></>}</div></section></>}
        </motion.div></div></div>
    {dialog && <AccountDialog title={dialog === 'delete' ? 'Excluir sua conta?' : dialog === 'logout' ? 'Sair da conta?' : dialog === 'unsaved' ? 'Descartar alterações?' : 'Permitir notificações'} busy={!!busy} onClose={closeDialog}>
      <span className="cpm-account-dialog-icon"><CpmIcon name={dialog === 'delete' ? 'registrationTrash' : dialog === 'logout' ? 'settingsLogout' : dialog === 'unsaved' ? 'registrationEdit' : 'settingsDevice'}/></span>
      <h2>{dialog === 'delete' ? busy === 'delete' ? 'Excluindo conta…' : 'Excluir sua conta?' : dialog === 'logout' ? 'Sair da conta?' : dialog === 'unsaved' ? 'Descartar alterações?' : 'Permitir notificações'}</h2>
      {dialog === 'delete' || dialog === 'logout' ? <p className="cpm-account-dialog-email">{email}</p> : null}
      {dialog === 'delete' ? <><p className="cpm-account-dialog-permanent">A exclusão é permanente.</p><div className="cpm-account-delete-details"><span><span className="cpm-account-icon-zone"><CpmIcon name="user"/></span>Perfil e salvos da conta removidos</span><span><span className="cpm-account-icon-zone"><CpmIcon name="ticket"/></span>Resultados de partidas preservados</span></div></> : dialog === 'unsaved' ? <p>O novo nick ainda não foi salvo.</p> : dialog === 'push' ? <><p>Abra as permissões deste site no navegador.</p><span className="cpm-account-push-help"><CpmIcon name="authBell"/>Notificações → Permitir</span></> : null}
      {dialogError && <div className="cpm-account-status" role="alert"><CpmIcon name="authAlert"/>{dialogError}</div>}
      <div className="cpm-account-dialog-actions">{dialog === 'delete' ? <><CpmAction className="cpm-account-delete-action" busy={busy === 'delete'} disabled={!!busy} onClick={() => void accountAction(true)}><CpmIcon name="registrationTrash"/>{busy === 'delete' ? 'Excluindo…' : dialogError ? 'Tentar excluir novamente' : 'Excluir definitivamente'}</CpmAction><button type="button" className="cpm-button cpm-button-text" data-dialog-cancel disabled={!!busy} onClick={closeDialog}>Manter minha conta</button></> : dialog === 'logout' ? <><CpmAction primary busy={busy === 'logout'} onClick={() => void accountAction(false)}>Sair da conta</CpmAction><button type="button" className="cpm-button cpm-button-text" data-dialog-cancel disabled={!!busy} onClick={closeDialog}>Continuar na CNL</button></> : dialog === 'unsaved' ? <><button type="button" className="cpm-button cpm-button-primary" data-dialog-cancel onClick={closeDialog}>Continuar editando</button><CpmAction onClick={discard}>Descartar</CpmAction></> : <button type="button" className="cpm-button cpm-button-primary" data-dialog-cancel onClick={closeDialog}>Entendi</button>}</div>
    </AccountDialog>}
  </section>;
}
export function SettingsScreen(props: Props) { return <AccountScreen {...props} editing={false}/>; }
export function ProfileScreen(props: Props) { return <AccountScreen {...props} editing/>; }
