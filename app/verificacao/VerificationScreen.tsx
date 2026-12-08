'use client';

import Image from 'next/image';
import {
  useEffect, useId, useRef, useState, useSyncExternalStore,
  type CSSProperties, type PointerEvent, type RefObject,
} from 'react';
import { LS_CONSENT, LS_THEME, readConsent, readTheme, type Theme } from '@/lib/visitor-theme';
import type { TestProfile } from '@/lib/discord-verification';
import { LiveTurnstile } from './LiveTurnstile';

const art = '/verificacao-assets';
const steps = ['Discord', 'Humano', 'Resultado'] as const;
const accounts = [
  { name: '@usuario', avatar: art + '/conta.png', pickerAvatar: art + '/conta-seletor.png' },
  { name: '@usuario2', avatar: art + '/segunda-conta.png', pickerAvatar: art + '/segunda-conta.png' },
] as const;

type Account = TestProfile & { pickerAvatar?: string };
type Stage = 'empty' | 'identified' | 'human' | 'success';
type IconName = 'discord' | 'check' | 'success-check' | 'switch' | 'close' | 'chevron' | 'external';
type LiveVerification = {
  loginUrl: string | null;
  completeUrl: string;
  channelUrl: string;
  returnUrl: string;
  official: boolean;
  siteKey: string;
  action: string;
  profile?: TestProfile;
  completed?: boolean;
  challenge?: string;
  error?: string;
};

function subscribeTheme(callback: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === LS_THEME || event.key === LS_CONSENT || event.key === null) callback();
  }
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

function getTheme() {
  return readConsent() === 'accepted' ? readTheme() : 'auto';
}

function VerificationIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={['dv-icon', className].filter(Boolean).join(' ')}
      style={{ '--dv-icon': `url(${art}/${name}.svg)` } as CSSProperties}
    />
  );
}

function DiscordMark() {
  return <VerificationIcon name="discord" className="dv-discord-symbol" />;
}

