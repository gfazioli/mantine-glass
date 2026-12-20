import { Glass } from '@gfazioli/mantine-glass';
import { Box, Group, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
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

type WithScene<T> = { children: (scene: T | null) => React.ReactNode };

// The page behind the glass: text, so frost and tint show what they do to it. Each glass gets it
// as scene: Safari and Firefox bend a copy of it.
function OverText({ children }: WithScene<HTMLParagraphElement>) {
  const [scene, setScene] = useState<HTMLParagraphElement | null>(null);
  return (
    <Box pos="relative" style={{ flex: 1, overflow: 'hidden' }}>
      <Text ref={setScene} fz="xs" lh={1.35} aria-hidden="true" pos="absolute" inset={0}>
        {text}
      </Text>
      <Group gap="sm" pos="relative" py={6}>
        {children(scene)}
      </Group>
    </Box>
  );
}

// A flat colour behind the glass, its scene too.
function OnColor({ bg, children }: { bg: string } & WithScene<HTMLDivElement>) {
  const [scene, setScene] = useState<HTMLDivElement | null>(null);
  return (
    <Box ref={setScene} bg={bg} p="sm">
      {children(scene)}
    </Box>
  );
}

const button = { component: 'button', px: 'lg', py: 8, fw: 700 } as const;

function Demo() {
  return (
    <Stack gap="md" p="md">
      <Row label="frost">
        <OverText>
          {(scene) =>
            [0, 2, 8, 16].map((frost) => (
              <Glass key={frost} {...button} scene={scene} frost={frost}>
                {frost}
              </Glass>
            ))
          }
        </OverText>
      </Row>
      <Row label="tint">
        <OverText>
          {(scene) =>
            [undefined, 'blue', 'grape', 'dark'].map((tint) => (
              <Glass key={tint ?? 'none'} {...button} scene={scene} tint={tint}>
                {tint ?? 'none'}
              </Glass>
            ))
          }
        </OverText>
      </Row>
      <Row label="autoContrast">
        <Group gap="sm">
          {[false, true].map((autoContrast) => (
            <Group key={String(autoContrast)} gap={0}>
              {['#000', '#fff'].map((bg) => (
                <OnColor key={bg} bg={bg}>
                  {(scene) => (
                    <Glass {...button} scene={scene} autoContrast={autoContrast}>
                      {String(autoContrast)}
                    </Glass>
                  )}
                </OnColor>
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

type WithScene<T> = { children: (scene: T | null) => React.ReactNode };

// The page behind the glass: text, so frost and tint show what they do to it. Each glass gets it
// as scene: Safari and Firefox bend a copy of it.
function OverText({ children }: WithScene<HTMLParagraphElement>) {
  const [scene, setScene] = useState<HTMLParagraphElement | null>(null);
  return (
    <Box pos="relative" style={{ flex: 1, overflow: 'hidden' }}>
      <Text ref={setScene} fz="xs" lh={1.35} aria-hidden="true" pos="absolute" inset={0}>
        {text}
      </Text>
      <Group gap="sm" pos="relative" py={6}>
        {children(scene)}
      </Group>
    </Box>
  );
}

// A flat colour behind the glass, its scene too.
function OnColor({ bg, children }: { bg: string } & WithScene<HTMLDivElement>) {
  const [scene, setScene] = useState<HTMLDivElement | null>(null);
  return (
    <Box ref={setScene} bg={bg} p="sm">
      {children(scene)}
    </Box>
  );
}

const button = { component: 'button', px: 'lg', py: 8, fw: 700 } as const;

function Demo() {
  return (
    <Stack gap="md" p="md">
      <Row label="frost">
        <OverText>
          {(scene) =>
            [0, 2, 8, 16].map((frost) => (
              <Glass key={frost} {...button} scene={scene} frost={frost}>
                {frost}
              </Glass>
            ))
          }
        </OverText>
      </Row>
      <Row label="tint">
        <OverText>
          {(scene) =>
            [undefined, 'blue', 'grape', 'dark'].map((tint) => (
              <Glass key={tint ?? 'none'} {...button} scene={scene} tint={tint}>
                {tint ?? 'none'}
              </Glass>
            ))
          }
        </OverText>
      </Row>
      <Row label="autoContrast">
        <Group gap="sm">
          {[false, true].map((autoContrast) => (
            <Group key={String(autoContrast)} gap={0}>
              {['#000', '#fff'].map((bg) => (
                <OnColor key={bg} bg={bg}>
                  {(scene) => (
                    <Glass {...button} scene={scene} autoContrast={autoContrast}>
                      {String(autoContrast)}
                    </Glass>
                  )}
                </OnColor>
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
