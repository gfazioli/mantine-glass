import { useGlassFilter } from '@gfazioli/mantine-glass';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Backdrop } from './Backdrop';
import { BACKDROP_SOURCE } from './sources';

const code = `
import { useGlassFilter } from '@gfazioli/mantine-glass';
import { Backdrop } from './Backdrop';

function Demo() {
  const { ref, filter, defs, backdropSupported } = useGlassFilter({ bezel: 28, refraction: 0.7 });
  // Chromium refracts the page behind; other engines, and the first frame, get a blur.
  const backdrop = backdropSupported && filter ? \`\${filter} blur(1px)\` : 'blur(12px)';

  return (
    <Backdrop>
      {defs}
      <div
        ref={ref}
        style={{
          width: 220,
          height: 130,
          borderRadius: 40,
          border: '1px solid rgb(255 255 255 / 40%)',
          backdropFilter: backdrop,
          WebkitBackdropFilter: backdrop,
        }}
      />
    </Backdrop>
  );
}
`;

function Demo() {
  const { ref, filter, defs, backdropSupported } = useGlassFilter({ bezel: 28, refraction: 0.7 });
  // Chromium refracts the page behind; other engines, and the first frame, get a blur.
  const backdrop = backdropSupported && filter ? `${filter} blur(1px)` : 'blur(12px)';

  return (
    <Backdrop>
      {defs}
      <div
        ref={ref}
        style={{
          width: 220,
          height: 130,
          borderRadius: 40,
          border: '1px solid rgb(255 255 255 / 40%)',
          backdropFilter: backdrop,
          WebkitBackdropFilter: backdrop,
        }}
      />
    </Backdrop>
  );
}

export const hook: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code },
    { fileName: 'Backdrop.tsx', language: 'tsx', code: BACKDROP_SOURCE },
  ],
  defaultExpanded: false,
};
