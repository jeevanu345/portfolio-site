import { useThemeManager } from '../hooks/useThemeManager';

export default function AppearancePicker() {
  const { currentTheme, themeMetadata, setTheme, isLoading } =
    useThemeManager();
  return (
    <label className="portfolio-appearance">
      Palette
      <select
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
