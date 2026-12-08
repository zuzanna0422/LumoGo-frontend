import React, { useState } from 'react';
import { Button, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { resetPassword } from '../api/auth';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

export default function ResetPasswordScreen({ navigation, route }: Props) {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const token = route.params?.token;
  const goToLogin = () => navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  const submit = async () => {
    if (!token || pending) return;
    setPending(true);
    try {
      await resetPassword(token, password);
      logout();
      showToast('Password updated.', 'success');
      goToLogin();
    } catch {
      showToast('Could not reset the password. Try again or request a new link.', 'error');
    } finally {
      setPending(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>Reset password</Text>
      {token ? <>
        <Text>Use at least 8 characters, one uppercase letter and one special character.</Text>
        <TextInput accessibilityLabel="New password" autoCapitalize="none" autoComplete="new-password"
          onChangeText={setPassword} placeholder="New password" secureTextEntry style={styles.input} value={password} />
        <Button color={colors.primaryDefault} disabled={pending || password.length < 8}
          onPress={() => void submit()} title={pending ? 'Saving…' : 'Set new password'} />
      </> : <Text>This reset link is incomplete. Request a new one from the login screen.</Text>}
      <Button color={colors.primaryDefault} onPress={goToLogin} title="Back to login" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.backgroundPrimary, padding: 24, gap: 16 },
  title: { color: colors.textPrimary, fontSize: 26, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: colors.conditionCardBorder, padding: 14, borderRadius: 16 },
});
