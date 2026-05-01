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

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

type Step = 'login' | 'reset';

export function LoginScreen({ navigation }: Props) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => buildAuthScreenStyles(palette), [palette]);
  const [step, setStep] = useState<Step>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onBack = () => {
    if (step === 'reset') {
      setStep('login');
      setError(null);
      return;
    }
    navigation.goBack();
  };

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      // Temporary local bypass so demo login can proceed without backend auth.
      if (normalizedEmail === 'admin' && password === 'admin123') {
        navigation.reset({ index: 0, routes: [{ name: 'App' }] });
        return;
      }

      const { error: err } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (err) throw err;
      navigation.reset({ index: 0, routes: [{ name: 'App' }] });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async () => {
    setError(null);
    const base = getAuthSiteBaseUrl();
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        base ? { redirectTo: `${base}/reset-password` } : undefined
      );
      if (err) throw err;
      Alert.alert(
        'Check your email',
        'We sent a password reset link. Open it on a device where you can complete the reset.',
        [{ text: 'OK', onPress: () => setStep('login') }]
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Request failed';
      if (!base && msg.includes('redirect')) {
        setError('Set EXPO_PUBLIC_SITE_URL in .env to your deployed hub URL (Supabase allow list).');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold onBack={onBack}>
      <View style={styles.card}>
        <Text style={styles.title}>
          {step === 'login' ? 'Log In' : 'Reset Password'}
        </Text>
        {step === 'login' ? null : (
          <Text style={styles.subtitle}>
            We will email you a link to set a new password.
          </Text>
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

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

        {step === 'login' ? (
          <>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { paddingRight: 48, marginBottom: 0 }]}
                placeholder="••••••••"
                placeholderTextColor={palette.isDark ? 'rgba(240,243,248,0.35)' : 'rgba(26,31,43,0.35)'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="password"
                textContentType="password"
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

            <Pressable
              style={({ pressed }) => [
                styles.primaryCta,
                loading && styles.primaryCtaDisabled,
                pressed && !loading && { opacity: 0.92, transform: [{ scale: 0.99 }] },
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0F1115" />
              ) : (
                <Text style={styles.primaryCtaText}>Log In</Text>
              )}
            </Pressable>

            <View style={styles.linksBlock}>
              <Pressable onPress={() => { setError(null); setStep('reset'); }}>
                <Text style={styles.link}>Forgot password?</Text>
              </Pressable>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Text style={styles.linkMuted}>Don&apos;t have an account? </Text>
                <Pressable onPress={() => navigation.replace('Register')}>
                  <Text style={styles.link}>Sign up</Text>
                </Pressable>
              </View>
            </View>
          </>
        ) : (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.primaryCta,
                loading && styles.primaryCtaDisabled,
                pressed && !loading && { opacity: 0.92, transform: [{ scale: 0.99 }] },
              ]}
              onPress={handleResetRequest}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0F1115" />
              ) : (
                <Text style={styles.primaryCtaText}>Send reset link</Text>
              )}
            </Pressable>
            <View style={styles.linksBlock}>
              <Pressable onPress={() => { setError(null); setStep('login'); }}>
                <Text style={styles.link}>Back to log in</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </AuthScaffold>
  );
}
