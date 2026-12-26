import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '../theme';

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingHorizontal: spacing.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HandNote({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const { colors } = useTheme();
  return (
    <Text
      style={[
        styles.hand,
        { color: colors.accent, transform: [{ rotate: '-2deg' }] },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function TapedCard({
  children,
  tilt = 1,
  style,
}: {
  children: ReactNode;
  tilt?: -1 | 0 | 1;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const rotate = tilt === 0 ? '0deg' : tilt > 0 ? '0.4deg' : '-0.4deg';

  return (
    <View
      style={[
        styles.cardWrap,
        { transform: [{ rotate }] },
        style,
      ]}
    >
      <View
        pointerEvents="none"
        style={[
          styles.tape,
          {
            backgroundColor: colors.tape,
            left: I18nManager.isRTL ? undefined : 24,
            right: I18nManager.isRTL ? 24 : undefined,
            transform: [{ rotate: '-5deg' }],
          },
        ]}
      />
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowColor: colors.shadow,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();

  const background = {
    primary: colors.accent,
    secondary: colors.surface,
    ghost: 'transparent',
    danger: colors.danger,
  }[variant];

  const textColor = {
    primary: colors.accentText,
    secondary: colors.text,
    ghost: colors.accent,
    danger: colors.dangerText,
  }[variant];

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          borderColor: variant === 'secondary' ? colors.border : variant === 'ghost' ? 'transparent' : colors.border,
          shadowColor: variant === 'ghost' ? 'transparent' : colors.shadow,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { colors } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...props}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.softBorder,
            color: colors.text,
          },
        ]}
      />
      {error ? <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '600' }}>{error}</Text> : null}
    </View>
  );
}

export function Chip({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.chip, { backgroundColor: colors.accentTint, borderColor: colors.softBorder }]}
    >
      <Text numberOfLines={1} style={{ color: colors.accent, fontSize: 12, fontWeight: '700' }}>
        {label}
      </Text>
    </View>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.rule }} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  hand: {
    fontSize: 19,
    fontStyle: 'italic',
    fontWeight: '400',
    letterSpacing: 0,
  },
  cardWrap: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    position: 'relative',
  },
  tape: {
    position: 'absolute',
    top: -8,
    width: 62,
    height: 17,
    zIndex: 2,
  },
  card: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: spacing.lg,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 4, height: 5 },
        shadowOpacity: 0.9,
        shadowRadius: 0,
      },
      android: { elevation: 2 },
    }),
  },
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 3, height: 4 },
        shadowOpacity: 0.8,
        shadowRadius: 0,
      },
      android: { elevation: 2 },
    }),
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
  },
  chip: {
    alignSelf: 'flex-start',
    flexShrink: 1,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
});
