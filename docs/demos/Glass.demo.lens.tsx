import { Glass } from '@gfazioli/mantine-glass';
import { Box } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { Glass } from '@gfazioli/mantine-glass';
import { Box } from '@mantine/core';

const W = 640;
const H = 360;
const SIZE = 140;

// The scene, drawn twice: once on the page, once as the lens's copy.
function Scene() {
  return (
    <div
      style={{
        width: W,
        height: H,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontSize: 72,
        fontWeight: 800,
        letterSpacing: '-0.04em',
        background:
          'radial-gradient(40% 60% at 20% 30%, #ff6b9d, transparent 60%), radial-gradient(40% 60% at 80% 70%, #22d3ee, transparent 60%), repeating-linear-gradient(90deg, #ffffff22 0 2px, transparent 2px 32px), linear-gradient(135deg, #3b2bd6, #0b6bcb)',
      }}
    >
      Glass.Lens
    </div>
  );
}

function Demo() {
  const [at, setAt] = useState({ x: (W - SIZE) / 2, y: (H - SIZE) / 2 });

  return (
    <Box maw="100%" style={{ overflow: 'auto' }}>
      <Box
        pos="relative"
        w={W}
        h={H}
        mx="auto"
        style={{ borderRadius: 16, overflow: 'hidden', cursor: 'none', touchAction: 'none' }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setAt({
            x: Math.min(W - SIZE, Math.max(0, event.clientX - rect.left - SIZE / 2)),
            y: Math.min(H - SIZE, Math.max(0, event.clientY - rect.top - SIZE / 2)),
          });
        }}
      >
        <Scene />
        <Glass.Lens
          pos="absolute"
          left={at.x}
          top={at.y}
          w={SIZE}
          h={SIZE}
          radius={SIZE / 2}
          bezel={30}
          zoom={1.6}
          backdrop={<Scene />}
          offsetX={at.x}
          offsetY={at.y}
        />
      </Box>
    </Box>
  );
}
`;

const W = 640;
const H = 360;
const SIZE = 140;

function Scene() {
  return (
    <div
      style={{
        width: W,
        height: H,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontSize: 72,
        fontWeight: 800,
        letterSpacing: '-0.04em',
        background:
          'radial-gradient(40% 60% at 20% 30%, #ff6b9d, transparent 60%), radial-gradient(40% 60% at 80% 70%, #22d3ee, transparent 60%), repeating-linear-gradient(90deg, #ffffff22 0 2px, transparent 2px 32px), linear-gradient(135deg, #3b2bd6, #0b6bcb)',
      }}
    >
      Glass.Lens
    </div>
  );
}

function Demo() {
  const [at, setAt] = useState({ x: (W - SIZE) / 2, y: (H - SIZE) / 2 });

  return (
    <Box maw="100%" style={{ overflow: 'auto' }}>
      <Box
        pos="relative"
        w={W}
        h={H}
        mx="auto"
        style={{ borderRadius: 16, overflow: 'hidden', cursor: 'none', touchAction: 'none' }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setAt({
            x: Math.min(W - SIZE, Math.max(0, event.clientX - rect.left - SIZE / 2)),
            y: Math.min(H - SIZE, Math.max(0, event.clientY - rect.top - SIZE / 2)),
          });
        }}
      >
        <Scene />
        <Glass.Lens
          pos="absolute"
          left={at.x}
          top={at.y}
          w={SIZE}
          h={SIZE}
          radius={SIZE / 2}
          bezel={30}
          zoom={1.6}
          backdrop={<Scene />}
          offsetX={at.x}
          offsetY={at.y}
        />
      </Box>
    </Box>
  );
}

export const lens: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
