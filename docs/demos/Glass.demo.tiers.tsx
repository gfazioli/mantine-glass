import { Glass } from '@gfazioli/mantine-glass';
import { Box, Group, SimpleGrid, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';

const code = `
import { Glass } from '@gfazioli/mantine-glass';
import { Box, Group, SimpleGrid, Text, Title } from '@mantine/core';

const chips = ['#fa5252', '#fab005', '#40c057', '#228be6', '#be4bdb'];

// A piece of page, 200 × 210: the same markup is the Lens's backdrop.
function Page() {
  return (
    <Box w={200} h={210} p="sm" bg="var(--mantine-color-body)">
      <Title order={4}>Bend light</Title>
      <Text fz="xs" mt={4}>
        A glass toolbar over an ordinary page: the letters fold at its edge.
      </Text>
      <Group gap={6} mt="xs" wrap="nowrap">
        {chips.map((color) => (
          <Box key={color} h={40} style={{ flex: 1, borderRadius: 8, background: color }} />
        ))}
      </Group>
      <Text fz="xs" mt="xs">
        Chromium refracts it; Safari, Firefox and iOS frost it.
      </Text>
    </Box>
  );
}

const toolbar = { w: 150, h: 48, pos: 'absolute', left: 25, top: 74 } as const;

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm">
      {(['auto', 'frosted', 'lens'] as const).map((tier) => (
        <div key={tier}>
          <Box pos="relative" w={200} mx="auto" style={{ overflow: 'hidden', borderRadius: 12 }}>
            <Page />
            {tier === 'lens' ? (
              <Glass.Lens {...toolbar} backdrop={<Page />} offsetX={25} offsetY={74} />
            ) : (
              <Glass {...toolbar} mode={tier} />
            )}
          </Box>
          <Text ta="center" fz="sm" mt="xs">
            {tier === 'lens' ? '<Glass.Lens>' : \`mode="\${tier}"\`}
          </Text>
        </div>
      ))}
    </SimpleGrid>
  );
}
`;

const chips = ['#fa5252', '#fab005', '#40c057', '#228be6', '#be4bdb'];

function Page() {
  return (
    <Box w={200} h={210} p="sm" bg="var(--mantine-color-body)">
      <Title order={4}>Bend light</Title>
      <Text fz="xs" mt={4}>
        A glass toolbar over an ordinary page: the letters fold at its edge.
      </Text>
      <Group gap={6} mt="xs" wrap="nowrap">
        {chips.map((color) => (
          <Box key={color} h={40} style={{ flex: 1, borderRadius: 8, background: color }} />
        ))}
      </Group>
      <Text fz="xs" mt="xs">
        Chromium refracts it; Safari, Firefox and iOS frost it.
      </Text>
    </Box>
  );
}

const toolbar = { w: 150, h: 48, pos: 'absolute', left: 25, top: 74 } as const;

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm">
      {(['auto', 'frosted', 'lens'] as const).map((tier) => (
        <div key={tier}>
          <Box pos="relative" w={200} mx="auto" style={{ overflow: 'hidden', borderRadius: 12 }}>
            <Page />
            {tier === 'lens' ? (
              <Glass.Lens {...toolbar} backdrop={<Page />} offsetX={25} offsetY={74} />
            ) : (
              <Glass {...toolbar} mode={tier} />
            )}
          </Box>
          <Text ta="center" fz="sm" mt="xs">
            {tier === 'lens' ? '<Glass.Lens>' : `mode="${tier}"`}
          </Text>
        </div>
      ))}
    </SimpleGrid>
  );
}

export const tiers: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
