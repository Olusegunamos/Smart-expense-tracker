import AsyncStorage from '@react-native-async-storage/async-storage';
import { Slot, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ExpenseProvider } from '../context/ExpenseContext';

function RootNavigator() {
  const router                            = useRouter();
  const { user, loading, emailVerified }  = useAuth();
  const [isReady, setIsReady]             = useState(false);
  const [onboarded, setOnboarded]         = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('onboarded').then((val) => {
      setOnboarded(val);
      setIsReady(true);
    });
  }, []);

  useEffect(() => {
    if (!isReady || loading) return;
    if (!onboarded) {
      router.replace('/onboarding' as any);
    } else if (!user) {
      router.replace('/login' as any);
  // temporarily disabled for testing
    } else {
      router.replace('/(tabs)' as any);
    }
  }, [isReady, loading, user, emailVerified]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ExpenseProvider>
        <RootNavigator />
      </ExpenseProvider>
    </AuthProvider>
  );
}