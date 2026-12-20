import { Glass } from '@gfazioli/mantine-glass';
import { Group, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';

const code = `
import { Glass, type GlassSpecular } from '@gfazioli/mantine-glass';
import { Group, Stack, Text } from '@mantine/core';

const lights: [string, GlassSpecular][] = [
  ['pointer', 'pointer'],
  ['position', 'position'],
  ['{40}', 40],
  ['{false}', false],
];

function Demo() {
  return (
    <Group justify="center" gap="xl" p="xl" bg="dark.7" style={{ borderRadius: 12 }}>
      {lights.map(([label, specular]) => (
        <Stack key={label} align="center" gap="xs">
          <Glass w={96} h={96} radius={48} specular={specular} />
          <Text fz="xs" ff="monospace" c="gray.3">
            specular={label}
          </Text>
        </Stack>
      ))}
    </Group>
  );
}
`;

const lights: [string, 'pointer' | 'position' | number | false][] = [
  ['pointer', 'pointer'],
  ['position', 'position'],
  ['{40}', 40],
  ['{false}', false],
];

function Demo() {
  return (
    <Group justify="center" gap="xl" p="xl" bg="dark.7" style={{ borderRadius: 12 }}>
      {lights.map(([label, specular]) => (
        <Stack key={label} align="center" gap="xs">
          <Glass w={96} h={96} radius={48} specular={specular} />
          <Text fz="xs" ff="monospace" c="gray.3">
            specular={label}
          </Text>
        </Stack>
      ))}
    </Group>
  );
}

export const specular: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
