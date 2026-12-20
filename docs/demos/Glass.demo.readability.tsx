import { Glass } from '@gfazioli/mantine-glass';
import { Box, Group, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';

const code = `
import { Glass } from '@gfazioli/mantine-glass';
import { Box, Group, Stack, Text } from '@mantine/core';

const text =
  'Whatever sits on the glass has to read over whatever is behind it. Frost blurs the page, a tint colours the glass, and autoContrast raises the veil until the text keeps 4.5:1. '.repeat(4);

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Group gap="sm" wrap="wrap">
      <Text fz="xs" ff="monospace" w={110} bg="var(--mantine-color-body)">{label}</Text>
      {children}
    </Group>
  );
}

const button = { component: 'button', px: 'lg', py: 8, fw: 700 } as const;

function Demo() {
  return (
    <Box pos="relative" p="md">
      <Text fz="sm" aria-hidden="true" pos="absolute" inset={0} p="xs" style={{ overflow: 'hidden' }}>
        {text}
      </Text>
      <Stack gap="md" pos="relative">
        <Row label="frost">
          {[0, 2, 8, 16].map((frost) => (
            <Glass key={frost} {...button} frost={frost}>{frost}</Glass>
          ))}
        </Row>
        <Row label="tint">
          {[undefined, 'blue', 'grape', 'dark'].map((tint) => (
            <Glass key={tint ?? 'none'} {...button} tint={tint}>{tint ?? 'none'}</Glass>
          ))}
        </Row>
        <Row label="autoContrast">
          {[false, true].map((autoContrast) => (
            <Group key={String(autoContrast)} gap={0}>
              {['#000', '#fff'].map((bg) => (
                <Box key={bg} bg={bg} p="sm">
                  <Glass {...button} autoContrast={autoContrast}>{String(autoContrast)}</Glass>
                </Box>
              ))}
            </Group>
          ))}
        </Row>
      </Stack>
    </Box>
  );
}
`;

const text =
  'Whatever sits on the glass has to read over whatever is behind it. Frost blurs the page, a tint colours the glass, and autoContrast raises the veil until the text keeps 4.5:1. '.repeat(
    4
  );

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Group gap="sm" wrap="wrap">
      <Text fz="xs" ff="monospace" w={110} bg="var(--mantine-color-body)">
        {label}
      </Text>
      {children}
    </Group>
  );
}

const button = { component: 'button', px: 'lg', py: 8, fw: 700 } as const;

function Demo() {
  return (
    <Box pos="relative" p="md">
      <Text
        fz="sm"
        aria-hidden="true"
        pos="absolute"
        inset={0}
        p="xs"
        style={{ overflow: 'hidden' }}
      >
        {text}
      </Text>
      <Stack gap="md" pos="relative">
        <Row label="frost">
          {[0, 2, 8, 16].map((frost) => (
            <Glass key={frost} {...button} frost={frost}>
              {frost}
            </Glass>
          ))}
        </Row>
        <Row label="tint">
          {[undefined, 'blue', 'grape', 'dark'].map((tint) => (
            <Glass key={tint ?? 'none'} {...button} tint={tint}>
              {tint ?? 'none'}
            </Glass>
          ))}
        </Row>
        <Row label="autoContrast">
          {[false, true].map((autoContrast) => (
            <Group key={String(autoContrast)} gap={0}>
              {['#000', '#fff'].map((bg) => (
                <Box key={bg} bg={bg} p="sm">
                  <Glass {...button} autoContrast={autoContrast}>
                    {String(autoContrast)}
                  </Glass>
                </Box>
              ))}
            </Group>
          ))}
        </Row>
      </Stack>
    </Box>
  );
}

export const readability: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
