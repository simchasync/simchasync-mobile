import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { colors } from './colors';

export type ThemeMode = 'light' | 'dark';

export type AppPalette = {
  isDark: boolean;
  statusBarStyle: 'light' | 'dark';
  safeAreaBg: string;
  gradient: [string, string, string];
  topBarBg: string;
  topBarBorder: string;
  hamburgerIcon: string;
  badgeBorder: string;
  badgeBg: string;
  badgeSpark: string;
  badgeText: string;
  headlineMain: string;
  headlineAccent: string;
  description: string;
  primaryCtaShadow: string;
  secondaryCtaBorder: string;
  secondaryCtaBg: string;
  secondaryCtaText: string;
  featuresHeading: string;
  featuresSubtitle: string;
  featureCardBorder: string;
  featureCardBg: string;
  featureCardShadow: string;
  featureIconBorder: string;
  featureIconBg: string;
  featureCardTitle: string;
  featureCardDesc: string;
  pricingHeading: string;
  pricingSubtitle: string;
  swipeHintText: string;
  priceCardBorder: string;
  priceCardBg: string;
  priceCardPopularBorder: string;
  priceCardPopularShadow: string;
  planTitle: string;
  planDesc: string;
  planPeriod: string;
  planFeatureText: string;
  planFeatureTextMuted: string;
  planFeatureCheckMuted: string;
  comingSoonDivider: string;
  planSecondaryBtnBorder: string;
  planSecondaryBtnBg: string;
  menuOverlayDim: string;
  menuPanelBg: string;
  menuPanelBorder: string;
  menuTitle: string;
  menuItemText: string;
  menuItemBorder: string;
  menuThemeIcon: string;
};

const dark: AppPalette = {
  isDark: true,
  statusBarStyle: 'light',
  safeAreaBg: '#0B1220',
  gradient: ['#101726', '#0D1422', '#0B1220'],
  topBarBg: 'rgba(11, 18, 32, 0.92)',
  topBarBorder: 'rgba(255, 255, 255, 0.08)',
  hamburgerIcon: '#B8C0D4',
  badgeBorder: '#856619',
  badgeBg: 'rgba(255, 193, 58, 0.08)',
  badgeSpark: '#3CE8A8',
  badgeText: colors.primary,
  headlineMain: '#F4F6FA',
  headlineAccent: colors.primary,
  description: '#A8B1C4',
  primaryCtaShadow: '#F2B01E',
  secondaryCtaBorder: '#364159',
  secondaryCtaBg: 'rgba(8, 13, 24, 0.95)',
  secondaryCtaText: '#F5F7FB',
  featuresHeading: '#F4F6FA',
  featuresSubtitle: '#9AA5BB',
  featureCardBorder: '#22324E',
  featureCardBg: 'rgba(20, 31, 52, 0.92)',
  featureCardShadow: '#000',
  featureIconBorder: '#6D5312',
  featureIconBg: 'rgba(242, 176, 30, 0.1)',
  featureCardTitle: '#F3F6FA',
  featureCardDesc: '#9AA8C2',
  pricingHeading: '#F4F6FA',
  pricingSubtitle: '#9AA5BB',
  swipeHintText: colors.primary,
  priceCardBorder: '#1E2A42',
  priceCardBg: 'rgba(18, 29, 48, 0.9)',
  priceCardPopularBorder: '#6D5312',
  priceCardPopularShadow: '#F2B01E',
  planTitle: '#F4F6FA',
  planDesc: '#A1ACC2',
  planPeriod: '#9AA5BB',
  planFeatureText: '#E0E5EF',
  planFeatureTextMuted: '#76819A',
  planFeatureCheckMuted: '#6E7890',
  comingSoonDivider: '#2A3A55',
  planSecondaryBtnBorder: '#3B465D',
  planSecondaryBtnBg: '#0C1322',
  menuOverlayDim: 'rgba(5, 9, 18, 0.55)',
  menuPanelBg: '#1E293B',
  menuPanelBorder: 'rgba(255, 255, 255, 0.08)',
  menuTitle: '#E8ECF4',
  menuItemText: '#C9D0DE',
  menuItemBorder: 'rgba(255, 255, 255, 0.1)',
  menuThemeIcon: '#9AA5BB',
};

const light: AppPalette = {
  isDark: false,
  statusBarStyle: 'dark',
  safeAreaBg: '#EFEAE1',
  gradient: ['#FAF7F0', '#F2EDE2', '#E8E1D4'],
  topBarBg: 'rgba(255, 255, 255, 0.95)',
  topBarBorder: 'rgba(0, 0, 0, 0.08)',
  hamburgerIcon: '#3A4150',
  badgeBorder: '#B8941A',
  badgeBg: 'rgba(242, 176, 30, 0.18)',
  badgeSpark: '#0B8F5A',
  badgeText: colors.primary,
  headlineMain: '#1A1F2B',
  headlineAccent: colors.primary,
  description: '#4A5565',
  primaryCtaShadow: '#C9A22E',
  secondaryCtaBorder: '#BEC4D0',
  secondaryCtaBg: '#FFFFFF',
  secondaryCtaText: '#1A1F2B',
  featuresHeading: '#1A1F2B',
  featuresSubtitle: '#5A6575',
  featureCardBorder: '#D4CCC0',
  featureCardBg: '#FFFFFF',
  featureCardShadow: 'rgba(0, 0, 0, 0.1)',
  featureIconBorder: '#C4A24A',
  featureIconBg: 'rgba(242, 176, 30, 0.16)',
  featureCardTitle: '#1A1F2B',
  featureCardDesc: '#5A6575',
  pricingHeading: '#1A1F2B',
  pricingSubtitle: '#5A6575',
  swipeHintText: colors.primary,
  priceCardBorder: '#CFC5B4',
  priceCardBg: '#FFFFFF',
  priceCardPopularBorder: '#A67C0A',
  priceCardPopularShadow: '#C9A22E',
  planTitle: '#1A1F2B',
  planDesc: '#5A6575',
  planPeriod: '#5A6575',
  planFeatureText: '#2A3140',
  planFeatureTextMuted: '#6E7788',
  planFeatureCheckMuted: '#7A8598',
  comingSoonDivider: '#D0C9BC',
  planSecondaryBtnBorder: '#3A414E',
  planSecondaryBtnBg: '#F7F4EE',
  menuOverlayDim: 'rgba(30, 28, 24, 0.45)',
  menuPanelBg: '#FFFCF6',
  menuPanelBorder: 'rgba(0, 0, 0, 0.1)',
  menuTitle: '#1A1F2B',
  menuItemText: '#2A3140',
  menuItemBorder: 'rgba(0, 0, 0, 0.1)',
  menuThemeIcon: '#5A6575',
};

type Ctx = {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggleMode: () => void;
  palette: AppPalette;
};

const AppThemeContext = createContext<Ctx | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('dark');
  const toggleMode = useCallback(
    () => setMode((m) => (m === 'dark' ? 'light' : 'dark')),
    []
  );
  const palette = useMemo(
    () => (mode === 'dark' ? dark : light),
    [mode]
  );
  const value = useMemo(
    () => ({ mode, setMode, toggleMode, palette }),
    [mode, toggleMode, palette]
  );
  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(AppThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used within AppThemeProvider');
  }
  return ctx;
}
