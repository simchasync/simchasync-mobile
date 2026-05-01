import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { radius, spacing, typography } from '../theme';

const initialMembers = [
  { id: '1', name: 'Eli Manager', role: 'Owner' },
  { id: '2', name: 'Rina Booker', role: 'Booking Manager' },
  { id: '3', name: 'David Social', role: 'Social Media Manager' },
];

export function TeamScreen() {
  const { palette } = useAppTheme();
  const [members] = useState(initialMembers);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <Text style={{ color: palette.headlineMain, fontSize: typography.title + 2, fontWeight: '800' }}>
            Team
          </Text>
          <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>
            Manage team members and roles.
          </Text>

          {members.map((m) => (
            <View
              key={m.id}
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.featureCardBorder,
                backgroundColor: palette.featureCardBg,
                padding: spacing.md,
                gap: spacing.sm,
              }}
            >
              <Text style={{ color: palette.headlineMain, fontSize: 16, fontWeight: '800' }}>{m.name}</Text>
              <Text style={{ color: palette.featuresSubtitle }}>{m.role}</Text>
              <Pressable
                style={{
                  alignSelf: 'flex-start',
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: palette.featureCardBorder,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                }}
              >
                <Text style={{ color: palette.headlineMain, fontWeight: '700', fontSize: 12 }}>Manage</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
