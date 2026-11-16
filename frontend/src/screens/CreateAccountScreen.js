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

export default function CreateAccountScreen({ onBack, onCreateAccount, onLogin, busy, error, notice }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);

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
          <View style={styles.heading}>
            <Pressable style={styles.back} onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back">
              <Image source={icons.arrowLeft} style={styles.backIcon} contentFit="contain" />
            </Pressable>
            <Text style={styles.title}>Join the journey.</Text>
            <Text style={styles.subtitle}>One account. More ways to get there.</Text>
          </View>

          <View>
            <Image
              source={require('../../assets/create-account/destination-photo.jpg')}
              style={styles.photo}
              contentFit="cover"
            />
            <View style={styles.badge}>
              <Image source={icons.users} style={styles.badgeIcon} contentFit="contain" />
              <Text style={styles.badgeText}>Better roads, together.</Text>
            </View>
          </View>

          <View style={styles.form}>
            <FormField
              label="Full name"
              icon={icons.userRound}
              value={name}
              onChangeText={setName}
              placeholder="Bob John"
              autoComplete="name"
            />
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
              label="Phone number"
              icon={icons.phone}
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 (123) 555-6767"
              keyboardType="phone-pad"
              autoComplete="tel"
            />
            <FormField
              label="Password"
              icon={icons.lock}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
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
            <Text style={styles.hint}>At least 8 characters, including a number.</Text>
          </View>

          <Pressable
            style={styles.terms}
            onPress={() => setAgreed((a) => !a)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreed }}
          >
            <View style={[styles.checkbox, !agreed && styles.checkboxOff]}>
              {agreed && <Image source={icons.check} style={styles.checkIcon} contentFit="contain" />}
            </View>
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.termsLink}>Terms of service</Text> and{' '}
              <Text style={styles.termsLink}>Privacy policy.</Text>
            </Text>
          </Pressable>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <Pressable
            style={({ pressed }) => [styles.button, (pressed || busy || !agreed) && styles.pressed]}
            onPress={() =>
              onCreateAccount?.({ full_name: name, tru_email: email, phone_number: phone, password })
            }
            disabled={busy || !agreed}
            accessibilityRole="button"
            accessibilityState={{ disabled: !!busy || !agreed }}
          >
            <Image source={icons.arrowRight} style={styles.buttonIcon} contentFit="contain" />
            <Text style={styles.buttonText}>{busy ? 'Creating account…' : 'Create account'}</Text>
          </Pressable>

          <Text style={styles.footer}>
            Already riding with us?{' '}
            <Text style={styles.footerLink} onPress={onLogin}>
              Log in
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
  heading: {
    gap: 8,
  },
  back: {
    height: 28,
    alignSelf: 'flex-start',
  },
  backIcon: {
    width: 22,
    height: 22,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  photo: {
    height: 116,
    width: '100%',
    borderRadius: 22,
  },
  badge: {
    position: 'absolute',
    left: 12,
    top: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: colors.text,
  },
  badgeIcon: {
    width: 14,
    height: 14,
  },
  badgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 15,
    color: '#111318',
  },
  form: {
    gap: 12,
  },
  inputIcon: {
    width: 18,
    height: 18,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.muted,
  },
  terms: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  checkboxOff: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkIcon: {
    width: 13,
    height: 13,
  },
  termsText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 17,
    color: colors.muted,
  },
  termsLink: {
    color: colors.text,
  },
  button: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: colors.primary,
    borderColor: colors.primary,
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
  notice: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.text,
    textAlign: 'center',
  },
  footerLink: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
