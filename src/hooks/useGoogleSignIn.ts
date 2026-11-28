import { useState } from 'react';
import { Platform } from 'react-native';
import { googleLogin } from '../api/auth';
import type { AuthResult } from '../api/auth';

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

let googleSigninModule: typeof import('@react-native-google-signin/google-signin') | null = null;

try {
  googleSigninModule = require('@react-native-google-signin/google-signin');
  if (webClientId && googleSigninModule) {
    googleSigninModule.GoogleSignin.configure({
      iosClientId,
      webClientId,
    });
  }
} catch {
  // Native module not available (e.g. Expo Go)
}

export function useGoogleSignIn() {
  const [loading, setLoading] = useState(false);

  const signIn = async (): Promise<AuthResult | null> => {
    if (!googleSigninModule) {
      throw new Error('Google Sign-In is not available in this build.');
    }

    setLoading(true);
    try {
      if (Platform.OS === 'android') {
        await googleSigninModule.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      }

      const result = await googleSigninModule.GoogleSignin.signIn();
      if (result.type !== 'success') return null;

      const idToken = result.data.idToken;
      if (!idToken) {
        throw new Error('Google did not return an ID token.');
      }

      return await googleLogin(idToken);
    } catch (error) {
      if (
        googleSigninModule.isErrorWithCode(error) &&
        error.code === googleSigninModule.statusCodes.SIGN_IN_CANCELLED
      ) {
        return null;
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { signIn, loading };
}
