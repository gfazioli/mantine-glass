import { useGlassFilter } from '@gfazioli/mantine-glass';
import { useMounted } from '@mantine/hooks';
import { MdxInfo } from '../MdxInfo/MdxInfo';

// Where the engine cannot refract the page, the configurator's glass is frosted and two of its
// controls change nothing: say so there. After mount only, so Chromium never flashes it.
export function FrostedNotice() {
  const mounted = useMounted();
  const { backdropSupported } = useGlassFilter({ enabled: false });
  if (!mounted || backdropSupported) {
    return null;
  }
  return (
    <MdxInfo>
      <p>
        This browser shows the frosted glass, so <code>refraction</code> and <code>dispersion</code>{' '}
        change nothing here: they bend the live page in Chromium-based browsers. The other controls
        apply everywhere. See Browser support below.
      </p>
    </MdxInfo>
  );
}
