import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

export interface Colors {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  softBorder: string;
  rule: string;
  accent: string;
  accentText: string;
  accentTint: string;
  tape: string;
  sticky: string;
  stickyText: string;
  noteGreen: string;
  noteGreenText: string;
  shadow: string;
  danger: string;
  dangerText: string;
  focus: string;
}

const light: Colors = {
  background: '#ffffff',
  surface: '#ffffff',
  surfaceMuted: '#f7f7f5',
  text: '#0f1838',
  textMuted: '#4b5672',
  border: '#0f1838',
  softBorder: '#cbcbc7',
  rule: '#ececea',
  accent: '#0b5ce6',
  accentText: '#ffffff',
  accentTint: '#f3f3f1',
  tape: 'rgba(255, 214, 102, 0.62)',
  sticky: '#ffe08a',
  stickyText: '#0f1838',
  noteGreen: '#bfe8cc',
  noteGreenText: '#1d5233',
  shadow: 'rgba(15, 24, 56, 0.10)',
  danger: '#b42318',
  dangerText: '#ffffff',
  focus: '#0b5ce6',
};

const dark: Colors = {
  background: '#141413',
  surface: '#1d1d1c',
  surfaceMuted: '#2a2a28',
  text: '#edf1fb',
  textMuted: '#a7b4d0',
  border: '#3a3a37',
  softBorder: '#454542',
  rule: '#222221',
  accent: '#82b0ff',
  accentText: '#071b55',
  accentTint: '#2a2a28',
  tape: 'rgba(214, 170, 60, 0.34)',
  sticky: '#4a3b10',
  stickyText: '#edf1fb',
  noteGreen: '#1e4a31',
  noteGreenText: '#8bd9a8',
  shadow: 'rgba(200, 200, 195, 0.14)',
  danger: '#f2917f',
  dangerText: '#23120f',
  focus: '#82b0ff',
};

/** 4pt spacing scale, shared with the web design tokens. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 12,
  full: 999,
} as const;

const STORAGE_KEY = 'catchup-theme';

interface ThemeContextValue {
  colors: Colors;
  scheme: ColorScheme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPreferenceState(stored);
        }
      })
      .catch(() => {
        // Preference is cosmetic: fall back to the system scheme.
      });
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const scheme: ColorScheme = preference === 'system' ? systemScheme : preference;

  const value = useMemo<ThemeContextValue>(
    () => ({ colors: scheme === 'dark' ? dark : light, scheme, preference, setPreference }),
    [scheme, preference, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return context;
}
