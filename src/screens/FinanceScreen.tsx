import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { radius, spacing, typography } from '../theme';

export function FinanceScreen() {
  const { palette } = useAppTheme();

  const cards = useMemo(
    () => [
      { label: 'Revenue', value: '$24,500', tone: '#10B981' },
      { label: 'Expenses', value: '$8,700', tone: '#EF4444' },
      { label: 'Net Profit', value: '$15,800', tone: '#22C55E' },
      { label: 'Pending Payouts', value: '$2,100', tone: '#F59E0B' },
    ],
    []
  );

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <Text style={{ color: palette.headlineMain, fontSize: typography.title + 2, fontWeight: '800' }}>
            Finance
          </Text>
          <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>
            Financial summary and payout tracking.
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {cards.map((c) => (
              <View
                key={c.label}
                style={{
                  width: '48.5%',
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: palette.featureCardBorder,
                  backgroundColor: palette.featureCardBg,
                  padding: spacing.md,
                }}
              >
                <Text style={{ color: palette.featuresSubtitle, fontSize: 11, fontWeight: '700' }}>{c.label}</Text>
                <Text style={{ color: c.tone, fontSize: 22, fontWeight: '800', marginTop: 4 }}>{c.value}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
