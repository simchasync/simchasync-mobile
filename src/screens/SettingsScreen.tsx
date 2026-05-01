import { useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { radius, spacing, typography } from '../theme';

export function SettingsScreen() {
  const { palette } = useAppTheme();
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoInvoices, setAutoInvoices] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <Text style={{ color: palette.headlineMain, fontSize: typography.title + 2, fontWeight: '800' }}>
            Settings
          </Text>
          <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>
            Workspace preferences and defaults.
          </Text>

          {[
            ['Push Notifications', notifications, setNotifications],
            ['Email Alerts', emailAlerts, setEmailAlerts],
            ['Auto-generate Invoices', autoInvoices, setAutoInvoices],
          ].map(([label, value, setter]) => (
            <View
              key={label as string}
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.featureCardBorder,
                backgroundColor: palette.featureCardBg,
                padding: spacing.md,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: palette.headlineMain, fontWeight: '700' }}>{label as string}</Text>
              <Switch value={value as boolean} onValueChange={setter as (value: boolean) => void} />
            </View>
          ))}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
