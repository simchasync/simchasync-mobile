import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';

export function SupportScreen() {
  const { palette } = useAppTheme();
  const [message, setMessage] = useState('');

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <Text style={{ color: palette.headlineMain, fontSize: typography.title + 2, fontWeight: '800' }}>
            Support
          </Text>
          <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>
            Create a support ticket for issues or requests.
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
            <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>Message</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Describe your issue..."
              placeholderTextColor={palette.featuresSubtitle}
              multiline
              style={{
                minHeight: 120,
                textAlignVertical: 'top',
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: palette.menuItemBorder,
                padding: 12,
                color: palette.headlineMain,
              }}
            />
            <Pressable
              style={{
                alignSelf: 'flex-end',
                backgroundColor: colors.primary,
                borderRadius: radius.md,
                paddingVertical: 10,
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ color: '#0F1115', fontWeight: '800' }}>Submit ticket</Text>
            </Pressable>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
