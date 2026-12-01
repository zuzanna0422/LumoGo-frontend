import React from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import GoogleLogo from '../components/GoogleLogo';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useGoogleSignIn } from '../hooks/useGoogleSignIn';
import { useLocationPermission } from '../hooks/useLocationPermission';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { errorMessage } from '../api/client';
import { authApi } from '../services/authApi';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export default function SignUpScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const { status: locationStatus, request: requestLocation } = useLocationPermission();
  const googleSignIn = useGoogleSignIn();

  const handleGoogleSignIn = async () => {
    if (googleSignIn.loading) return;
    try {
      const result = await googleSignIn.signIn();
      if (!result) return;
      const preparation = await authApi.prepareGoogleRegistration(result.idToken);
      if (preparation.existing) {
        await signIn(preparation.auth);
        if (locationStatus !== 'granted') await requestLocation();
        navigation.replace('Main');
        return;
      }
      navigation.navigate('Registration', {
        initialEmail: preparation.profile.email,
        initialFirstName: preparation.profile.firstName,
      });
    } catch (error) {
      showToast(errorMessage(error), 'error');
    }
  };

  return (
    <View style={styles.screen}>
      <ImageBackground
        resizeMode="cover"
        source={require('../../assets/images/background-singup.png')}
        style={styles.background}
      />
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            { top: insets.top + 14 },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.backgroundPrimary} name="arrow-back" size={30} />
        </Pressable>

        <Text style={styles.logo}>LumoGo</Text>

        <View style={styles.cardContainer}>
          <View style={styles.card}>
            <Text style={styles.title}>Get Started</Text>
            <Text style={styles.description}>
              Choose how you’d like to create{`\n`}your account.
            </Text>

            <Pressable
              accessibilityLabel="Continue with email"
              accessibilityRole="button"
              onPress={() => navigation.navigate('Registration')}
              style={({ pressed }) => [styles.button, styles.emailButton, pressed && styles.pressed]}
            >
              <Text style={styles.emailButtonText}>Continue with email</Text>
            </Pressable>

            <View style={styles.separator}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>or continue with</Text>
              <View style={styles.separatorLine} />
            </View>

            <Pressable
              accessibilityLabel="Continue with Google"
              accessibilityRole="button"
              onPress={handleGoogleSignIn}
              style={({ pressed }) => [styles.button, styles.googleButton, pressed && styles.pressed]}
            >
              <View style={styles.googleContent}>
                <GoogleLogo />
                <Text style={styles.googleButtonText}>{googleSignIn.loading ? 'Signing up...' : 'Continue with Google'}</Text>
              </View>
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginPrompt}>Already have an account? </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.loginLink}>Log in</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.accent,
    flex: 1,
  },
  background: {
    bottom: -60,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 18,
  },
  backButton: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    width: 48,
  },
  logo: {
    alignSelf: 'center',
    color: colors.backgroundPrimary,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 8,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 8,
  },
  card: {
    backgroundColor: colors.backgroundPrimary,
    borderRadius: 30,
    paddingBottom: 34,
    paddingHorizontal: 26,
    paddingTop: 34,
  },
  title: {
    color: '#0D0D0D',
    fontSize: 27,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    color: '#2A2A2A',
    fontSize: 16,
    lineHeight: 25,
    marginTop: 12,
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    borderRadius: 28,
    height: 57,
    justifyContent: 'center',
  },
  emailButton: {
    backgroundColor: colors.accent,
    marginTop: 32,
  },
  emailButtonText: {
    color: colors.backgroundPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  separator: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 17,
    marginVertical: 20,
  },
  separatorLine: {
    backgroundColor: '#A7A7A7',
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  separatorText: {
    color: '#2A2A2A',
    fontSize: 16,
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#747775',
    borderWidth: 1,
  },
  googleContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 15,
  },
  googleButtonText: {
    color: '#1F1F1F',
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
  },
  loginRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },
  loginPrompt: {
    color: '#2A2A2A',
    fontSize: 16,
  },
  loginLink: {
    color: '#1A5294',
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
