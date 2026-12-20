import React, { useEffect, useRef, useState } from 'react';
import classes from './Usage.module.css';

interface DraggableProps {
  /** Accessible name of the group */
  label: string;
  /** Initial position, from the stage's width */
  initial: (stageWidth: number) => { x: number; y: number };
  children: React.ReactNode;
}

const INSET = 6;

// A piece the pointer drags (after 4px) and the arrow keys move (12px, 32px with Shift),
// clamped inside its stage, the nearest positioned parent.
export function Draggable({ label, initial, children }: DraggableProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{
    id: number;
    dx: number;
    dy: number;
    x0: number;
    y0: number;
    moved: boolean;
  }>(null);

  const clamp = (x: number, y: number) => {
    const node = ref.current;
    const stage = node?.offsetParent as HTMLElement | null;
    if (!node || !stage) return { x, y };
    return {
      x: Math.min(Math.max(INSET, x), stage.clientWidth - node.offsetWidth - INSET),
      y: Math.min(Math.max(INSET, y), stage.clientHeight - node.offsetHeight - INSET),
    };
  };

  useEffect(() => {
    const stage = ref.current?.offsetParent as HTMLElement | null;
    if (!stage) return undefined;
    const start = initial(stage.clientWidth);
    setPosition(clamp(start.x, start.y));
    const observer = new ResizeObserver(() => setPosition((p) => p && clamp(p.x, p.y)));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={classes.piece}
      role="group"
      tabIndex={0}
      aria-label={`${label}. Drag, or move with the arrow keys.`}
      style={{
        transform: position ? `translate(${position.x}px, ${position.y}px)` : undefined,
        visibility: position ? undefined : 'hidden',
      }}
      onPointerDown={(event) => {
        if (!position || event.button !== 0) return;
        delete event.currentTarget.dataset.dragged;
        drag.current = {
          id: event.pointerId,
          dx: event.clientX - position.x,
          dy: event.clientY - position.y,
          x0: event.clientX,
          y0: event.clientY,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const state = drag.current;
        if (!state || state.id !== event.pointerId) return;
        if (!state.moved && Math.hypot(event.clientX - state.x0, event.clientY - state.y0) < 4) {
          return;
        }
        if (!state.moved) {
          state.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        setPosition(clamp(event.clientX - state.dx, event.clientY - state.dy));
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onLostPointerCapture={(event) => {
        // Capture is taken only once the pointer has moved: the click that follows is not a tab's.
        event.currentTarget.dataset.dragged = '';
      }}
      onClickCapture={(event) => {
        if (event.currentTarget.dataset.dragged !== undefined) event.stopPropagation();
        delete event.currentTarget.dataset.dragged;
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || !position) return;
        const step = event.shiftKey ? 32 : 12;
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
          ArrowDown: [0, step],
        };
        const move = moves[event.key];
        if (!move) return;
        event.preventDefault();
        setPosition(clamp(position.x + move[0], position.y + move[1]));
      }}
    >
      {children}
    </div>
  );
}
