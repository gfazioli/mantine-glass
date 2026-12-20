import { useSyncExternalStore } from 'react';

// CSS.supports alone also succeeds in engines that parse an SVG backdrop filter and ignore it;
// only Blink draws it. The vendor rules out WebKit, which every iOS browser runs, whatever its name.
let backdropSupport: boolean | undefined;
const detect = () =>
  (backdropSupport ??=
    'chrome' in window &&
    navigator.vendor === 'Google Inc.' &&
    !!window.CSS?.supports?.('backdrop-filter', 'url(#glass)'));
const subscribe = () => () => {};

/**
 * Whether this engine refracts through an SVG filter in `backdrop-filter` (Chromium). Detected once
 * per page; false on the server and while hydrating, so both render the same markup.
 */
export function useBackdropSupport(check = true) {
  return useSyncExternalStore(
    subscribe,
    () => check && detect(),
    () => false
  );
}
