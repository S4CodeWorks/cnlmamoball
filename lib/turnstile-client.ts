declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: object) => string;
      reset: (widget: string) => void;
      remove: (widget: string) => void;
    };
    __cfTurnstileReady?: () => void;
  }
}

let scriptPromise: Promise<void> | null = null;

export function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      window.__cfTurnstileReady = resolve;
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__cfTurnstileReady&render=explicit';
      script.async = true;
      script.onerror = () => {
        scriptPromise = null;
        script.remove();
        reject(new Error('security provider'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}
