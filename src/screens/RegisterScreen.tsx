import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AuthScaffold } from '../components/AuthScaffold';
import { supabase, getAuthSiteBaseUrl } from '../lib/supabase';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAppTheme } from '../theme/appTheme';
import { buildAuthScreenStyles } from './authScreenStyles';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => buildAuthScreenStyles(palette), [palette]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onBack = () => navigation.goBack();

  const handleRegister = async () => {
    setError(null);
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const site = getAuthSiteBaseUrl();
      const { error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          ...(site ? { emailRedirectTo: site } : {}),
        },
      });
      if (err) throw err;
      Alert.alert(
        'Check your email',
        'We sent you a confirmation link. After confirming, you can sign in on this app.',
        [{ text: 'OK', onPress: () => navigation.replace('Login') }]
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold onBack={onBack}>
      <View style={styles.card}>
        <Text style={styles.title}>Sign Up</Text>
        <Text style={styles.subtitle}>
          Your free 30-day trial includes full access to all features.
        </Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Text style={styles.label}>Full name</Text>
        <TextInput
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor={palette.isDark ? 'rgba(240,243,248,0.35)' : 'rgba(26,31,43,0.35)'}
          value={name}
          onChangeText={setName}
          autoComplete="name"
          textContentType="name"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor={palette.isDark ? 'rgba(240,243,248,0.35)' : 'rgba(26,31,43,0.35)'}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { paddingRight: 48, marginBottom: 0 }]}
            placeholder="••••••••"
            placeholderTextColor={palette.isDark ? 'rgba(240,243,248,0.35)' : 'rgba(26,31,43,0.35)'}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <Pressable
            style={styles.eyeBtn}
            onPress={() => setShowPassword((s) => !s)}
            hitSlop={8}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={palette.isDark ? 'rgba(240,243,248,0.5)' : 'rgba(26,31,43,0.5)'}
            />
          </Pressable>
        </View>

        <Text style={styles.label}>Confirm password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { paddingRight: 48, marginBottom: 0 }]}
            placeholder="••••••••"
            placeholderTextColor={palette.isDark ? 'rgba(240,243,248,0.35)' : 'rgba(26,31,43,0.35)'}
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry={!showConfirm}
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <Pressable
            style={styles.eyeBtn}
            onPress={() => setShowConfirm((s) => !s)}
            hitSlop={8}
            accessibilityLabel={showConfirm ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={palette.isDark ? 'rgba(240,243,248,0.5)' : 'rgba(26,31,43,0.5)'}
            />
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryCta,
            loading && styles.primaryCtaDisabled,
            pressed && !loading && { opacity: 0.92, transform: [{ scale: 0.99 }] },
          ]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#0F1115" />
          ) : (
            <Text style={styles.primaryCtaText}>Sign Up</Text>
          )}
        </Pressable>

        <View style={styles.linksBlock}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Text style={styles.linkMuted}>Already have an account? </Text>
            <Pressable onPress={() => navigation.replace('Login')}>
              <Text style={styles.link}>Log in</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </AuthScaffold>
  );
}
