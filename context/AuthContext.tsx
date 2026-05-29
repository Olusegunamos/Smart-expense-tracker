import {
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  createContext,
  ReactNode,
  useContext, useEffect, useState
} from 'react';
import { auth } from '../firebaseConfig';

type AuthContextType = {
  user:              User | null;
  loading:           boolean;
  emailVerified:     boolean;
  signUp:            (email: string, password: string, name: string) => Promise<void>;
  signIn:            (email: string, password: string) => Promise<void>;
  signOut:           () => Promise<void>;
  resetPassword:     (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  checkVerification: () => Promise<boolean>;
  error:             string | null;
  clearError:        () => void;
};

export const AuthContext = createContext<AuthContextType>({
  user:               null,
  loading:            true,
  emailVerified:      false,
  signUp:             async () => {},
  signIn:             async () => {},
  signOut:            async () => {},
  resetPassword:      async () => {},
  resendVerification: async () => {},
  checkVerification:  async () => false,
  error:              null,
  clearError:         () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]             = useState<User | null>(null);
  const [loading, setLoading]       = useState(true);
  const [emailVerified, setEmailVerified] = useState(false);
  const [error, setError]           = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setEmailVerified(u?.emailVerified ?? false);
      setLoading(false);
    });
    return unsub;
  }, []);

  const clearError = () => setError(null);

  const formatError = (code: string): string => {
    switch (code) {
      case 'auth/email-already-in-use':   return 'This email is already registered.';
      case 'auth/invalid-email':          return 'Please enter a valid email address.';
      case 'auth/weak-password':          return 'Password must be at least 6 characters.';
      case 'auth/user-not-found':         return 'No account found with this email.';
      case 'auth/wrong-password':         return 'Incorrect password. Please try again.';
      case 'auth/invalid-credential':     return 'Incorrect email or password.';
      case 'auth/too-many-requests':      return 'Too many attempts. Please try again later.';
      case 'auth/network-request-failed': return 'Network error. Check your connection.';
      default:                            return 'Something went wrong. Please try again.';
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      setError(null);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await sendEmailVerification(cred.user);
      setUser({ ...cred.user, displayName: name });
    } catch (e: any) {
      setError(formatError(e.code));
      throw e;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      setEmailVerified(cred.user.emailVerified);
    } catch (e: any) {
      setError(formatError(e.code));
      throw e;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setEmailVerified(false);
    } catch (e: any) {
      setError(formatError(e.code));
      throw e;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setError(null);
      await sendPasswordResetEmail(auth, email);
    } catch (e: any) {
      setError(formatError(e.code));
      throw e;
    }
  };

  const resendVerification = async () => {
    try {
      setError(null);
      if (user) await sendEmailVerification(user);
    } catch (e: any) {
      setError(formatError(e.code));
      throw e;
    }
  };

  const checkVerification = async (): Promise<boolean> => {
    try {
      if (user) {
        await reload(user);
        const verified = auth.currentUser?.emailVerified ?? false;
        setEmailVerified(verified);
        return verified;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{
      user, loading, emailVerified,
      signUp, signIn, signOut,
      resetPassword, resendVerification, checkVerification,
      error, clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}