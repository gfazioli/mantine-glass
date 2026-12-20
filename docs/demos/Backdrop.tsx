import React from 'react';

/** Stripes and a line of type: something for the glass to bend. */
export function Backdrop({ children }: { children?: React.ReactNode }) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        minHeight: 260,
        overflow: 'hidden',
        borderRadius: 'var(--mantine-radius-md)',
        background:
          'repeating-linear-gradient(55deg, #4c1d95 0 24px, #845ef7 24px 48px, #15aabf 48px 72px)',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          fontSize: 56,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          whiteSpace: 'nowrap',
        }}
      >
        Glass refracts
      </div>
      {children}
    </div>
  );
}
