import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { authKeyboardOffset, buildAuthScreenStyles } from '../screens/authScreenStyles';

type Props = {
  children: ReactNode;
  onBack: () => void;
};

export function AuthScaffold({ children, onBack }: Props) {
  const { palette, toggleMode } = useAppTheme();
  const styles = useMemo(() => buildAuthScreenStyles(palette), [palette]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <LinearGradient
        colors={palette.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.9 }]}
            hitSlop={8}
            accessibilityLabel="Back"
          >
            <Text style={styles.backLabel}>Back</Text>
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable
            onPress={toggleMode}
            style={({ pressed }) => [styles.themeBtn, { opacity: pressed ? 0.7 : 1 }]}
            hitSlop={8}
            accessibilityLabel={palette.isDark ? 'Light mode' : 'Dark mode'}
          >
            <Ionicons
              name={palette.isDark ? 'moon' : 'sunny'}
              size={22}
              color={palette.menuThemeIcon}
            />
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={authKeyboardOffset}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brandRow}>
              <Ionicons name="musical-notes" size={28} color={colors.primary} />
              <Text style={styles.brandName}>SimchaSync</Text>
            </View>
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}
