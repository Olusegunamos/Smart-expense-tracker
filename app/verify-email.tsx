import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator, Alert,
    StatusBar,
    StyleSheet,
    Text, TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

const DARK   = '#0A0F1E';
const CARD   = '#111827';
const ACCENT = '#6C63FF';
const GREEN  = '#22C55E';
const TEXT1  = '#F0F4FF';
const TEXT2  = '#8892A4';
const TEXT3  = '#5A6478';
const BORDER = 'rgba(255,255,255,0.07)';

export default function VerifyEmailScreen() {
  const router                                        = useRouter();
  const { user, signOut, resendVerification, checkVerification } = useAuth();
  const [checking, setChecking]                       = useState(false);
  const [resending, setResending]                     = useState(false);
  const [resent, setResent]                           = useState(false);

  const handleCheckVerification = async () => {
    setChecking(true);
    const verified = await checkVerification();
    setChecking(false);
    if (verified) {
      router.replace('/(tabs)' as any);
    } else {
      Alert.alert(
        'Not Verified Yet',
        'We could not confirm your email yet. Please check your inbox and click the verification link.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleResend = async () => {
    setResending(true);
    await resendVerification();
    setResending(false);
    setResent(true);
    setTimeout(() => setResent(false), 5000);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/login' as any);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <View style={styles.wrap}>

        {/* Art */}
        <View style={styles.artWrap}>
          <View style={styles.ring3} />
          <View style={styles.ring2} />
          <View style={styles.ring1} />
          <View style={styles.orb}>
            <Ionicons name="mail-unread-outline" size={48} color={ACCENT} />
          </View>
        </View>

        {/* Text */}
        <Text style={styles.title}>Verify your email</Text>
        <Text style={styles.subtitle}>
          We sent a verification link to:
        </Text>
        <View style={styles.emailBadge}>
          <Ionicons name="mail-outline" size={14} color={ACCENT} />
          <Text style={styles.emailText}>{user?.email}</Text>
        </View>
        <Text style={styles.instruction}>
          Open your email and tap the verification link, then come back and tap the button below.
        </Text>

        {/* Check Button */}
        <TouchableOpacity
          style={styles.checkBtn}
          onPress={handleCheckVerification}
          activeOpacity={0.85}
          disabled={checking}
        >
          {checking
            ? <ActivityIndicator color="#fff" />
            : <>
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <Text style={styles.checkBtnText}>I've Verified My Email</Text>
              </>
          }
        </TouchableOpacity>

        {/* Resend */}
        <TouchableOpacity
          style={styles.resendBtn}
          onPress={handleResend}
          activeOpacity={0.75}
          disabled={resending}
        >
          {resending
            ? <ActivityIndicator color={ACCENT} size="small" />
            : <Text style={[styles.resendText, resent && { color: GREEN }]}>
                {resent ? '✓ Email sent!' : 'Resend verification email'}
              </Text>
          }
        </TouchableOpacity>

        {/* Sign out */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleSignOut}
          activeOpacity={0.75}
        >
          <Text style={styles.signOutText}>Use a different account</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: DARK },
  wrap:         { flex: 1, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },

  artWrap:      { width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 32, position: 'relative' },
  ring1:        { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderColor: 'rgba(108,99,255,0.5)' },
  ring2:        { position: 'absolute', width: 145, height: 145, borderRadius: 73, borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)' },
  ring3:        { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: 'rgba(108,99,255,0.12)' },
  orb:          { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(108,99,255,0.15)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)' },

  title:        { fontSize: 26, fontWeight: '700', color: TEXT1, marginBottom: 10, textAlign: 'center' },
  subtitle:     { fontSize: 14, color: TEXT2, marginBottom: 10, textAlign: 'center' },
  emailBadge:   { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: CARD, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1, borderColor: BORDER, marginBottom: 16 },
  emailText:    { fontSize: 13, color: TEXT1, fontWeight: '500' },
  instruction:  { fontSize: 13, color: TEXT3, textAlign: 'center', lineHeight: 20, marginBottom: 32, paddingHorizontal: 10 },

  checkBtn:     { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: ACCENT, borderRadius: 16, paddingVertical: 15, paddingHorizontal: 32, marginBottom: 16, width: '100%', justifyContent: 'center' },
  checkBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  resendBtn:    { paddingVertical: 12, marginBottom: 12 },
  resendText:   { fontSize: 13, color: ACCENT },

  signOutBtn:   { paddingVertical: 10 },
  signOutText:  { fontSize: 12, color: TEXT3 },
});