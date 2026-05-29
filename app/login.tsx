import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform, ScrollView,
  StatusBar,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebaseConfig';

const DARK    = '#0A0F1E';
const CARD    = '#111827';
const CARD2   = '#151E2D';
const ACCENT  = '#6C63FF';
const ACCENT4 = '#4ECDC4';
const TEXT1   = '#F0F4FF';
const TEXT2   = '#8892A4';
const TEXT3   = '#5A6478';
const BORDER  = 'rgba(255,255,255,0.07)';
const GREEN   = '#22C55E';
const RED     = '#EF4444';

type Mode = 'login' | 'signup' | 'reset';

export default function LoginScreen() {
  const router                          = useRouter();
  const { signIn, signUp, resetPassword, error, clearError } = useAuth();

  const [mode, setMode]                 = useState<Mode>('login');
  const [name, setName]                 = useState('');
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [confirmPass, setConfirmPass]   = useState('');
  const [showPass, setShowPass]         = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [loading, setLoading]           = useState(false);
  const [resetSent, setResetSent]       = useState(false);

  const switchMode = (m: Mode) => {
    clearError();
    setResetSent(false);
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPass('');
    setMode(m);
  };

  const handleSubmit = async () => {
    clearError();

    // Reset password
    if (mode === 'reset') {
      if (!email.trim()) return;
      try {
        setLoading(true);
        await resetPassword(email.trim());
        setResetSent(true);
      } catch (_) {}
      finally { setLoading(false); }
      return;
    }

    // Sign up
    if (mode === 'signup') {
      if (!name.trim() || !email.trim() || !password) return;
      if (password !== confirmPass) return;
      try {
        setLoading(true);
        await signUp(email.trim(), password, name.trim());
        router.replace('/verify-email' as any);
      } catch (_) {}
      finally { setLoading(false); }
      return;
    }

    // Sign in
    if (!email.trim() || !password) return;
    try {
      setLoading(true);
      await signIn(email.trim(), password);
      const verified = auth.currentUser?.emailVerified;
      if (!verified) {
        router.replace('/verify-email' as any);
      } else {
        router.replace('/(tabs)' as any);
      }
    } catch (_) {}
    finally { setLoading(false); }
  };

  const btnLabel = mode === 'login'
    ? 'Sign In'
    : mode === 'signup'
    ? 'Create Account'
    : 'Send Reset Link';

  const btnColor = mode === 'login'
    ? ACCENT
    : mode === 'signup'
    ? GREEN
    : ACCENT4;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* Logo */}
          <View style={styles.logoWrap}>
            <View style={styles.logoOrb}>
              <View style={styles.logoRing} />
              <View style={styles.logoCircle}>
                <Text style={styles.logoText}>₦</Text>
              </View>
            </View>
            <Text style={styles.appName}>KredFlow</Text>
            <Text style={styles.appTagline}>Smart expense tracking</Text>
          </View>

          {/* Mode Tabs */}
          <View style={styles.modeTabs}>
            {(['login', 'signup'] as Mode[]).map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.modeTab, mode === m && styles.modeTabOn]}
                onPress={() => switchMode(m)}
                activeOpacity={0.75}
              >
                <Text style={[styles.modeTabText, mode === m && styles.modeTabTextOn]}>
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Card */}
          <View style={styles.card}>

            {/* Reset sent confirmation */}
            {resetSent && (
              <View style={styles.successBanner}>
                <Ionicons name="checkmark-circle" size={18} color={GREEN} />
                <Text style={styles.successText}>
                  Reset link sent! Check your email.
                </Text>
              </View>
            )}

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={RED} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Name field — signup only */}
            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>FULL NAME</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={16} color={TEXT3} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your full name"
                    placeholderTextColor={TEXT3}
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                </View>
              </View>
            )}

            {/* Email */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={16} color={TEXT3} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={TEXT3}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            {mode !== 'reset' && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>PASSWORD</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="lock-closed-outline" size={16} color={TEXT3} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Min. 6 characters"
                    placeholderTextColor={TEXT3}
                    secureTextEntry={!showPass}
                    returnKeyType="done"
                  />
                  <TouchableOpacity onPress={() => setShowPass(!showPass)} activeOpacity={0.7}>
                    <Ionicons
                      name={showPass ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={TEXT3}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Confirm Password */}
            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>CONFIRM PASSWORD</Text>
                <View style={[
                  styles.inputWrap,
                  confirmPass.length > 0 && password !== confirmPass && { borderColor: RED }
                ]}>
                  <Ionicons name="lock-closed-outline" size={16} color={TEXT3} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={confirmPass}
                    onChangeText={setConfirmPass}
                    placeholder="Re-enter password"
                    placeholderTextColor={TEXT3}
                    secureTextEntry={!showConfirm}
                    returnKeyType="done"
                  />
                  <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} activeOpacity={0.7}>
                    <Ionicons
                      name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={TEXT3}
                    />
                  </TouchableOpacity>
                </View>
                {confirmPass.length > 0 && password !== confirmPass && (
                  <Text style={styles.matchError}>Passwords do not match</Text>
                )}
              </View>
            )}

            {/* Forgot Password */}
            {mode === 'login' && (
              <TouchableOpacity
                style={styles.forgotBtn}
                onPress={() => switchMode('reset')}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            )}

            {/* Reset note */}
            {mode === 'reset' && (
              <Text style={styles.resetNote}>
                Enter your email and we'll send you a link to reset your password.
              </Text>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: btnColor }, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.submitBtnText}>{btnLabel}</Text>
              }
            </TouchableOpacity>

            {/* Back to login */}
            {mode === 'reset' && (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => switchMode('login')}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back-outline" size={14} color={TEXT2} />
                <Text style={styles.backBtnText}>Back to Sign In</Text>
              </TouchableOpacity>
            )}

          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            By continuing you agree to our{' '}
            <Text style={{ color: ACCENT }}>Terms</Text>
            {' '}and{' '}
            <Text style={{ color: ACCENT }}>Privacy Policy</Text>
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: DARK },
  content:          { paddingHorizontal: 24, paddingBottom: 40 },

  logoWrap:         { alignItems: 'center', paddingTop: 40, paddingBottom: 32 },
  logoOrb:          { width: 90, height: 90, alignItems: 'center', justifyContent: 'center', marginBottom: 14, position: 'relative' },
  logoRing:         { position: 'absolute', width: 90, height: 90, borderRadius: 45, borderWidth: 1, borderColor: 'rgba(108,99,255,0.4)' },
  logoCircle:       { width: 70, height: 70, borderRadius: 35, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center' },
  logoText:         { fontSize: 30, fontWeight: '700', color: '#fff' },
  appName:          { fontSize: 26, fontWeight: '700', color: TEXT1, marginBottom: 4 },
  appTagline:       { fontSize: 13, color: TEXT2 },

  modeTabs:         { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 3, gap: 3, marginBottom: 20 },
  modeTab:          { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 11 },
  modeTabOn:        { backgroundColor: CARD2 },
  modeTabText:      { fontSize: 14, color: TEXT3 },
  modeTabTextOn:    { color: TEXT1, fontWeight: '600' },

  card:             { backgroundColor: CARD, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: BORDER },

  successBanner:    { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(34,197,94,0.1)', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)' },
  successText:      { fontSize: 13, color: GREEN, flex: 1 },

  errorBanner:      { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)' },
  errorText:        { fontSize: 13, color: RED, flex: 1 },

  field:            { marginBottom: 14 },
  fieldLabel:       { fontSize: 10, color: TEXT2, letterSpacing: 0.8, marginBottom: 8 },
  inputWrap:        { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD2, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, borderWidth: 1, borderColor: BORDER },
  inputIcon:        { marginRight: 10 },
  input:            { flex: 1, fontSize: 14, color: TEXT1 },

  matchError:       { fontSize: 11, color: RED, marginTop: 5, marginLeft: 4 },

  forgotBtn:        { alignSelf: 'flex-end', marginBottom: 16, marginTop: -6 },
  forgotText:       { fontSize: 12, color: ACCENT },

  resetNote:        { fontSize: 13, color: TEXT2, lineHeight: 20, marginBottom: 16 },

  submitBtn:        { borderRadius: 16, paddingVertical: 15, alignItems: 'center', marginTop: 6 },
  submitBtnText:    { color: '#fff', fontSize: 16, fontWeight: '700' },

  backBtn:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 },
  backBtnText:      { fontSize: 13, color: TEXT2 },

  footer:           { textAlign: 'center', fontSize: 11, color: TEXT3, marginTop: 24, lineHeight: 18 },
});