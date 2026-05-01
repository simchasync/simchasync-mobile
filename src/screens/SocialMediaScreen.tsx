import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { radius, spacing, typography } from '../theme';

export function SocialMediaScreen() {
  const { palette } = useAppTheme();

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <Text style={{ color: palette.headlineMain, fontSize: typography.title + 2, fontWeight: '800' }}>
            Social Media
          </Text>
          <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>
            Campaigns and posting insights.
          </Text>

          {[
            { title: 'Instagram Reach', value: '18.4K', sub: '+12% this month' },
            { title: 'Facebook Engagement', value: '6.1K', sub: '+8% this month' },
          ].map((item) => (
            <View
              key={item.title}
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.featureCardBorder,
                backgroundColor: palette.featureCardBg,
                padding: spacing.md,
              }}
            >
              <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>{item.title}</Text>
              <Text style={{ color: palette.headlineMain, fontSize: 24, fontWeight: '800' }}>{item.value}</Text>
              <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>{item.sub}</Text>
            </View>
          ))}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
