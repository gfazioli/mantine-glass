import { render, screen, userEvent } from '@mantine-tests/core';
import { DEFAULT_THEME } from '@mantine/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { drawDisplacement, RIM_SHIFT } from './displacement';
import { Glass, GlassLens, useGlassFilter } from './index';

function canvas(width = 150, height = 60) {
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width);
  jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height);
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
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

function Custom(props: Parameters<typeof useGlassFilter>[0]) {
  const { ref, defs, id, filter } = useGlassFilter(props);
  return (
    <>
      <div ref={ref} data-testid="shape" data-id={id} style={{ filter }} />
      {defs}
    </>
  );
}

const scales = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('feDisplacementMap')).map((node) =>
    Number(node.getAttribute('scale'))
  );
const surface = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-Glass-surface')!;
const angle = (container: HTMLElement) =>
  surface(container).style.getPropertyValue('--glass-angle');
const frames = () => act(() => jest.advanceTimersByTime(50));
// jsdom has no PointerEvent: a MouseEvent of the pointer type, with its pointerType.
function pointer(type: string, init: MouseEventInit & { pointerType?: string } = {}) {
  const event = new MouseEvent(type, { bubbles: true, ...init });
  Object.defineProperty(event, 'pointerType', { value: init.pointerType ?? 'mouse' });
  act(() => {
    window.dispatchEvent(event);
  });
}

