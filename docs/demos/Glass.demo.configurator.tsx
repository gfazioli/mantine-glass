import { Glass } from '@gfazioli/mantine-glass';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';
import { Backdrop } from './Backdrop';
import { BACKDROP_SOURCE } from './sources';

const code = `
import { useState } from 'react';
import { Glass } from '@gfazioli/mantine-glass';
import { Backdrop } from './Backdrop';

function Demo() {
  // The element behind the glass: Safari and Firefox bend a copy of it.
  const [scene, setScene] = useState<HTMLDivElement | null>(null);

  return (
    <Backdrop ref={setScene}>
      <Glass scene={scene} w={260} h={120}{{props}} />
    </Backdrop>
  );
}
`;

function Demo(props: React.ComponentProps<typeof Glass>) {
  const [scene, setScene] = useState<HTMLDivElement | null>(null);

  return (
    <Backdrop ref={setScene}>
      <Glass scene={scene} w={260} h={120} {...props} />
    </Backdrop>
  );
}

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code },
    { fileName: 'Backdrop.tsx', language: 'tsx', code: BACKDROP_SOURCE },
  ],
  controls: [
    { type: 'number', prop: 'radius', initialValue: 32, libraryValue: null, min: 0, max: 60 },
    { type: 'number', prop: 'bezel', initialValue: 22, libraryValue: 22, min: 0, max: 60 },
    {
      type: 'number',
      prop: 'refraction',
      initialValue: 0.6,
      libraryValue: 0.6,
      min: 0,
      max: 1,
      step: 0.05,
    },
    {
      type: 'number',
      prop: 'dispersion',
      initialValue: 0.15,
      libraryValue: 0.15,
      min: 0,
      max: 1,
      step: 0.05,
    },
    { type: 'number', prop: 'frost', initialValue: 2, libraryValue: 2, min: 0, max: 24 },
    { type: 'color', prop: 'tint', initialValue: '', libraryValue: '' },
    {
      type: 'segmented',
      prop: 'specular',
      initialValue: 'pointer',
      libraryValue: 'pointer',
      data: ['pointer', 'position'],
    },
  ],
};
