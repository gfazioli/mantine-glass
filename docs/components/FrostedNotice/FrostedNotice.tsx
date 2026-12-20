import { useGlassFilter } from '@gfazioli/mantine-glass';
import { useMounted } from '@mantine/hooks';
import { MdxInfo } from '../MdxInfo/MdxInfo';

// Where the engine cannot refract the page, the configurator's glass is frosted and two of its
// controls draw the edge instead of bending the page: say so there. After mount only, so
// Chromium never flashes it.
export function FrostedNotice() {
  const mounted = useMounted();
  const { backdropSupported } = useGlassFilter({ enabled: false });
  if (!mounted || backdropSupported) {
    return null;
  }
  return (
    <MdxInfo>
      <p>
        This browser shows the frosted glass: <code>refraction</code> and <code>dispersion</code>{' '}
        draw the depth and the colour fringe of its edge. Bending the page behind it takes a
        Chromium-based browser; see Browser support below.
      </p>
    </MdxInfo>
  );
}
