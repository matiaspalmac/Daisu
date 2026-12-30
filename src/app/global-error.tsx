'use client';

import { useSyncExternalStore } from 'react';

const TEXTS = {
  es: ['Algo salió mal', 'No pudimos cargar la página. Inténtalo de nuevo.', 'Reintentar'],
  en: ['Something went wrong', 'We could not load the page. Please try again.', 'Try again'],
  'pt-BR': ['Algo deu errado', 'Não foi possível carregar a página. Tente novamente.', 'Tentar novamente'],
};

/** Only when the layout itself fails, so nothing of it can be used here: neither the styles nor the translations. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const path = useSyncExternalStore(() => () => { }, () => location.pathname, () => '/');
  const locale = /^\/en(\/|$)/.test(path) ? 'en' : /^\/br(\/|$)/.test(path) ? 'pt-BR' : 'es';
  const [title, text, retry] = TEXTS[locale];
  return (
    <html lang={locale}>
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#fff8f0', color: '#130f54', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
        <title>{`${title} · Daisu`}</title>
        <main role="alert" style={{ padding: 24 }}>
          <img src="/brand/icon.svg" alt="" width={72} height={72} />
          <h1>{title}</h1>
          <p>{text}</p>
          <button onClick={reset} style={{ padding: '14px 28px', border: 0, borderRadius: 16, background: '#6c4de6', color: '#fff', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>{retry}</button>
        </main>
      </body>
    </html>
  );
}
