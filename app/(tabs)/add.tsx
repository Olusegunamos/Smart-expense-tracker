import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform, ScrollView,
  StatusBar,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../../context/ExpenseContext';

const DARK    = '#0A0F1E';
const CARD    = '#111827';
const CARD2   = '#151E2D';
const ACCENT  = '#6C63FF';
const ACCENT2 = '#FF6B6B';
const ACCENT4 = '#4ECDC4';
const TEXT1   = '#F0F4FF';
const TEXT2   = '#8892A4';
const TEXT3   = '#5A6478';
const BORDER  = 'rgba(255,255,255,0.07)';
const GREEN   = '#22C55E';

const CATEGORIES = [
  { key: 'food',      label: 'Food',      icon: '🍔' },
  { key: 'transport', label: 'Transport', icon: '🚗' },
  { key: 'shopping',  label: 'Shopping',  icon: '🛍️' },
  { key: 'bills',     label: 'Bills',     icon: '⚡' },
  { key: 'health',    label: 'Health',    icon: '💊' },
  { key: 'fun',       label: 'Fun',       icon: '🎮' },
  { key: 'home',      label: 'Home',      icon: '🏠' },
  { key: 'other',     label: 'Other',     icon: '💸' },
];

const TABS = ['Expense', 'Income', 'Transfer'] as const;
type TabType = typeof TABS[number];

const CURRENCIES = ['₦ NGN', '$ USD', '€ EUR'];

