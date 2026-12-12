import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

type StatusVariant = 'loading' | 'error' | 'empty' | 'notFound';

type StatusMessageProps = {
  variant: StatusVariant;
  title: string;
  message?: string;
  /** Optional action, e.g. a "Back to Home" button. */
  children?: ReactNode;
};

// Icon + colours for each state, so loading / error / empty / not-found never look alike.
const look: Record<
  Exclude<StatusVariant, 'loading'>,
  { icon: keyof typeof Ionicons.glyphMap; color: string; background: string }
> = {
  error: { icon: 'cloud-offline-outline', color: Colors.danger, background: Colors.dangerSoft },
  empty: { icon: 'cube-outline', color: Colors.primary, background: Colors.primarySoft },
  notFound: { icon: 'help-circle-outline', color: Colors.danger, background: Colors.dangerSoft },
};

/** Reusable card for the loading, request-error, empty and not-found states. */
export default function StatusMessage({ variant, title, message, children }: StatusMessageProps) {
  return (
    <View
      style={[styles.card, variant === 'empty' && styles.dashed]}
      accessibilityRole={variant === 'error' || variant === 'notFound' ? 'alert' : undefined}
      accessibilityLiveRegion="polite">
      {variant === 'loading' ? (
        <ActivityIndicator size="large" color={Colors.primary} />
      ) : (
        <View style={[styles.iconCircle, { backgroundColor: look[variant].background }]}>
          <Ionicons name={look[variant].icon} size={30} color={look[variant].color} />
        </View>
      )}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 18,
    color: Colors.text,
    textAlign: 'center',
  },
  message: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
    textAlign: 'center',
  },
});
