import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, fonts } from '../theme';

export default function FormField({ label, icon, trailing, ...inputProps }) {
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

const styles = StyleSheet.create({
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
});
