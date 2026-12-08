'use client';

import { useEffect, useRef, useState } from 'react';
import { loadTurnstile } from '@/lib/turnstile-client';
import type { Theme } from '@/lib/visitor-theme';

export function LiveTurnstile({ siteKey, action, challenge, theme, onToken }: {
  siteKey: string;
  action: string;
  challenge: string;
  theme: Theme;
  onToken: (token: string | null) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [retry, setRetry] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let active = true;
    let widget: string | undefined;
    const timeout = window.setTimeout(() => {
      if (active && !widget) setStatus('failed');
    }, 12_000);

    void loadTurnstile().then(() => {
      if (!active || !root.current || !window.turnstile) return;
      onToken(null);
      widget = window.turnstile.render(root.current, {
        sitekey: siteKey,
        action,
        cData: challenge,
        theme,
        size: window.matchMedia('(max-width: 355px)').matches ? 'compact' : 'flexible',
        'response-field': false,
        callback: (token: string) => { if (active) onToken(token); },
        'expired-callback': () => { if (active) onToken(null); },
        'error-callback': () => {
          if (active) {
            onToken(null);
            setStatus('failed');
          }
        },
      });
      clearTimeout(timeout);
      setStatus('ready');
    }).catch(() => { if (active) setStatus('failed'); });

    return () => {
      active = false;
      clearTimeout(timeout);
      if (widget) window.turnstile?.remove(widget);
    };
  }, [siteKey, action, challenge, theme, retry, onToken]);

  return (
    <div className="dv-live-captcha">
      <div ref={root} aria-label="Verificação Cloudflare Turnstile" />
      {status === 'loading' && <p role="status">Carregando verificação…</p>}
      {status === 'failed' && (
        <p role="alert">
          Falha ao carregar a verificação.{' '}
          <button type="button" onClick={() => { setStatus('loading'); setRetry(x => x + 1); }}>Tentar novamente</button>
        </p>
      )}
    </div>
  );
}
