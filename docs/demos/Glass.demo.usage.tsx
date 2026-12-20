import { Glass } from '@gfazioli/mantine-glass';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';
import { Draggable } from './Draggable';
import { DRAGGABLE_SOURCE, USAGE_CSS_SOURCE } from './sources';
import classes from './Usage.module.css';

const code = `
import { useState } from 'react';
import { Glass } from '@gfazioli/mantine-glass';
import { Draggable } from './Draggable';
import classes from './Usage.module.css';

const cards = [
  ['Aurora', '#ff6b6b', '#c2255c'],
  ['Lagoon', '#339af0', '#1864ab'],
  ['Meadow', '#51cf66', '#087f5b'],
  ['Ember', '#fcc419', '#e8590c'],
  ['Orchid', '#cc5de8', '#5f3dc4'],
  ['Glacier', '#22b8cf', '#364fc7'],
];

const tabs = [
  ['Home', 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
  ['Search', 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-3.5-3.5'],
  ['Favorites', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  ['Profile', 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'],
];

// Across the lower half of the headline, whose size follows the stage (clamp(52px, 10cqw, 96px)).
const barTop = (w: number) => 22 + Math.min(96, Math.max(52, w * 0.1)) * 0.62;

function Icon({ path, size = 26 }: { path: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Demo() {
  const [selected, setSelected] = useState(0);
  // The element behind the glass: Safari and Firefox bend a copy of it.
  const [scene, setScene] = useState<HTMLDivElement | null>(null);

  return (
    <div className={classes.stage} ref={setScene}>
      <div className={classes.headline}>
        Bend <em>light,</em> not <em>pixels</em>
      </div>
      <div className={classes.cards}>
        {cards.map(([name, from, to]) => (
          <span key={name} className={classes.card}
            style={{ background: \`linear-gradient(140deg, \${from}, \${to})\` }}>
            <strong>{name}</strong>
            <i />
            <i />
          </span>
        ))}
      </div>
      <div className={classes.footline}>
        drag me <b>over the type</b>
      </div>

      <Draggable label="Glass tab bar" initial={(w) => ({ x: (w - 336) / 2 - 40, y: barTop(w) })}>
        <Glass className={classes.bar} radius={35} c="white" scene={scene}>
          <span className={classes.selected}
            style={{ transform: \`translateX(\${selected * 100}%)\` }} />
          {tabs.map(([label, path], index) => (
            <button key={label} type="button" className={classes.tab} aria-label={label}
              aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <Icon path={path} />
            </button>
          ))}
        </Glass>
      </Draggable>

      <Draggable label="Glass button" initial={(w) => ({ x: w * 0.66, y: 250 })}>
        <Glass className={classes.knob} radius={46} c="white" scene={scene}>
          <Icon path="M12 5v14M5 12h14" size={32} />
        </Glass>
      </Draggable>
    </div>
  );
}
`;

const cards = [
  ['Aurora', '#ff6b6b', '#c2255c'],
  ['Lagoon', '#339af0', '#1864ab'],
  ['Meadow', '#51cf66', '#087f5b'],
  ['Ember', '#fcc419', '#e8590c'],
  ['Orchid', '#cc5de8', '#5f3dc4'],
  ['Glacier', '#22b8cf', '#364fc7'],
];

const tabs = [
  ['Home', 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
  ['Search', 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-3.5-3.5'],
  ['Favorites', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  ['Profile', 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'],
];

// Across the lower half of the headline, whose size follows the stage (clamp(52px, 10cqw, 96px)).
const barTop = (w: number) => 22 + Math.min(96, Math.max(52, w * 0.1)) * 0.62;

function Icon({ path, size = 26 }: { path: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

function Demo() {
  const [selected, setSelected] = useState(0);
  // The element behind the glass: Safari and Firefox bend a copy of it.
  const [scene, setScene] = useState<HTMLDivElement | null>(null);

  return (
    <div className={classes.stage} ref={setScene}>
      <div className={classes.headline}>
        Bend <em>light,</em> not <em>pixels</em>
      </div>
      <div className={classes.cards}>
        {cards.map(([name, from, to]) => (
          <span
            key={name}
            className={classes.card}
            style={{ background: `linear-gradient(140deg, ${from}, ${to})` }}
          >
            <strong>{name}</strong>
            <i />
            <i />
          </span>
        ))}
      </div>
      <div className={classes.footline}>
        drag me <b>over the type</b>
      </div>

      <Draggable label="Glass tab bar" initial={(w) => ({ x: (w - 336) / 2 - 40, y: barTop(w) })}>
        <Glass className={classes.bar} radius={35} c="white" scene={scene}>
          <span
            className={classes.selected}
            style={{ transform: `translateX(${selected * 100}%)` }}
          />
          {tabs.map(([label, path], index) => (
            <button
              key={label}
              type="button"
              className={classes.tab}
              aria-label={label}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <Icon path={path} />
            </button>
          ))}
        </Glass>
      </Draggable>

      <Draggable label="Glass button" initial={(w) => ({ x: w * 0.66, y: 250 })}>
        <Glass className={classes.knob} radius={46} c="white" scene={scene}>
          <Icon path="M12 5v14M5 12h14" size={32} />
        </Glass>
      </Draggable>
    </div>
  );
}

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code },
    { fileName: 'Draggable.tsx', language: 'tsx', code: DRAGGABLE_SOURCE },
    { fileName: 'Usage.module.css', language: 'scss', code: USAGE_CSS_SOURCE },
  ],
  defaultExpanded: false,
};
