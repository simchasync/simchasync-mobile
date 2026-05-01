import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';

export function BookingPageScreen() {
  const { palette } = useAppTheme();
  const [slug, setSlug] = useState('simchasync');
  const [enabled, setEnabled] = useState(true);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <Text style={{ color: palette.headlineMain, fontSize: typography.title + 2, fontWeight: '800' }}>
            Booking Page
          </Text>
          <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>
            Public booking page configuration.
          </Text>

          <View
            style={{
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: palette.featureCardBorder,
              backgroundColor: palette.featureCardBg,
              padding: spacing.md,
              gap: spacing.sm,
            }}
          >
            <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>Page Slug</Text>
            <TextInput
              value={slug}
              onChangeText={setSlug}
              placeholder="your-booking-page"
              placeholderTextColor={palette.featuresSubtitle}
              style={{
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: palette.menuItemBorder,
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: palette.headlineMain,
              }}
            />
            <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>URL: simchasync.com/book/{slug}</Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>Page Enabled</Text>
              <Switch value={enabled} onValueChange={setEnabled} trackColor={{ true: colors.primary }} />
            </View>

            <Pressable
              style={{
                alignSelf: 'flex-end',
                backgroundColor: colors.primary,
                borderRadius: radius.md,
                paddingVertical: 10,
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ color: '#0F1115', fontWeight: '800' }}>Save page</Text>
            </Pressable>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
