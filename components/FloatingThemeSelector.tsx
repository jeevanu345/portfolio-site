import { useEffect, useState, useRef } from 'react';
import {
  Palette,
  Sparkles,
  Waves,
  TreePine,
  Mountain,
  Flame,
  Wind,
  Sunset,
  Moon,
  Gem,
  Flower2,
  Coffee,
  Sun,
} from 'lucide-react';
import { useThemeManager } from '../hooks/useThemeManager';
import { flipTheme } from '../lib/flip-theme';
import { applyTheme } from '../lib/theme-utils';

const icons = [
  Sparkles,
  Waves,
  TreePine,
  Mountain,
  Flame,
  Wind,
  Sunset,
  Moon,
  Gem,
  Flower2,
  Coffee,
];
const swatches = [
  '#7ea8ff',
  '#38bdf8',
  '#92d67e',
  '#d0a281',
  '#ff7865',
  '#bcdfeb',
  '#ffae78',
  '#969dfa',
  '#3edda7',
  '#c99afb',
  '#ff895f',
];
export interface FloatingThemeSelectorProps {
  className?: string;
}
export default function FloatingThemeSelector({
  className = '',
}: FloatingThemeSelectorProps) {
  const { currentTheme, themeMetadata, setTheme, mode, toggleMode, isLoading } =
    useThemeManager();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const fan = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function close() {
      setOpen(false);
    }
    function outside(e: Event) {
      if (!fan.current?.contains(e.target as Node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close();
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', close);
    };
  }, [open]);
  const current = currentTheme?.displayName || 'Default';
  return (
    <>
      <div className={'palette-wheel ' + className} ref={fan}>
        <button
          ref={trigger}
          id="theme-selector-button"
          aria-label={'Color palette, ' + current}
          title={current}
          aria-expanded={open}
          disabled={isLoading}
          onClick={() => {
            setLabel('');
            setOpen(!open);
          }}
        >
          <Palette size={20} />
        </button>
        {open && (
          <div
            role="group"
            aria-label="Choose a theme"
            className="palette-options"
          >
            <strong>{label || current}</strong>
            {themeMetadata.map(({ name, displayName }, i) => {
              const angle = ((2 * i) / themeMetadata.length - 0.5) * Math.PI;
              const Icon = icons[i] || Palette;
              return (
                <button
                  key={name}
                  style={{
                    left: 126 + 89 * Math.cos(angle),
                    top: 126 + 89 * Math.sin(angle),
                    background: swatches[i],
                    animationDelay: i * 24 + 'ms',
                  }}
                  aria-pressed={name === currentTheme?.name}
                  aria-label={displayName}
                  onMouseEnter={() => setLabel(displayName)}
                  onMouseLeave={() => setLabel('')}
                  onFocus={() => setLabel(displayName)}
                  onClick={() => {
                    void setTheme(name);
                    setOpen(false);
                    trigger.current?.focus();
                  }}
                >
                  <Icon size={19} />
                </button>
              );
            })}
          </div>
        )}
      </div>
      <button
        type="button"
        aria-label={
          mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        }
        title={mode === 'dark' ? 'Light mode' : 'Dark mode'}
        disabled={!currentTheme}
        className="mode"
        onClick={event =>
          flipTheme(event.currentTarget, () => {
            if (currentTheme)
              applyTheme(currentTheme, mode === 'dark' ? 'light' : 'dark');
            toggleMode();
          })
        }
      >
        <Moon size={20} aria-hidden="true" />
        <Sun size={20} aria-hidden="true" />
      </button>
    </>
  );
}
