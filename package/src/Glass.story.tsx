import React from 'react';
import { Glass } from './Glass';

export default { title: 'Glass' };

const backdrop = {
  display: 'grid',
  placeItems: 'center',
  minHeight: 320,
  padding: 40,
  background:
    'repeating-linear-gradient(55deg, #4c1d95 0 24px, #845ef7 24px 48px, #15aabf 48px 72px)',
};

export function Usage() {
  return (
    <div style={backdrop}>
      <Glass w={260} h={120} p="md" c="white" fw={700}>
        Glass
      </Glass>
    </div>
  );
}

export function Frosted() {
  return (
    <div style={backdrop}>
      <Glass w={260} h={120} mode="frosted" tint="blue" />
    </div>
  );
}

/** Outside Chromium the glass bends an inert copy of the backdrop; in Chromium, the live page. */
export function Scene() {
  const [scene, setScene] = React.useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setScene}
      style={{ ...backdrop, position: 'relative', color: '#fff', fontSize: 56, fontWeight: 800 }}
    >
      Glass refracts
      <Glass scene={scene} w={260} h={120} pos="absolute" />
    </div>
  );
}

export function Lens() {
  return (
    <div style={{ ...backdrop, position: 'relative' }}>
      <Glass.Lens
        w={160}
        h={160}
        radius={80}
        zoom={1.5}
        backdrop={<div style={{ ...backdrop, width: 400, height: 320 }} />}
        offsetX={120}
        offsetY={80}
      />
    </div>
  );
}
