import { Glass } from '@gfazioli/mantine-liquid-glass';
import { MantineDemo } from '@mantinex/demo';
export { Gallery } from './Gallery';

const background =
  'repeating-linear-gradient(55deg, #4c1d95 0 24px, #845ef7 24px 48px, #15aabf 48px 72px)';
export const configurator: MantineDemo = {
  type: 'configurator',
  component: (props) => (
    <Glass.Lens
      w={230}
      h={110}
      backdrop={<span style={{ display: 'block', height: '100%', background }} />}
      {...props}
    />
  ),
  code: `import { Glass } from '@gfazioli/mantine-liquid-glass';

function Demo() {
  const background = '${background}';
  return (
    <Glass.Lens{{props}}
      w={230}
      h={110}
      backdrop={<span style={{ display: 'block', height: '100%', background }} />}
    />
  );
}`,
  centered: true,
  minHeight: 230,
  controls: [
    { type: 'number', prop: 'bezel', initialValue: 22, libraryValue: 22, min: 0, max: 55, step: 1 },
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
    {
      type: 'number',
      prop: 'radius',
      initialValue: 38,
      libraryValue: 'xl',
      min: 0,
      max: 55,
      step: 1,
    },
    { type: 'number', prop: 'frost', initialValue: 0, libraryValue: 0, min: 0, max: 20, step: 1 },
    { type: 'number', prop: 'zoom', initialValue: 1, libraryValue: 1, min: 1, max: 2, step: 0.1 },
    { type: 'color', prop: 'tint', initialValue: 'blue', libraryValue: undefined },
    {
      type: 'segmented',
      prop: 'specular',
      initialValue: 'pointer',
      libraryValue: 'pointer',
      data: ['pointer', 'position', 'static'].map((value) => ({ value, label: value })),
    },
  ],
};
function LiveButton() {
  return (
    <div style={{ background, padding: 42, borderRadius: 18 }}>
      <Glass component="button" type="button" radius={32} px={32} py={16} c="white" fw={700}>
        Play album
      </Glass>
    </div>
  );
}
export const button: MantineDemo = {
  type: 'code',
  component: LiveButton,
  centered: true,
  defaultExpanded: false,
  code: `import { Glass } from '@gfazioli/mantine-liquid-glass';

function Demo() {
  const background = '${background}';
  return (
    <div style={{ background, padding: 42, borderRadius: 18 }}>
      <Glass component="button" type="button" radius={32} px={32} py={16} c="white" fw={700}>
        Play album
      </Glass>
    </div>
  );
}`,
};
