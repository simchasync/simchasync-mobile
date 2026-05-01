import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'GetStarted'>;

export function GetStartedScreen({ navigation }: Props) {
  const { palette } = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        safeArea: {
          flex: 1,
          backgroundColor: palette.safeAreaBg,
        },
        container: {
          flex: 1,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.xl,
          paddingBottom: spacing.xl,
          justifyContent: 'space-between',
        },
        backBtn: {
          alignSelf: 'flex-start',
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: palette.isDark ? '#2A344A' : colors.border,
          backgroundColor: palette.isDark
            ? 'rgba(20, 27, 40, 0.95)'
            : colors.surface,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.md,
        },
        backLabel: {
          color: palette.isDark ? '#E8ECF4' : colors.textPrimary,
          fontWeight: '600',
          fontSize: typography.body,
        },
        content: {
          gap: spacing.sm,
        },
        title: {
          color: palette.isDark ? '#F4F6FA' : '#1A1F2B',
          fontWeight: '800',
          fontSize: typography.title,
          lineHeight: 34,
        },
        subtitle: {
          color: palette.isDark ? '#9AA5BB' : '#5A6575',
          fontSize: typography.body,
          lineHeight: 24,
        },
        noteCard: {
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: palette.isDark ? '#2A344A' : colors.border,
          backgroundColor: palette.isDark
            ? 'rgba(20, 31, 52, 0.92)'
            : colors.surface,
          padding: spacing.lg,
          gap: spacing.xs,
        },
        noteTitle: {
          color: colors.primary,
          fontWeight: '700',
          marginBottom: spacing.xs,
          fontSize: typography.body,
        },
        noteText: {
          color: palette.isDark ? '#9AA8C2' : colors.textSecondary,
          fontSize: typography.body,
          lineHeight: 22,
        },
        ctaRow: {
          gap: 12,
          marginTop: spacing.md,
        },
        primaryAuth: {
          backgroundColor: colors.primary,
          borderRadius: radius.md,
          minHeight: 50,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: spacing.lg,
        },
        primaryAuthText: {
          color: '#0F1115',
          fontWeight: '800',
          fontSize: typography.button,
        },
        secondaryAuth: {
          borderRadius: radius.md,
          minHeight: 50,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: palette.isDark ? '#364159' : colors.border,
          backgroundColor: palette.isDark
            ? 'rgba(8, 13, 24, 0.95)'
            : colors.surface,
        },
        secondaryAuthText: {
          color: palette.isDark ? '#F5F7FB' : colors.textPrimary,
          fontWeight: '700',
          fontSize: typography.button,
        },
      }),
    [palette]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>

        <View style={styles.content}>
          <Text style={styles.title}>Get started with SimchaSync</Text>
          <Text style={styles.subtitle}>
            Create an account for your free trial, or sign in to sync with the same
            SimchaSync hub you use on the web.
          </Text>
          <View style={styles.ctaRow}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryAuth,
                pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
              ]}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.primaryAuthText}>Start free trial</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.secondaryAuth,
                pressed && { opacity: 0.92 },
              ]}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.secondaryAuthText}>Log in</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>On the roadmap</Text>
          <Text style={styles.noteText}>• Full dashboard in the app</Text>
          <Text style={styles.noteText}>• Bookings and live updates</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
