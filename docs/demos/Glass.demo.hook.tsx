import { useGlassFilter } from '@gfazioli/mantine-glass';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { Backdrop } from './Backdrop';
import { BACKDROP_SOURCE } from './sources';

const code = `
import { useGlassFilter } from '@gfazioli/mantine-glass';
import { Backdrop } from './Backdrop';

function Demo() {
  const { ref, filter, defs } = useGlassFilter({ bezel: 28, refraction: 0.7 });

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
          // Until the map exists, or where the engine cannot refract, a blur.
          backdropFilter: filter ?? 'blur(12px)',
          WebkitBackdropFilter: filter ? undefined : 'blur(12px)',
        }}
      />
    </Backdrop>
  );
}
`;

function Demo() {
  const { ref, filter, defs } = useGlassFilter({ bezel: 28, refraction: 0.7 });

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
          backdropFilter: filter ?? 'blur(12px)',
          WebkitBackdropFilter: filter ? undefined : 'blur(12px)',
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
