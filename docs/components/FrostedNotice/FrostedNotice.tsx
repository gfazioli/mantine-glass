import { useGlassFilter } from '@gfazioli/mantine-glass';
import { useMounted } from '@mantine/hooks';
import { MdxInfo } from '../MdxInfo/MdxInfo';

// Where the engine cannot refract the page, the configurator's glass bends a copy of its backdrop
// and frosts with mode="frosted": say so there. After mount only, so Chromium never flashes it.
export function FrostedNotice() {
  const mounted = useMounted();
  const { backdropSupported } = useGlassFilter({ enabled: false });
  if (!mounted || backdropSupported) {
    return null;
  }
  return (
    <MdxInfo>
      <p>
        This browser cannot bend the live page, so the glass below bends a copy of its backdrop,
        handed to it as <code>scene</code>. Without a scene, or with <code>mode="frosted"</code>, it
        shows the frosted glass, where <code>refraction</code> and <code>dispersion</code> draw the
        depth and the colour fringe of its edge; see Browser support below.
      </p>
    </MdxInfo>
  );
}
