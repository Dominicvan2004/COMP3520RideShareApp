import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';

const colors = {
  background: '#101114',
  surface: '#1c1e23',
  border: '#30333b',
  muted: '#979ca8',
  primary: '#345bff',
  text: '#ffffff',
};

const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

const icons = {
  mail: require('../../assets/login/mail.svg'),
  lock: require('../../assets/login/lock-keyhole.svg'),
  eyeOff: require('../../assets/login/eye-off.svg'),
  arrowRight: require('../../assets/login/arrow-right.svg'),
};

function FormField({ label, icon, trailing, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.input}>
        <Image source={icon} style={styles.inputIcon} contentFit="contain" />
        <TextInput
          style={styles.inputText}
          placeholderTextColor={colors.muted}
          {...inputProps}
        />
        {trailing}
      </View>
    </View>
  );
}

export default function LoginScreen({ onLogin, onCreateAccount, onForgotPassword, onGoogle }) {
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
            <Pressable
              style={({ pressed }) => [styles.button, styles.primaryButton, pressed && styles.pressed]}
              onPress={() => onLogin?.({ email, password })}
              accessibilityRole="button"
            >
              <Image source={icons.arrowRight} style={styles.buttonIcon} contentFit="contain" />
              <Text style={styles.buttonText}>Log in</Text>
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
  field: {
    gap: 7,
  },
  fieldLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  input: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  inputIcon: {
    width: 18,
    height: 18,
  },
  inputText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    padding: 0,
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
  footerLink: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
