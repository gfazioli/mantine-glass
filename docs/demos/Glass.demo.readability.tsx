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
    <Group gap="sm" wrap="nowrap" align="center">
      <Text fz="xs" ff="monospace" w={100} style={{ flexShrink: 0 }}>
        {label}
      </Text>
      {children}
    </Group>
  );
}

// The page behind the glass: text, so frost and tint show what they do to it.
function OverText({ children }: { children: React.ReactNode }) {
  return (
    <Box pos="relative" style={{ flex: 1, overflow: 'hidden' }}>
      <Text fz="xs" lh={1.35} aria-hidden="true" pos="absolute" inset={0}>
        {text}
      </Text>
      <Group gap="sm" pos="relative" py={6}>
        {children}
      </Group>
    </Box>
  );
}

const button = { component: 'button', px: 'lg', py: 8, fw: 700 } as const;

function Demo() {
  return (
    <Stack gap="md" p="md">
      <Row label="frost">
        <OverText>
          {[0, 2, 8, 16].map((frost) => (
            <Glass key={frost} {...button} frost={frost}>
              {frost}
            </Glass>
          ))}
        </OverText>
      </Row>
      <Row label="tint">
        <OverText>
          {[undefined, 'blue', 'grape', 'dark'].map((tint) => (
            <Glass key={tint ?? 'none'} {...button} tint={tint}>
              {tint ?? 'none'}
            </Glass>
          ))}
        </OverText>
      </Row>
      <Row label="autoContrast">
        <Group gap="sm">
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
        </Group>
      </Row>
    </Stack>
  );
}
`;

const text =
  'Whatever sits on the glass has to read over whatever is behind it. Frost blurs the page, a tint colours the glass, and autoContrast raises the veil until the text keeps 4.5:1. '.repeat(
    4
  );

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Group gap="sm" wrap="nowrap" align="center">
      <Text fz="xs" ff="monospace" w={100} style={{ flexShrink: 0 }}>
        {label}
      </Text>
      {children}
    </Group>
  );
}

// The page behind the glass: text, so frost and tint show what they do to it.
function OverText({ children }: { children: React.ReactNode }) {
  return (
    <Box pos="relative" style={{ flex: 1, overflow: 'hidden' }}>
      <Text fz="xs" lh={1.35} aria-hidden="true" pos="absolute" inset={0}>
        {text}
      </Text>
      <Group gap="sm" pos="relative" py={6}>
        {children}
      </Group>
    </Box>
  );
}

const button = { component: 'button', px: 'lg', py: 8, fw: 700 } as const;

function Demo() {
  return (
    <Stack gap="md" p="md">
      <Row label="frost">
        <OverText>
          {[0, 2, 8, 16].map((frost) => (
            <Glass key={frost} {...button} frost={frost}>
              {frost}
            </Glass>
          ))}
        </OverText>
      </Row>
      <Row label="tint">
        <OverText>
          {[undefined, 'blue', 'grape', 'dark'].map((tint) => (
            <Glass key={tint ?? 'none'} {...button} tint={tint}>
              {tint ?? 'none'}
            </Glass>
          ))}
        </OverText>
      </Row>
      <Row label="autoContrast">
        <Group gap="sm">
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
        </Group>
      </Row>
    </Stack>
  );
}

export const readability: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
