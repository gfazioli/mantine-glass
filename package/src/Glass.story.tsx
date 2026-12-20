import React from 'react';
import { Glass } from './index';

export default { title: 'Glass' };
const background =
  'repeating-linear-gradient(55deg, #7048e8 0 18px, #15aabf 18px 36px, #fcc419 36px 54px)';
export function Live() {
  return (
    <div style={{ background, padding: 48 }}>
      <Glass component="button" type="button" p="xl" radius={36} c="white">
        Live backdrop
      </Glass>
      <Glass component="button" type="button" p="xl" radius={36} mode="frosted" c="white" ml="xl">
        Frosted
      </Glass>
    </div>
  );
}
export function Lens() {
  return (
    <Glass.Lens
      w={320}
      h={100}
      radius={50}
      dispersion={0.25}
      backdrop={<span style={{ display: 'block', height: '100%', background }} />}
    />
  );
}
