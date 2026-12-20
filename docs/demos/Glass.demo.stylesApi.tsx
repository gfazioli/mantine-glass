import { Glass } from '@gfazioli/mantine-glass';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';
import { STYLES_API_DATA } from '../styles-api';

const code = `
import { useState } from 'react';
import { Glass } from '@gfazioli/mantine-glass';

function Demo() {
  // The element behind the glass: Safari and Firefox bend a copy of it.
  const [scene, setScene] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setScene}>
      <Glass{{props}} scene={scene} w={240} h={110} p="md" fw={700}>
        Glass
      </Glass>
    </div>
  );
}
`;

function Demo(props: React.ComponentProps<typeof Glass>) {
  const [scene, setScene] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setScene}>
      <Glass {...props} scene={scene} w={240} h={110} p="md" fw={700}>
        Glass
      </Glass>
    </div>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: STYLES_API_DATA.Glass,
  component: Demo,
  code,
  centered: true,
};
