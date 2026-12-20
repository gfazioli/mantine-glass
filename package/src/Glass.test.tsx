import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import React from 'react';
import { drawDisplacement } from './displacement';
import { Glass, GlassLens, useGlassFilter } from './index';

function canvas(width = 150, height = 60) {
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width);
  jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height);
  const context = {
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: jest.fn(),
  };
  jest
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return jest
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue('data:image/png;base64,AA==');
}
function Custom() {
  const { ref, defs, id, filter } = useGlassFilter({ dispersion: 0 });
  return (
    <>
      <div ref={ref} data-testid="shape" data-id={id} style={{ filter }} />
      {defs}
    </>
  );
}

describe('Glass', () => {
  afterEach(() => jest.restoreAllMocks());
  it('keeps the center neutral and bends the four edges inward', () => {
    const data = new Uint8ClampedArray(40 * 20 * 4);
    drawDisplacement(data, 40, 20, 40, 20, 6, 6);
    const pixel = (x: number, y: number) =>
      Array.from(data.slice((y * 40 + x) * 4, (y * 40 + x + 1) * 4));
    expect(pixel(20, 10)).toEqual([128, 128, 128, 255]);
    expect(pixel(0, 10)[0]).toBeGreaterThan(180);
    expect(pixel(39, 10)[0]).toBeLessThan(76);
    expect(pixel(20, 0)[1]).toBeGreaterThan(180);
    expect(pixel(20, 19)[1]).toBeLessThan(76);
    expect(pixel(2, 1)[0]).toBeGreaterThan(128);
    expect(pixel(2, 1)[1]).toBeGreaterThan(128);
  });
  it('forwards a polymorphic ref and keyboard actions', async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const click = jest.fn();
    render(
      <Glass component="button" ref={ref} type="button" onClick={click}>
        Play
      </Glass>
    );
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Play' }));
    ref.current?.focus();
    await userEvent.keyboard('{Enter}');
    expect(click).toHaveBeenCalledTimes(1);
  });
  it('renders a frosted fallback and respects style overrides', () => {
    const encode = canvas();
    const { container } = render(
      <Glass
        mode="frosted"
        frost={7}
        tint="blue.5"
        classNames={{ tint: 'film', rim: 'edge' }}
        specular={false}
        data-testid="panel"
      />
    );
    const panel = screen.getByTestId('panel');
    expect(panel.dataset.glassMode).toBe('frosted');
    expect(panel.style.getPropertyValue('--glass-fallback-frost')).toBe('7px');
    expect(container.querySelector('.film')).not.toBeNull();
    expect(container.querySelector('.edge')).toBeNull();
    expect(encode).not.toHaveBeenCalled();
  });
  it('keeps the scene hidden and inert without filtering the foreground', () => {
    expect(Glass.Lens).toBe(GlassLens);
    render(
      <Glass.Lens
        offsetX={45}
        offsetY={20}
        zoom={1.5}
        classNames={{ backdrop: 'copy' }}
        backdrop={<span>Scene</span>}
      >
        <button type="button">Save</button>
      </Glass.Lens>
    );
    const scene = screen.getByText('Scene');
    expect(scene.closest('[inert][aria-hidden="true"]')).not.toBeNull();
    const copy = scene.closest<HTMLElement>('.copy');
    expect(copy?.style.getPropertyValue('--glass-x')).toBe('-45px');
    expect(copy?.style.getPropertyValue('--glass-y')).toBe('-20px');
    expect(copy?.style.getPropertyValue('--glass-zoom')).toBe('1.5');
    expect(screen.getByRole('button').closest('[inert]')).toBeNull();
  });
  it('shares one map but assigns a different RGB filter to each instance', () => {
    const encode = canvas(173, 62);
    const { container } = render(
      <>
        <Glass mode="refract" />
        <Glass.Lens backdrop="Sky" />
      </>
    );
    const ids = Array.from(container.querySelectorAll('filter'), (item) => item.id);
    expect(new Set(ids).size).toBe(2);
    expect(container.querySelectorAll('feDisplacementMap')).toHaveLength(6);
    expect(encode).toHaveBeenCalledTimes(1);
  });
  it('provides a single displacement pass and a usable CSS reference for custom shapes', () => {
    canvas(99, 99);
    const { container } = render(<Custom />);
    const shape = screen.getByTestId('shape');
    expect(shape.style.filter).toBe(`url(#${shape.dataset.id})`);
    expect(container.querySelector('filter')?.id).toBe(shape.dataset.id);
    expect(container.querySelectorAll('feDisplacementMap')).toHaveLength(1);
  });
  it('skips the texture for zero refraction and falls back when canvas is unavailable', () => {
    canvas(238, 84);
    const context = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { container, rerender } = render(<Glass mode="refract" refraction={0} />);
    expect(context).not.toHaveBeenCalled();
    rerender(<Glass mode="refract" />);
    expect(context).toHaveBeenCalled();
    expect(container.querySelector('[data-glass-mode="frosted"]')).not.toBeNull();
  });
  it('tracks the pointer and restores the resting highlight on leave', () => {
    render(<Glass data-testid="panel" />);
    const panel = screen.getByTestId('panel');
    fireEvent(panel, new MouseEvent('pointermove', { clientX: 80, clientY: 0 }));
    expect(panel.style.getPropertyValue('--glass-angle')).toBe('90deg');
    fireEvent(panel, new MouseEvent('pointerleave'));
    expect(panel.style.getPropertyValue('--glass-angle')).toBe('');
  });
});
