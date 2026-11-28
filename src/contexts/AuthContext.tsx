import { useSession } from '../session/SessionContext';

export function useAuth() {
  const { user, signIn, signOut, updateUser } = useSession();
  return { user, signIn, updateUser, logout: () => void signOut() };
}
