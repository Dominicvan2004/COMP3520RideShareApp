import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';

import FormField from '../components/FormField';
import { colors, fonts, icons } from '../theme';

export default function LoginScreen({ onLogin, onCreateAccount, onForgotPassword, onGoogle, busy, error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.wordmark}>TRU Rideshare</Text>

          <Image
            source={require('../../assets/login/destination-photo.png')}
            style={styles.photo}
            contentFit="cover"
          />

          <View style={styles.welcome}>
            <Text style={styles.title}>{'Good company.\nGreat journeys.'}</Text>
            <Text style={styles.subtitle}>Log in and find your next shared ride.</Text>
          </View>

          <View style={styles.form}>
            <FormField
              label="Email address"
              icon={icons.mail}
              value={email}
              onChangeText={setEmail}
              placeholder="you@mytru.ca"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
            />
            <FormField
              label="Password"
              icon={icons.lock}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              trailing={
                <Pressable
                  onPress={() => setShowPassword((shown) => !shown)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Image source={icons.eyeOff} style={styles.inputIcon} contentFit="contain" />
                </Pressable>
              }
            />
            <Pressable onPress={onForgotPassword} hitSlop={8}>
              <Text style={styles.forgot}>Forgot password?</Text>
            </Pressable>
          </View>

          <View style={styles.actions}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable
              style={({ pressed }) => [styles.button, styles.primaryButton, (pressed || busy) && styles.pressed]}
              onPress={() => onLogin?.({ email, password })}
              disabled={busy}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!busy }}
            >
              <Image source={icons.arrowRight} style={styles.buttonIcon} contentFit="contain" />
              <Text style={styles.buttonText}>{busy ? 'Logging in…' : 'Log in'}</Text>
            </Pressable>

            <Text style={styles.divider}>or continue with</Text>

            <Pressable
              style={({ pressed }) => [styles.button, styles.secondaryButton, pressed && styles.pressed]}
              onPress={onGoogle}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>Continue with Google</Text>
            </Pressable>
          </View>

          <Text style={styles.footer}>
            New to the app?{' '}
            <Text style={styles.footerLink} onPress={onCreateAccount}>
              Create account
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 20,
  },
  wordmark: {
    fontFamily: fonts.bold,
    fontSize: 25,
    color: colors.text,
  },
  photo: {
    height: 222,
    width: '100%',
    borderRadius: 22,
  },
  welcome: {
    gap: 8,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 34,
    lineHeight: 38,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  form: {
    gap: 14,
  },
  inputIcon: {
    width: 18,
    height: 18,
  },
  forgot: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.primary,
    textAlign: 'right',
  },
  actions: {
    gap: 12,
  },
  button: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  buttonIcon: {
    width: 19,
    height: 19,
  },
  buttonText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.text,
  },
  divider: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },
  footer: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: '#ff6b6b',
    textAlign: 'center',
  },
  footerLink: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
