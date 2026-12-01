import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

export interface AdminUserProfile {
  id: number;
  uid: string | null;
  email: string;
  displayName: string;
  role: 'super_admin' | 'editor' | 'publisher' | string;
  permissions: string[];
  isActive: boolean;
}

interface AuthSessionState {
  firebaseUser: User | null;
  adminUser: AdminUserProfile | null;
  needsBootstrap: boolean;
  canBootstrap: boolean;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  claimBootstrapAdmin: () => Promise<void>;
  getAuthHeaders: () => Promise<Record<string, string>>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthSessionState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUserProfile | null>(null);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [canBootstrap, setCanBootstrap] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncServerSession = useCallback(async (user: User | null) => {
    if (!user) {
      setAdminUser(null);
      setNeedsBootstrap(false);
      setCanBootstrap(false);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/session', {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminUser(null);
        setNeedsBootstrap(false);
        setCanBootstrap(false);
        setError(data.error || 'Acesso administrativo negado.');
      } else {
        setAdminUser(data.admin ?? null);
        setNeedsBootstrap(Boolean(data.needsBootstrap));
        setCanBootstrap(Boolean(data.canBootstrap));
      }
    } catch {
      setAdminUser(null);
      setError('Não foi possível validar a sessão administrativa com o servidor.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      void syncServerSession(user);
    });
    return () => unsubscribe();
  }, [syncServerSession]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Falha na autenticação Google.';
      if (!message.includes('popup-closed-by-user')) {
        setError('Não foi possível iniciar sessão. Verifique se os pop-ups estão permitidos.');
      }
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setAdminUser(null);
    setNeedsBootstrap(false);
    setCanBootstrap(false);
    setError(null);
  }, []);

  const claimBootstrapAdmin = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const idToken = await firebaseUser.getIdToken();
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Não foi possível ativar o administrador principal.');
      } else {
        setAdminUser(data);
        setNeedsBootstrap(false);
        setCanBootstrap(false);
      }
    } catch {
      setError('Erro de ligação ao configurar o administrador principal.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Sessão expirada.');
    }
    const token = await current.getIdToken();
    return { Authorization: `Bearer ${token}` };
  }, []);

  const refreshSession = useCallback(async () => {
    await syncServerSession(auth.currentUser);
  }, [syncServerSession]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        adminUser,
        needsBootstrap,
        canBootstrap,
        loading,
        error,
        signInWithGoogle,
        logout,
        claimBootstrapAdmin,
        getAuthHeaders,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
