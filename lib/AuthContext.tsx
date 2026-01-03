
import { createContext, useContext, ReactNode } from 'react';
import { useAuthV2 } from '../hooks/useAuthV2';

// Re-export User type or define a compatible one
interface User {
  id: string;
  email: string;
  name?: string;
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, name?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isLoading, login, signup, logout } = useAuthV2();

  // Adapter to match existing AuthContext interface
  const adaptedUser: User | null = user ? {
    id: user.id,
    email: user.email,
    name: user.name,
    created_at: user.createdAt
  } : null;

  const signIn = async (email: string, password: string) => {
    const result = await login(email, password);
    if (!result.success) {
      return { error: new Error(result.error || 'Login failed') };
    }
    return { error: null };
  };

  const signUp = async (email: string, password: string, name?: string) => {
    const result = await signup(email, password, name);
    if (!result.success) {
      return { error: new Error(result.error || 'Signup failed') };
    }
    return { error: null };
  };

  const signOutWrapper = async () => {
    await logout();
  };

  return (
    <AuthContext.Provider value={{
      user: adaptedUser,
      loading: isLoading,
      signIn,
      signUp,
      signOut: signOutWrapper
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
