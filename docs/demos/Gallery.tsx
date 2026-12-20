import { Glass } from '@gfazioli/mantine-liquid-glass';
import { Button, Group, SegmentedControl } from '@mantine/core';
import { useElementSize, useReducedMotion } from '@mantine/hooks';
import { IconHeart, IconHome, IconPlus, IconSearch, IconUser } from '@tabler/icons-react';
import { memo, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import classes from './Gallery.module.css';

const cards = [
  ['Aurora', '#ff6b6b', '#c2255c'],
  ['Tahoe', '#339af0', '#1864ab'],
  ['Sequoia', '#51cf66', '#087f5b'],
  ['Sonoma', '#fcc419', '#e8590c'],
  ['Ventura', '#cc5de8', '#5f3dc4'],
  ['Big Sur', '#22b8cf', '#364fc7'],
];
const tabs = [
  ['Home', IconHome],
  ['Search', IconSearch],
  ['Favorites', IconHeart],
  ['Profile', IconUser],
] as const;
const Scene = memo(function Scene() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    // Lens copies can mount later than the main scene when switching back from Live.
    const copy = ref.current;
    const source = copy?.closest('[data-demo="glass"]')?.querySelector(`.${classes.scene}`);
    if (!copy || !source || source === copy || !source.getAnimations) return;
    const tracks = source.getAnimations({ subtree: true });
    copy.getAnimations({ subtree: true }).forEach((track, i) => {
      if (tracks[i]?.currentTime != null) track.currentTime = tracks[i].currentTime;
    });
  }, []);
  return (
    <span ref={ref} aria-hidden="true" className={classes.scene}>
      <span className={classes.words}>
        {[0, 1].map((i) => (
          <span key={i}>
            Refraction <em>Liquid</em> Bezel <em>Specular</em> Lens&nbsp;
          </span>
        ))}
      </span>
      <span className={classes.cards}>
        {[0, 1].map((i) => (
          <span key={i}>
            {cards.map(([title, a, b]) => (
              <span
                className={classes.card}
                key={title}
                style={{ background: `linear-gradient(140deg,${a},${b})` }}
              >
                <strong>{title}</strong>
                <i />
                <i />
              </span>
            ))}
          </span>
        ))}
      </span>
      <span className={classes.caption}>
        {[0, 1].map((i) => (
          <span key={i}>
            drag me · over the text · <b>watch the edges</b> · no blur&nbsp;
          </span>
        ))}
      </span>
    </span>
  );
});
type Point = { x: number; y: number };
function Piece({
  round = false,
  width,
  mode,
  children,
}: {
  round?: boolean;
  width: number;
  mode: string;
  children: ReactNode;
}) {
  const w = round ? 92 : Math.min(336, width - 20);
  const h = round ? 92 : 70;
  const [position, setPosition] = useState<Point | null>(null);
  const drag = useRef<{ id: number; start: Point; origin: Point } | null>(null);
  const moved = useRef(false);
  const clamp = ({ x, y }: Point) => ({
    x: Math.min(width - w - 6, Math.max(6, x)),
    y: Math.min(434 - h, Math.max(6, y)),
  });
  const { x, y } = clamp(
    position ??
      (round ? { x: Math.round(width * 0.61), y: 270 } : { x: Math.round((width - w) / 2), y: 114 })
  );
  const props = {
    w,
    h,
    radius: h / 2,
    bezel: round ? 30 : 22,
    refraction: 0.6,
    dispersion: 0.15,
    specular: 'position' as const,
    className: classes.glass,
    children,
  };
  return (
    <div
      className={classes.piece}
      data-piece={round ? 'lens' : 'bar'}
      role="group"
      aria-label={`${round ? 'Glass lens' : 'Glass toolbar'}. Drag or move with arrow keys.`}
      style={{ transform: `translate3d(${x}px,${y}px,0)` }}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        if (
          (e.target as Element).closest(
            'input, textarea, select, button, a[href], label, [contenteditable]:not([contenteditable="false"]), audio[controls], video[controls], [role="option"], [role="menuitem"], [role="listbox"], [role="menu"], [data-no-window-drag]'
          )
        ) {
          return;
        }
        moved.current = false;
        drag.current = { id: e.pointerId, start: { x: e.clientX, y: e.clientY }, origin: { x, y } };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.start.x;
        const dy = e.clientY - d.start.y;
        if (!moved.current && Math.hypot(dx, dy) < 4) return;
        moved.current = true;
        setPosition(clamp({ x: d.origin.x + dx, y: d.origin.y + dy }));
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onKeyDownCapture={(e) => {
        const step = e.shiftKey ? 32 : 12;
        const offsets: Record<string, Point> = {
          ArrowLeft: { x: -step, y: 0 },
          ArrowRight: { x: step, y: 0 },
          ArrowUp: { x: 0, y: -step },
          ArrowDown: { x: 0, y: step },
        };
        const delta = offsets[e.key];
        if (!delta) return;
        e.preventDefault();
        setPosition(clamp({ x: x + delta.x, y: y + delta.y }));
      }}
    >
      {mode === 'lens' ? (
        <Glass.Lens {...props} backdrop={<Scene />} offsetX={x} offsetY={y} />
      ) : (
        <Glass {...props} mode={mode === 'auto' ? 'auto' : 'frosted'} />
      )}
    </div>
  );
}
export function Gallery() {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState<boolean | null>(null);
  const [mode, setMode] = useState('lens');
  const [selected, setSelected] = useState(0);
  const [reset, setReset] = useState(0);
  const stopped = paused ?? reduced;
  return (
    <>
      <div ref={ref} className={classes.stage} data-paused={stopped || undefined} data-demo="glass">
        {width > 0 && (
          <div key={reset}>
            <Scene />
            <Piece mode={mode} width={width}>
              <span
                className={classes.active}
                style={{ transform: `translateX(${selected * 100}%)` }}
              />
              {tabs.map(([label, Icon], i) => (
                <button
                  type="button"
                  aria-label={label}
                  key={label}
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                >
                  <Icon size={26} />
                </button>
              ))}
            </Piece>
            <Piece mode={mode} round width={width}>
              <button
                type="button"
                aria-label="Next tab"
                onClick={() => setSelected((n) => (n + 1) % tabs.length)}
              >
                <IconPlus size={32} />
              </button>
            </Piece>
          </div>
        )}
      </div>
      <Group mt="sm" gap="xs" justify="space-between">
        <SegmentedControl
          size="xs"
          value={mode}
          onChange={setMode}
          data={[
            { label: 'Lens', value: 'lens' },
            { label: 'Live · auto', value: 'auto' },
            { label: 'Frosted', value: 'frosted' },
          ]}
        />
        <Group gap="xs">
          <Button size="compact-sm" variant="default" onClick={() => setPaused(!stopped)}>
            {stopped ? 'Play' : 'Pause'}
          </Button>
          <Button
            size="compact-sm"
            variant="default"
            onClick={() => {
              setReset((n) => n + 1);
              setSelected(0);
            }}
          >
            Reset
          </Button>
        </Group>
      </Group>
    </>
  );
}
