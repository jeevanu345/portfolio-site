'use client';

import { ThemeManagerContext, useThemeState } from '../hooks/useThemeManager';
import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ThemeProviderProps } from 'next-themes';

function ManagedThemes({ children }: { children: React.ReactNode }) {
  const manager = useThemeState();
  return (
    <ThemeManagerContext.Provider value={manager}>
      {children}
    </ThemeManagerContext.Provider>
  );
}

export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps & { children: React.ReactNode }) {
  return (
    <NextThemesProvider {...props}>
      <ManagedThemes>{children}</ManagedThemes>
    </NextThemesProvider>
  );
}
