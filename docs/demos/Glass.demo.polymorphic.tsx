import { Glass } from '@gfazioli/mantine-glass';
import { Box, Group, Tabs, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';

const code = `
import { Glass } from '@gfazioli/mantine-glass';
import { useState } from 'react';
import { Box, Group, Tabs, Text } from '@mantine/core';

const text =
  'Glass takes any root through the component prop and keeps its layout: a button, a link, a tab list. Hover, press and tab through them: the states never use opacity, which would cut the glass off from what is behind it. '.repeat(3);

function Demo() {
  // The text behind the glass: Safari and Firefox bend a copy of it.
  const [scene, setScene] = useState<HTMLParagraphElement | null>(null);

  return (
    <Box pos="relative" p="lg">
      <Text ref={setScene} fz="sm" c="dimmed" aria-hidden="true" pos="absolute" inset={0} p="md">
        {text}
      </Text>
      <Group gap="md" pos="relative">
        <Glass component="button" scene={scene} px="xl" py="sm" fw={700}>
          Button
        </Glass>
        <Glass component="button" scene={scene} px="xl" py="sm" fw={700} tint="blue">
          Tinted
        </Glass>
        <Glass component="button" scene={scene} px="xl" py="sm" fw={700} disabled>
          Disabled
        </Glass>
        <Glass component="a" href="#polymorphic" scene={scene} px="xl" py="sm" fw={700} td="none">
          Link
        </Glass>
      </Group>
      <Tabs defaultValue="glass" variant="pills" radius="xl" mt="lg" pos="relative">
        <Glass component={Tabs.List} scene={scene} p={6} w="fit-content">
          <Tabs.Tab value="glass">Glass</Tabs.Tab>
          <Tabs.Tab value="lens">Lens</Tabs.Tab>
          <Tabs.Tab value="hook">Hook</Tabs.Tab>
        </Glass>
      </Tabs>
    </Box>
  );
}
`;

const text =
  'Glass takes any root through the component prop and keeps its layout: a button, a link, a tab list. Hover, press and tab through them: the states never use opacity, which would cut the glass off from what is behind it. '.repeat(
    3
  );

function Demo() {
  // The text behind the glass: Safari and Firefox bend a copy of it.
  const [scene, setScene] = useState<HTMLParagraphElement | null>(null);

  return (
    <Box pos="relative" p="lg">
      <Text ref={setScene} fz="sm" c="dimmed" aria-hidden="true" pos="absolute" inset={0} p="md">
        {text}
      </Text>
      <Group gap="md" pos="relative">
        <Glass component="button" scene={scene} px="xl" py="sm" fw={700}>
          Button
        </Glass>
        <Glass component="button" scene={scene} px="xl" py="sm" fw={700} tint="blue">
          Tinted
        </Glass>
        <Glass component="button" scene={scene} px="xl" py="sm" fw={700} disabled>
          Disabled
        </Glass>
        <Glass component="a" href="#polymorphic" scene={scene} px="xl" py="sm" fw={700} td="none">
          Link
        </Glass>
      </Group>
      <Tabs defaultValue="glass" variant="pills" radius="xl" mt="lg" pos="relative">
        <Glass component={Tabs.List} scene={scene} p={6} w="fit-content">
          <Tabs.Tab value="glass">Glass</Tabs.Tab>
          <Tabs.Tab value="lens">Lens</Tabs.Tab>
          <Tabs.Tab value="hook">Hook</Tabs.Tab>
        </Glass>
      </Tabs>
    </Box>
  );
}

export const polymorphic: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
