import { render } from '@mantine-tests/core';
import React from 'react';
import { Glass } from './index';

// Detection runs once per page: this file is a Chromium from its first render.
beforeAll(() => {
  Object.defineProperty(window, 'chrome', { value: {}, configurable: true });
  Object.defineProperty(navigator, 'vendor', { value: 'Google Inc.', configurable: true });
  Object.defineProperty(window, 'CSS', { value: { supports: () => true }, configurable: true });
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(150);
  jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(60);
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: jest.fn(),
  } as unknown as CanvasRenderingContext2D);
  jest
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue('data:image/png;base64,AA==');
});

describe('Glass in Chromium', () => {
  it('bends the live page and makes no copy of a scene', () => {
    const scene = document.createElement('div');
    scene.textContent = 'Behind';
    document.body.appendChild(scene);
    const { container, rerender } = render(<Glass scene={scene} bezel={10} />);
    const root = container.querySelector('.mantine-Glass-root')!;
    expect(root).toHaveAttribute('data-glass-mode', 'refract');
    expect(container.querySelector('.mantine-Glass-backdrop')).toBeNull();
    expect(document.querySelector('[data-glass-copy]')).toBeNull();
    // One id for the life of the element, whatever the map: the backdrop filter keeps its url.
    const id = container.querySelector('filter')!.id;
    // In a fragment, as render() wraps the first: without it the rerender would remount.
    rerender(
      <>
        <Glass scene={scene} bezel={20} dispersion={0.9} />
      </>
    );
    expect(container.querySelector('feImage')).not.toBeNull();
    expect(container.querySelector('filter')!.id).toBe(id);
    scene.remove();
  });
});
