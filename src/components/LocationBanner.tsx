import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

type Props = {
  message?: string;
  onPress: () => void;
  title?: string;
  buttonLabel?: string;
  variant?: 'inline' | 'blocking';
};

export function LocationBanner({
  message = 'Enable location to get weather and recommendations for your area.',
  onPress,
  title = 'Enable location',
  buttonLabel,
  variant = 'inline',
}: Props) {
  const blocking = variant === 'blocking';

  return (
    <View style={[styles.container, blocking && styles.blockingContainer]}>
      <View style={[styles.iconCircle, blocking && styles.blockingIconCircle]}>
        <Ionicons color={colors.accent} name="location" size={blocking ? 34 : 22} />
      </View>
      <View style={[styles.textContainer, blocking && styles.blockingTextContainer]}>
        <Text style={[styles.title, blocking && styles.blockingTitle]}>{title}</Text>
        <Text style={[styles.subtitle, blocking && styles.blockingSubtitle]}>{message}</Text>
      </View>
      <Pressable
        accessibilityLabel={buttonLabel ?? 'Enable location'}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.button, blocking && styles.blockingButton, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>{buttonLabel ?? (blocking ? 'Enable location' : 'Enable')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: '#E8F5EC',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  blockingContainer: {
    borderRadius: 28,
    flexDirection: 'column',
    marginHorizontal: 20,
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  blockingIconCircle: {
    borderRadius: 34,
    height: 68,
    width: 68,
  },
  textContainer: {
    flex: 1,
  },
  blockingTextContainer: {
    alignItems: 'center',
    flex: 0,
  },
  title: {
    color: '#1F1F1F',
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  blockingTitle: {
    fontSize: 22,
    textAlign: 'center',
  },
  blockingSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  blockingButton: {
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    width: '100%',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
