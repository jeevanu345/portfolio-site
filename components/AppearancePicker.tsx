import { Palette } from 'lucide-react';
import { useThemeManager } from '../hooks/useThemeManager';

export default function AppearancePicker() {
  const { currentTheme, themeMetadata, setTheme, isLoading } =
    useThemeManager();
  return (
    <label className="palettes" title="Color palette">
      <Palette size={20} aria-hidden />
      <select
        aria-label="Color palette"
        value={currentTheme?.name || 'default'}
        disabled={isLoading}
        onChange={event => void setTheme(event.target.value)}
      >
        {themeMetadata.map(({ name, displayName }) => (
          <option key={name} value={name}>
            {displayName}
          </option>
        ))}
      </select>
    </label>
  );
}