function Progress({ active }: { active: number }) {
  return (
    <ol className="dv-progress" aria-label="Etapas da verificação">
      {steps.map((label, index) => {
        const complete = index < active;
        return (
          <li key={label} data-complete={complete} aria-current={index === active ? 'step' : undefined}>
            <span className="dv-step">
              <span className="dv-step-number">
                {complete ? <VerificationIcon name="check" /> : index + 1}
              </span>
              <span>{label}</span>
              {complete && <span className="cpm-sr-only">, concluída</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function AccountAvatar({ account, picker = false, active = false }: {
  account: Account;
  picker?: boolean;
  active?: boolean;
}) {
  return (
    <span className="dv-avatar" data-active={active}>
      <Image src={(picker && account.pickerAvatar) || account.avatar} width={94} height={94} alt="" unoptimized />
      <span className="dv-avatar-status" aria-hidden="true" />
    </span>
  );
}

function AccountBadge({ children }: { children: string }) {
  return <span className="dv-account-badge"><VerificationIcon name="check" />{children}</span>;
}

function AccountCard({ account, onSwitch, preview }: { account: Account; onSwitch: () => void; preview: boolean }) {
  return (
    <div className="dv-account-card">
      <AccountAvatar account={account} active />
      <div className="dv-account-name">
        <strong>{account.name}</strong>
        <AccountBadge>Conta identificada</AccountBadge>
      </div>
      <button className="dv-switch" type="button" onClick={onSwitch} aria-haspopup={preview ? 'dialog' : undefined}>
        <VerificationIcon name="switch" />
        Trocar conta
      </button>
    </div>
  );
}

function AccountDialog({ current, dialogRef, onChoose, onOther }: {
  current: Account;
  dialogRef: RefObject<HTMLDialogElement | null>;
  onChoose: (account: Account) => void;
  onOther: () => void;
}) {
  const title = useId();
  const description = useId();
  const [selected, setSelected] = useState(current);
  const startY = useRef<number | null>(null);

  const close = () => dialogRef.current?.close();

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    startY.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    if (startY.current !== null && event.clientY - startY.current > 64) close();
    startY.current = null;
  }

  return (
    <dialog
      className="dv-dialog"
      ref={dialogRef}
      aria-labelledby={title}
      aria-describedby={description}
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
      onClose={() => setSelected(current)}
    >
      <div className="dv-dialog-panel">
        <div className="dv-drag-area" aria-hidden="true" onPointerDown={startDrag} onPointerUp={finishDrag} onPointerCancel={() => { startY.current = null; }}>
          <span />
        </div>
        <div className="dv-dialog-header">
          <div>
            <h2 id={title}>Trocar conta</h2>
            <p id={description}>Selecione a conta para continuar</p>
          </div>
          <button className="dv-close" type="button" aria-label="Fechar" onClick={close}>
            <VerificationIcon name="close" />
          </button>
        </div>
        <fieldset className="dv-accounts">
          <legend className="cpm-sr-only">Contas de demonstração</legend>
          {accounts.map(account => (
            <label className="dv-account-option" key={account.name} data-selected={account === selected}>
              <input className="dv-control" type="radio" name={title} checked={account === selected} onChange={() => setSelected(account)} />
              <AccountAvatar account={account} picker active={account === current} />
              <span className="dv-account-name">
                <strong>{account.name}</strong>
                {account === current && <AccountBadge>Atual</AccountBadge>}
              </span>
              <span className="dv-radio" aria-hidden="true" />
            </label>
          ))}
        </fieldset>
        <button className="dv-other" type="button" onClick={() => { close(); onOther(); }}>
          <span className="dv-discord-tile"><DiscordMark /></span>
          Usar outra conta
          <VerificationIcon name="chevron" />
        </button>
        <div className="dv-dialog-actions">
          <button className="dv-cancel" type="button" onClick={close}>Cancelar</button>
          <button className="dv-primary" type="button" onClick={() => { close(); onChoose(selected); }}>Continuar</button>
        </div>
      </div>
    </dialog>
  );
}

function HumanCheck({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="dv-captcha">
      <input className="dv-control" type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
      <span className="dv-checkbox" aria-hidden="true"><VerificationIcon name="check" /></span>
      <span>Verifique se você é humano</span>
      <span className="dv-turnstile" aria-hidden="true">
        <Image src={`${art}/cloudflare.png`} width={58} height={26} alt="" unoptimized />
        <strong>CLOUDFLARE</strong>
        <span>Turnstile</span>
      </span>
    </label>
  );
}

export function VerificationScreen({ preview = false, live }: { preview?: boolean; live?: LiveVerification }) {
  const theme = useSyncExternalStore<Theme | undefined>(subscribeTheme, getTheme, () => undefined);
  const [stage, setStage] = useState<Stage>(() => {
    if (live?.completed) return 'success';
    return live?.profile ? 'identified' : 'empty';
  });
  const [account, setAccount] = useState<Account>(live?.profile ?? accounts[0]);
  const [human, setHuman] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(live?.error);
  const submitting = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewHeading = useRef<HTMLHeadingElement>(null);
  const previousStage = useRef(stage);
  const progress = { empty: 0, identified: 0, human: 1, success: 2 }[stage];

  useEffect(() => {
    if (previousStage.current !== stage) viewHeading.current?.focus();
    previousStage.current = stage;
  }, [stage]);

  function continueWithDiscord() {
    if (preview) setStage(stage === 'empty' ? 'identified' : 'human');
    else if (live?.profile) setStage('human');
  }

  function chooseAccount(nextAccount: Account) {
    if (nextAccount !== account) setHuman(false);
    setAccount(nextAccount);
  }

  function useAnotherAccount() {
    setHuman(false);
    setAccount(accounts[0]);
    setStage('empty');
  }

  async function finish() {
    if (preview && human) {
      setStage('success');
      return;
    }
    if (!live || !token || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const result = await fetch(live.completeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const body = await result.json();
      if (result.ok && body.ok === true) {
        setStage('success');
      } else if (body.error === 'sessao' || body.error === 'servidor') {
        setError('Abra um novo link pela sua conta no canal de verificação.');
      } else if (body.error === 'captcha') {
        setError('A verificação expirou ou não foi aceita. Resolva o desafio novamente.');
      } else {
        setError('Não foi possível concluir agora. Tente novamente.');
      }
    } catch {
      setError('Não foi possível concluir agora. Tente novamente.');
    } finally {
      setToken(null);
      setAttempt(x => x + 1);
      submitting.current = false;
      setBusy(false);
    }
  }

  let summary = 'A verificação pelo site está desativada.';
  if (live?.official) {
    summary = 'Verifique sua conta para liberar o acesso à comunidade oficial da CNL.';
  } else if (preview || live) {
    summary = 'Você está verificando sua conta no servidor de testes da CNL.';
  }

  const loginLabel = (
    <>
      <DiscordMark /><span className="dv-button-divider" aria-hidden="true" />Continuar com Discord
    </>
  );
  const login = stage === 'empty' && live?.loginUrl ? (
    <a className="dv-primary dv-login" href={live.loginUrl}>{loginLabel}</a>
  ) : (
    <button className="dv-primary dv-login" type="button" disabled={(!preview && !live?.profile) || theme === undefined} onClick={continueWithDiscord}>
      {loginLabel}
    </button>
  );

  function switchAccount() {
    if (preview) dialog.current?.showModal();
    else if (live) window.location.assign(live.loginUrl ?? live.channelUrl);
  }

  const accountCard = <AccountCard account={account} preview={preview} onSwitch={switchAccount} />;
  const canFinish = preview ? human : Boolean(token) && !busy;

  return (
    <main className="discord-verification" data-theme={theme ?? 'auto'} data-stage={stage} aria-labelledby="dv-title">
      <div className="dv-shell">
        <header className="dv-header">
          <Image className="dv-crest" src={`${art}/brasao.png`} width={346} height={346} alt="Confederação Nacional de MamoBall" unoptimized preload />
          <h1 id="dv-title">Verificação do Discord</h1>
          <p>{summary}</p>
        </header>
        <Progress active={progress} />

        <section key={stage} className="dv-content" aria-labelledby="dv-view-title">
          {(stage === 'empty' || stage === 'identified') && (
            <>
              <h2 id="dv-view-title" ref={viewHeading} tabIndex={-1}>1. Continuar com Discord</h2>
              {stage === 'empty' && (
                <div className="dv-empty">
                  <span className="dv-discord-tile"><DiscordMark /></span>
                  <div>
                    <strong>Nenhuma conta identificada</strong>
                    {preview || live?.loginUrl ? (
                      <p>Faça login no Discord e autorize o acesso.</p>
                    ) : live ? (
                      <p>Abra seu link pessoal no <a href={live.channelUrl}>canal de verificação</a>.</p>
                    ) : (
                      <p>O login para verificação ainda está indisponível.</p>
                    )}
                  </div>
                </div>
              )}
              {login}
              {stage === 'identified' && accountCard}
            </>
          )}

          {stage === 'human' && (
            <>
              <h2 id="dv-view-title" ref={viewHeading} tabIndex={-1}>1. Discord</h2>
              {accountCard}
              <div className="dv-human">
                <h2>2. Confirmar que você é humano</h2>
                {live?.challenge && <LiveTurnstile
                  key={attempt}
                  siteKey={live.siteKey}
                  action={live.action}
                  challenge={live.challenge}
                  theme={theme ?? 'auto'}
                  onToken={setToken}
                />}
                {preview && <HumanCheck checked={human} onChange={setHuman} />}
                <button className="dv-primary dv-finish" type="button" disabled={!canFinish} aria-busy={busy} onClick={() => void finish()}>
                  <VerificationIcon name="check" />{busy ? 'Concluindo…' : 'Concluir verificação'}
                </button>
              </div>
            </>
          )}

          {stage === 'success' && (
            <>
              <div className="dv-success-mark" aria-hidden="true">
                <span className="dv-success-rays" />
                <span className="dv-success-tile"><VerificationIcon name="success-check" /></span>
              </div>
              <h2 id="dv-view-title" ref={viewHeading} tabIndex={-1}>Verificação concluída</h2>
              <p className="dv-result-copy">{preview
                ? 'A simulação foi concluída. Nenhum acesso foi liberado no Discord.'
                : 'Sua conta foi verificada. O acesso foi liberado no Discord.'}</p>
              <a className="dv-primary dv-return" href={live?.returnUrl ?? 'https://discord.com/app'}>
                <DiscordMark /><span className="dv-button-divider" aria-hidden="true" />Voltar ao Discord<VerificationIcon name="external" />
              </a>
            </>
          )}
          {error && <p role="alert" className="dv-live-error">{error}</p>}
        </section>
        {preview && <p className="dv-preview-note">Prévia com contas fictícias <span aria-hidden="true">·</span> Sem verificação real</p>}
      </div>
      {preview && (stage === 'identified' || stage === 'human') && (
        <AccountDialog key={account.name} current={account} dialogRef={dialog} onChoose={chooseAccount} onOther={useAnotherAccount} />
      )}
    </main>
  );
}
