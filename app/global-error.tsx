'use client';

/**
 * the root layout itself failed: a bare page with the essentials and no theme or fonts to rely on, so it uses the
 * system's own colours (Canvas / CanvasText, light or dark) and font: neutral in every theme (docs/THEMING.md)
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" style={{ colorScheme: 'light dark' }}>
      <body style={{ margin: 0, minHeight: '100dvh', display: 'grid', placeItems: 'center', fontFamily: 'system-ui, sans-serif', background: 'Canvas', color: 'CanvasText' }}>
        <main style={{ maxWidth: 32 * 16, padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontWeight: 600, fontSize: 36, letterSpacing: '-0.02em', margin: '0 0 12px' }}>This site could not load.</h1>
          <p style={{ opacity: 0.7, lineHeight: 1.6 }}>Please try again in a moment.</p>
          <button type="button" onClick={reset} style={{ marginTop: 20, height: 44, padding: '0 20px', borderRadius: 999, border: 0, background: 'CanvasText', color: 'Canvas', fontWeight: 600, cursor: 'pointer' }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