function formatDisplay(val: string) {
  const num = parseFloat(val);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function AddScreen() {
  const router                          = useRouter();
  const { addExpense }                  = useExpenses();

  const [activeTab, setActiveTab]       = useState<TabType>('Expense');
  const [amount, setAmount]             = useState('');
  const [category, setCategory]         = useState('food');
  const [note, setNote]                 = useState('');
  const [currency, setCurrency]         = useState('₦ NGN');
  const [date]                          = useState(
    new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })
  );

  const accentColor = activeTab === 'Income' ? GREEN : activeTab === 'Transfer' ? ACCENT4 : ACCENT;

  const handleSave = async () => {
    const num = parseFloat(amount);
    if (!amount || isNaN(num) || num <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    const entry = {
      amount:   num,
      category: activeTab === 'Income' ? 'income' : category,
      note:     note.trim(),
      type:     activeTab.toLowerCase(),
      date:     new Date().toISOString(),
      currency,
    };
    await addExpense(entry);
    setAmount('');
    setNote('');
    setCategory('food');
    Alert.alert('Saved! ✓', `${activeTab} of ${currency.split(' ')[0]}${formatDisplay(amount)} recorded.`, [
      { text: 'Add Another' },
      { text: 'Go Home', onPress: () => router.push('/(tabs)' as any) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.topbar}>
            <View>
              <Text style={styles.subtitle}>New entry</Text>
              <Text style={styles.title}>Add {activeTab}</Text>
            </View>
          </View>

          {/* Type Tabs */}
          <View style={styles.tabRow}>
            {TABS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tabBtn, activeTab === t && { backgroundColor: CARD2, borderColor: accentColor }]}
                onPress={() => setActiveTab(t)}
                activeOpacity={0.75}
              >
                <Text style={[styles.tabText, activeTab === t && { color: accentColor, fontWeight: '600' }]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Amount Input */}
          <View style={styles.amountWrap}>
            <Text style={styles.amountLabel}>Enter amount</Text>
            <View style={styles.amountRow}>
              <Text style={[styles.currSymbol, { color: accentColor }]}>
                {currency.split(' ')[0]}
              </Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={TEXT3}
                keyboardType="decimal-pad"
                returnKeyType="done"
                maxLength={12}
              />
            </View>
            <View style={[styles.amountUnderline, { backgroundColor: accentColor }]} />
          </View>

          {/* Currency Selector */}
          <View style={styles.currRow}>
            {CURRENCIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.currChip, currency === c && { backgroundColor: accentColor, borderColor: accentColor }]}
                onPress={() => setCurrency(c)}
                activeOpacity={0.75}
              >
                <Text style={[styles.currText, currency === c && { color: '#fff' }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Category */}
          {activeTab !== 'Income' && (
            <>
              <Text style={styles.fieldLabel}>CATEGORY</Text>
              <View style={styles.catGrid}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.catChip,
                      category === cat.key && {
                        borderColor: accentColor,
                        backgroundColor: `${accentColor}22`,
                      }
                    ]}
                    onPress={() => setCategory(cat.key)}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.catIcon}>{cat.icon}</Text>
                    <Text style={[
                      styles.catLabel,
                      category === cat.key && { color: TEXT1 }
                    ]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* Note */}
          <Text style={styles.fieldLabel}>NOTE (optional)</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="create-outline" size={16} color={TEXT3} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.textInput}
              value={note}
              onChangeText={setNote}
              placeholder="What was this for?"
              placeholderTextColor={TEXT3}
              returnKeyType="done"
              maxLength={80}
            />
          </View>

          {/* Date */}
          <Text style={styles.fieldLabel}>DATE</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="calendar-outline" size={16} color={TEXT3} style={{ marginRight: 8 }} />
            <Text style={styles.dateText}>{date}</Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: accentColor }]}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
            <Text style={styles.saveBtnText}>Save {activeTab}</Text>
          </TouchableOpacity>

          {/* Quick Amount Buttons */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>QUICK AMOUNTS</Text>
          <View style={styles.quickAmounts}>
            {['500', '1000', '2000', '5000', '10000', '20000'].map((q) => (
              <TouchableOpacity
                key={q}
                style={styles.quickAmt}
                onPress={() => setAmount(q)}
                activeOpacity={0.75}
              >
                <Text style={styles.quickAmtText}>₦{parseInt(q).toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: DARK },
  scroll:          { flex: 1 },
  content:         { paddingHorizontal: 16, paddingBottom: 40 },

  topbar:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 10 },
  subtitle:        { fontSize: 12, color: TEXT2 },
  title:           { fontSize: 22, fontWeight: '700', color: TEXT1, marginTop: 2 },

  tabRow:          { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 3, gap: 3, marginBottom: 24 },
  tabBtn:          { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 11, borderWidth: 1, borderColor: 'transparent' },
  tabText:         { fontSize: 13, color: TEXT3 },

  amountWrap:      { alignItems: 'center', marginBottom: 16 },
  amountLabel:     { fontSize: 12, color: TEXT2, marginBottom: 10 },
  amountRow:       { flexDirection: 'row', alignItems: 'center', gap: 6 },
  currSymbol:      { fontSize: 32, fontWeight: '700' },
  amountInput:     { fontSize: 44, fontWeight: '700', color: TEXT1, minWidth: 120, textAlign: 'center' },
  amountUnderline: { height: 2, width: 160, borderRadius: 2, marginTop: 6, opacity: 0.6 },

  currRow:         { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  currChip:        { backgroundColor: CARD, borderWidth: 1, borderColor: BORDER, borderRadius: 20, paddingVertical: 5, paddingHorizontal: 14 },
  currText:        { fontSize: 12, color: TEXT2 },

  fieldLabel:      { fontSize: 10, color: TEXT2, letterSpacing: 0.8, marginBottom: 10 },

  catGrid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  catChip:         { width: '22%', backgroundColor: CARD, borderRadius: 14, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  catIcon:         { fontSize: 20, marginBottom: 4 },
  catLabel:        { fontSize: 9, color: TEXT2 },

  inputWrap:       { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, borderWidth: 1, borderColor: BORDER, marginBottom: 16 },
  textInput:       { flex: 1, fontSize: 14, color: TEXT1, fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif' },
  dateText:        { fontSize: 14, color: TEXT1 },

  saveBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, paddingVertical: 16, marginTop: 8 },
  saveBtnText:     { color: '#fff', fontSize: 16, fontWeight: '700' },

  quickAmounts:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickAmt:        { backgroundColor: CARD, borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12, borderWidth: 1, borderColor: BORDER },
  quickAmtText:    { fontSize: 12, color: TEXT2 },
});