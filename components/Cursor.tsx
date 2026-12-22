import { useThemeManager } from '../hooks/useThemeManager';

function ring(color: string, contrast: string, active: boolean) {
  // The center of both circles is also the browser's click hotspot.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28">
    <circle cx="14" cy="14" r="13.5" fill="none" stroke="${color}" opacity="${active ? 1 : 0.68}"/>
    <circle cx="14" cy="14" r="2.5" fill="${color}" stroke="${contrast}" stroke-width="1" paint-order="stroke"/>
  </svg>`;
  return `url(data:image/svg+xml,${encodeURIComponent(svg)}) 14 14, auto`;
}

export default function Cursor() {
  const { currentTheme, mode } = useThemeManager();
  const { primary, background } = currentTheme?.colors[mode] ?? {
    primary: '#ff895f',
    background: '#17171e',
  };
  return (
    <style>{`:root {
      --ring-pointer: ${ring(primary, background, false)};
      --active-pointer: ${ring(primary, background, true)};
    }`}</style>
  );
}
