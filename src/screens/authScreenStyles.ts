import { Platform, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';
import type { AppPalette } from '../theme/appTheme';

const CARD_MAX = 420;

export function buildAuthScreenStyles(p: AppPalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: p.safeAreaBg,
    },
    gradient: {
      flex: 1,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingTop: 4,
      paddingBottom: 8,
    },
    backBtn: {
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: p.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
      backgroundColor: p.isDark ? 'rgba(20, 27, 40, 0.7)' : 'rgba(255,255,255,0.85)',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    backLabel: {
      color: p.isDark ? '#E8ECF4' : colors.textPrimary,
      fontWeight: '600',
      fontSize: typography.body,
    },
    themeBtn: {
      padding: spacing.sm,
      borderRadius: radius.md,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
      justifyContent: 'center',
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginBottom: spacing.lg,
    },
    brandName: {
      color: colors.primary,
      fontWeight: '800',
      fontSize: 22,
      letterSpacing: 0.3,
    },
    card: {
      alignSelf: 'center',
      width: '100%',
      maxWidth: CARD_MAX,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: p.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
      backgroundColor: p.isDark ? 'rgba(30, 41, 59, 0.55)' : 'rgba(255,255,255,0.88)',
      padding: spacing.lg,
    },
    title: {
      color: p.isDark ? '#F0F3F8' : '#1A1F2B',
      fontWeight: '800',
      fontSize: typography.title,
      textAlign: 'center',
      marginBottom: 4,
    },
    subtitle: {
      color: p.isDark ? 'rgba(240,243,248,0.5)' : 'rgba(26,31,43,0.55)',
      fontSize: typography.caption,
      textAlign: 'center',
      marginBottom: spacing.md,
    },
    label: {
      color: p.isDark ? 'rgba(240,243,248,0.7)' : 'rgba(26,31,43,0.7)',
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 6,
    },
    input: {
      borderWidth: 1,
      borderColor: p.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.1)',
      backgroundColor: p.isDark ? 'rgba(15, 23, 42, 0.5)' : 'rgba(255,255,255,0.95)',
      borderRadius: radius.md,
      paddingVertical: Platform.OS === 'ios' ? 14 : 12,
      paddingHorizontal: 14,
      fontSize: 16,
      color: p.isDark ? '#F0F3F8' : '#1A1F2B',
      marginBottom: spacing.md,
    },
    fieldWrap: {
      marginBottom: 0,
    },
    passwordRow: {
      position: 'relative',
    },
    eyeBtn: {
      position: 'absolute',
      right: 4,
      top: 8,
      padding: 8,
    },
    errorText: {
      color: '#E85D5D',
      fontSize: 14,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    primaryCta: {
      marginTop: spacing.sm,
      borderRadius: radius.md,
      minHeight: 52,
      paddingHorizontal: spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.primary,
      shadowColor: p.primaryCtaShadow,
      shadowOpacity: 0.45,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 5 },
      elevation: 6,
    },
    primaryCtaDisabled: {
      opacity: 0.7,
    },
    primaryCtaText: {
      color: '#0F1115',
      fontWeight: '800',
      fontSize: typography.button,
    },
    linksBlock: {
      marginTop: spacing.lg,
      alignItems: 'center',
      gap: 8,
    },
    linkMuted: {
      color: p.isDark ? 'rgba(240,243,248,0.5)' : 'rgba(26,31,43,0.5)',
      fontSize: 14,
      textAlign: 'center',
    },
    link: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
  });
}

export const authKeyboardOffset = Platform.OS === 'ios' ? 0 : 0;