describe('Glass', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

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
  });

  it('bends blue most, then green, then red', () => {
    canvas();
    const { container } = render(<Custom dispersion={0.5} bezel={20} />);
    const [red, green, blue] = scales(container);
    expect(blue).toBeCloseTo((0.6 * 2.2 * 20) / RIM_SHIFT);
    expect(green).toBeCloseTo(blue * 0.8);
    expect(red).toBeCloseTo(blue * 0.6);
  });

  it('caps the bezel at a third of the short side and the shift at half of it', () => {
    canvas(120, 44);
    const capped = render(<Custom dispersion={0} bezel={22} />);
    expect(scales(capped.container)[0]).toBeCloseTo((0.6 * 2.2 * (44 / 3)) / RIM_SHIFT);
    capped.unmount();
    const clamped = render(<Custom dispersion={0} bezel={22} refraction={1} />);
    expect(scales(clamped.container)[0]).toBeCloseTo((44 / 2 - 1) / RIM_SHIFT);
  });

  it('reads the bezel from the element when the hook is given none', () => {
    canvas(150, 90);
    jest.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--glass-bezel' ? '10px' : ''),
      borderTopLeftRadius: '12px',
    } as unknown as CSSStyleDeclaration);
    const { container } = render(<Custom dispersion={0} />);
    expect(scales(container)[0]).toBeCloseTo((0.6 * 2.2 * 10) / RIM_SHIFT);
  });

  it('checks the map again after a render that changes the bezel through CSS', () => {
    jest.useFakeTimers();
    canvas(150, 90);
    let bezel = '10px';
    jest.spyOn(window, 'getComputedStyle').mockImplementation(
      () =>
        ({
          getPropertyValue: (name: string) => (name === '--glass-bezel' ? bezel : ''),
          borderTopLeftRadius: '12px',
        }) as unknown as CSSStyleDeclaration
    );
    function Harness() {
      const [, force] = React.useState(0);
      return (
        <>
          <Custom dispersion={0} />
          <button type="button" onClick={() => force((n) => n + 1)}>
            render
          </button>
        </>
      );
    }
    const { container } = render(<Harness />);
    frames();
    expect(scales(container)[0]).toBeCloseTo((0.6 * 2.2 * 10) / RIM_SHIFT);
    // A class swap: the CSS changes, the box does not.
    bezel = '20px';
    fireEvent.click(screen.getByText('render'));
    frames();
    expect(scales(container)[0]).toBeCloseTo((0.6 * 2.2 * 20) / RIM_SHIFT);
  });

  it('keeps the refract tier for a flat pane: refraction 0, or a zero bezel', () => {
    canvas();
    const flat = render(<Glass mode="refract" refraction={0} />);
    expect(flat.container.querySelector('.mantine-Glass-root')).toHaveAttribute(
      'data-glass-mode',
      'refract'
    );
    expect(flat.container.querySelector('filter')).toBeNull();
    flat.unmount();
    // jsdom does not inherit custom properties: hand the surface the root's --glass-bezel.
    jest.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--glass-bezel' ? '0px' : ''),
      borderTopLeftRadius: '12px',
    } as unknown as CSSStyleDeclaration);
    const zero = render(<Glass mode="refract" bezel={0} />);
    expect(zero.container.querySelector('.mantine-Glass-root')).toHaveAttribute(
      'data-glass-mode',
      'refract'
    );
    expect(zero.container.querySelector('filter')).toBeNull();
  });

  it('reads a zero bezel from CSS as zero, not as missing', () => {
    canvas(150, 90);
    jest.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--glass-bezel' ? '0px' : ''),
      borderTopLeftRadius: '12px',
    } as unknown as CSSStyleDeclaration);
    function Flat() {
      const { ref, filter, flat } = useGlassFilter<HTMLDivElement>({ dispersion: 0 });
      return (
        <div ref={ref} data-testid="flat" data-flat={String(flat)} data-filter={filter ?? ''} />
      );
    }
    render(<Flat />);
    expect(screen.getByTestId('flat')).toHaveAttribute('data-flat', 'true');
    expect(screen.getByTestId('flat')).toHaveAttribute('data-filter', '');
  });

  it('forwards a polymorphic ref and keeps the content outside the optical layers', async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const onClick = jest.fn();
    render(
      <Glass component="button" ref={ref} onClick={onClick} mode="frosted">
        Play
      </Glass>
    );
    const button = screen.getByRole('button', { name: 'Play' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('data-glass-mode', 'frosted');
    expect(button.querySelector('.mantine-Glass-surface')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('refracts with an SVG filter in refract mode and has no backdrop copy', () => {
    canvas();
    const { container } = render(<Glass mode="refract" />);
    const root = container.querySelector('.mantine-Glass-root')!;
    expect(root).toHaveAttribute('data-glass-mode', 'refract');
    expect(container.querySelector('.mantine-Glass-backdrop')).toBeNull();
    // Safari draws nothing for a CSS filter whose region is in user space.
    const filter = container.querySelector('filter')!;
    expect(filter).toHaveAttribute('filterUnits', 'objectBoundingBox');
    expect(filter).toHaveAttribute('width', '1');
    expect(filter).toHaveAttribute('primitiveUnits', 'userSpaceOnUse');
    expect(filter.querySelector('feImage')).not.toHaveAttribute('width');
  });

  it('writes dimensions as px variables, and responsive ones as media queries', () => {
    const plain = render(<Glass mode="frosted" bezel={18} frost={4} />);
    const root = plain.container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(root.style.getPropertyValue('--glass-bezel')).toBe('18px');
    expect(root.style.getPropertyValue('--glass-frost')).toBe('4px');
    expect(root.querySelector('style')).toBeNull();
    plain.unmount();

    const responsive = render(<Glass mode="frosted" bezel={{ base: 12, md: 30 }} />);
    const node = responsive.container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(node.style.getPropertyValue('--glass-bezel')).toBe('');
    const css = node.querySelector('style')!.textContent!;
    expect(css).toContain('--glass-bezel:12px');
    expect(css).toMatch(/@media\s*\(min-width:\s*[^)]+\)\s*\{[^}]*--glass-bezel:30px/);
  });

  it('exposes its vars resolver on Glass and Glass.Lens', () => {
    for (const resolve of [Glass.varsResolver, Glass.Lens.varsResolver]) {
      const { root } = resolve(DEFAULT_THEME, { bezel: 10, specular: 40 } as never, undefined);
      expect(root).toMatchObject({ '--glass-bezel': '10px', '--glass-angle': '40deg' });
    }
  });

  it('hands refraction and dispersion to the frosted tier, clamped to 0..1', () => {
    const { container } = render(<Glass mode="frosted" refraction={1.4} dispersion={0.3} />);
    const root = container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(root.style.getPropertyValue('--glass-refraction')).toBe('1');
    expect(root.style.getPropertyValue('--glass-dispersion')).toBe('0.3');
    const { root: vars } = Glass.varsResolver(
      DEFAULT_THEME,
      { refraction: Number.NaN } as never,
      undefined
    );
    expect(vars).toMatchObject({ '--glass-refraction': '0' });
  });

  it('marks tint, autoContrast and the kind of light on the root', () => {
    const { container, rerender } = render(<Glass mode="frosted" autoContrast specular={40} />);
    const root = () => container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(root()).toHaveAttribute('data-auto-contrast');
    expect(root()).toHaveAttribute('data-specular', 'fixed');
    expect(root().style.getPropertyValue('--glass-angle')).toBe('40deg');
    rerender(<Glass mode="frosted" autoContrast tint="blue" specular={false} />);
    expect(root()).toHaveAttribute('data-tinted');
    expect(root()).not.toHaveAttribute('data-auto-contrast');
    expect(root()).not.toHaveAttribute('data-specular');
    expect(container.querySelector('.mantine-Glass-rim')).toBeNull();
  });

  it('turns the light toward the pointer anywhere, and back to rest when it leaves', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    const { container } = render(<Glass mode="frosted" />);
    frames();
    pointer('pointermove', { clientX: 150, clientY: 50 });
    frames();
    // From rest (320) the shortest way to the right (90) goes clockwise through 360: 450.
    expect(angle(container)).toBe('450deg');
    expect(surface(container)).not.toHaveAttribute('data-specular-rest');
    pointer('pointerout');
    frames();
    expect(angle(container)).toBe('320deg');
    expect(surface(container)).toHaveAttribute('data-specular-rest');
  });

  it('ignores touch, and shares one listener between instances', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    const add = jest.spyOn(window, 'addEventListener');
    const { container } = render(
      <>
        <Glass mode="frosted" />
        <Glass mode="frosted" />
      </>
    );
    frames();
    expect(add.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1);
    pointer('pointermove', { clientX: 150, clientY: 50, pointerType: 'touch' });
    frames();
    expect(surface(container)).toHaveAttribute('data-specular-rest');
  });

  it('runs nothing between events for a position light', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    const raf = jest.spyOn(window, 'requestAnimationFrame');
    const { container } = render(<Glass mode="frosted" specular="position" />);
    frames();
    expect(angle(container)).not.toBe('');
    const calls = raf.mock.calls.length;
    act(() => jest.advanceTimersByTime(500));
    expect(raf.mock.calls.length).toBe(calls);
  });

  it('attaches no light under reduced motion', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
        }) as unknown as MediaQueryList
    );
    const { container } = render(<Glass mode="frosted" />);
    frames();
    // Over the glass itself, so a listener on the element would see it too.
    const root = container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    const event = new MouseEvent('pointermove', { bubbles: true, clientX: 150, clientY: 50 });
    Object.defineProperty(event, 'pointerType', { value: 'mouse' });
    act(() => {
      root.dispatchEvent(event);
    });
    frames();
    expect(angle(container)).toBe('');
    expect(root.style.getPropertyValue('--glass-angle')).toBe('');
  });

  it('shows a scaled, offset copy through the same filter in Glass.Lens', () => {
    canvas();
    const { container } = render(
      <GlassLens backdrop={<img alt="" src="scene.jpg" />} offsetX={40} offsetY={12} zoom={2} />
    );
    const root = container.querySelector('.mantine-GlassLens-root')!;
    expect(root).toHaveAttribute('data-glass-mode', 'lens');
    const backdrop = container.querySelector<HTMLElement>('.mantine-GlassLens-backdrop')!;
    expect(backdrop.style.getPropertyValue('--glass-zoom')).toBe('2');
    expect((backdrop.firstChild as HTMLElement).style.transform).toBe('translate(-40px, -12px)');
    expect(container.querySelector('filter')).not.toBeNull();
    expect(Glass.Lens).toBe(GlassLens);
  });

  it('skips the map for zero refraction and when canvas is unavailable', () => {
    canvas();
    const flat = render(<Custom refraction={0} />);
    expect(flat.container.querySelector('filter')).toBeNull();
    flat.unmount();
    // A size no other test used: the map cache would answer without a canvas.
    canvas(151, 61);
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const none = render(<Custom />);
    expect(none.container.querySelector('filter')).toBeNull();
    expect(screen.getByTestId('shape').style.filter).toBe('');
  });
});
