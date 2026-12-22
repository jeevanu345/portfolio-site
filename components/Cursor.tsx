import { useEffect } from 'react';
import { useThemeManager } from '../hooks/useThemeManager';

function pointer(
  color: string,
  contrast: string,
  state: 'idle' | 'active' | 'dot'
) {
  // The browser keeps the click point in sync even as a control moves.
  const ring =
    state === 'dot'
      ? ''
      : `<circle cx="14" cy="14" r="13.5" fill="none" stroke="${color}" opacity="${state === 'active' ? 1 : 0.68}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28">
    ${ring}
    <circle cx="14" cy="14" r="2.5" fill="${color}" stroke="${contrast}" stroke-width="1" paint-order="stroke"/>
  </svg>`;
  return `url(data:image/svg+xml,${encodeURIComponent(svg)}) 14 14, auto`;
}

const controls = 'a, button, [role="button"], [role="option"], [data-cursor]';

function enableSnap() {
  const enabled = matchMedia(
    '(hover: hover) and (pointer: fine) and (forced-colors: none) and (prefers-reduced-motion: no-preference)'
  );
  let current: HTMLElement | null = null;

  function clear() {
    if (!current) return;
    current.removeAttribute('data-snap');
    current.style.removeProperty('--snap-x');
    current.style.removeProperty('--snap-y');
    current = null;
  }

  function enter(event: PointerEvent) {
    if (
      !enabled.matches ||
      event.pointerType !== 'mouse' ||
      !(event.target instanceof Element)
    )
      return;
    const target = event.target.closest<HTMLElement>(controls);
    if (target === current) return;
    clear();
    if (!target || target.matches(':disabled, [aria-disabled="true"]')) return;

    const box = target.getBoundingClientRect();
    if (
      box.width > 260 ||
      box.height > 72 ||
      target.getClientRects().length !== 1
    )
      return;

    // The border belongs to the control, so scrolling and transforms move it too.
    const style = getComputedStyle(target);
    current = target;
    target.style.setProperty(
      '--snap-x',
      event.clientX - box.left - target.clientLeft + 'px'
    );
    target.style.setProperty(
      '--snap-y',
      event.clientY - box.top - target.clientTop + 'px'
    );
    target.dataset.snap = style.overflow === 'visible' ? 'outer' : 'inner';
  }

  function leave(event: PointerEvent) {
    if (
      current &&
      !(
        event.relatedTarget instanceof Node &&
        current.contains(event.relatedTarget)
      )
    )
      clear();
  }

  document.addEventListener('pointerover', enter, true);
  document.addEventListener('pointerout', leave, true);
  document.addEventListener('pointercancel', clear);
  window.addEventListener('blur', clear);
  enabled.addEventListener('change', clear);
  return () => {
    clear();
    document.removeEventListener('pointerover', enter, true);
    document.removeEventListener('pointerout', leave, true);
    document.removeEventListener('pointercancel', clear);
    window.removeEventListener('blur', clear);
    enabled.removeEventListener('change', clear);
  };
}

export default function Cursor() {
  useEffect(enableSnap, []);
  const { currentTheme, mode } = useThemeManager();
  const { primary, background } = currentTheme?.colors[mode] ?? {
    primary: '#ff895f',
    background: '#17171e',
  };
  return (
    <style>{`:root {
      --ring-pointer: ${pointer(primary, background, 'idle')};
      --active-pointer: ${pointer(primary, background, 'active')};
      --dot-pointer: ${pointer(primary, background, 'dot')};
    }`}</style>
  );
}
