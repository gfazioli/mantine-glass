import { Glass } from '@gfazioli/mantine-glass';
import { MantineDemo } from '@mantinex/demo';
import React from 'react';
import { STYLES_API_DATA } from '../styles-api';

const code = `
import { Glass } from '@gfazioli/mantine-glass';

function Demo() {
  return (
    <Glass{{props}} w={240} h={110} p="md" fw={700}>
      Glass
    </Glass>
  );
}
`;

function Demo(props: React.ComponentProps<typeof Glass>) {
  return (
    <Glass {...props} w={240} h={110} p="md" fw={700}>
      Glass
    </Glass>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: STYLES_API_DATA.Glass,
  component: Demo,
  code,
  centered: true,
};
