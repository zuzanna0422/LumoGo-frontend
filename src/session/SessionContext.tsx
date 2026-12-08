import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchProfile, refreshSession, type AuthResult, type SessionUser } from '../api/auth';
import { ApiError, setAuthToken, setUnauthorizedHandler } from '../api/client';
import { clearSession, loadSession, saveSession } from './storage';

type SessionContextValue = {
  user: SessionUser | null; isRestoring: boolean;
  signIn: (result: AuthResult) => Promise<void>; signOut: () => Promise<void>;
  updateUser: (user: SessionUser) => Promise<void>;
};
const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const session = useRef<AuthResult | null>(null);
  const refreshing = useRef<Promise<boolean> | null>(null);
  const previousToken = useRef<string | null>(null);
  const signOut = useCallback(async () => {
    previousToken.current = null;
    session.current = null; setAuthToken(null); setUser(null); await clearSession();
  }, []);
  const signIn = useCallback(async (result: AuthResult) => {
    previousToken.current = null;
    session.current = result;
    setAuthToken(result.token); setUser(result.user); await saveSession(result);
  }, []);
  const updateUser = useCallback(async (updated: SessionUser) => {
    setUser(updated);
    if (session.current) {
      session.current.user = updated;
      await saveSession(session.current);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(async (expiredToken) => {
      const current = session.current;
      if (!current) return false;
      if (current.token !== expiredToken) return previousToken.current === expiredToken;
      if (refreshing.current) return refreshing.current;
      if (!current.refreshToken) { await signOut(); return false; }
      const task = refreshSession(current.refreshToken).then(async (result) => {
        if (session.current !== current) return false;
        await signIn(result);
        if (session.current !== result) return false;
        previousToken.current = expiredToken;
        return true;
      }).catch(async (error: unknown) => {
        if (session.current === current && error instanceof ApiError
          && (error.status === 400 || error.status === 401 || error.status === 403)) await signOut();
        return false;
      });
      refreshing.current = task;
      try { return await task; }
      finally { if (refreshing.current === task) refreshing.current = null; }
    });
    return () => setUnauthorizedHandler(null);
  }, [signIn, signOut]);

  useEffect(() => {
    let active = true;
    (async () => {
      const stored = await loadSession();
      if (!active) return;
      if (!stored) { setIsRestoring(false); return; }
      session.current = stored;
      setAuthToken(stored.token);
      if (active) { setUser(stored.user); setIsRestoring(false); }
      try {
        const fresh = await fetchProfile();
        if (!active || session.current?.user.id !== stored.user.id) return;
        await updateUser(fresh);
      } catch (error) {
        if (active && session.current === stored && error instanceof ApiError && error.status === 404) {
          await signOut();
        }
      }
    })();
    return () => { active = false; };
  }, [signOut, updateUser]);

  const value = useMemo(() => ({ user, isRestoring, signIn, signOut, updateUser }),
    [user, isRestoring, signIn, signOut, updateUser]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside SessionProvider');
  return context;
}
