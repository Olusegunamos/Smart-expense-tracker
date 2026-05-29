import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../context/ExpenseContext';

const DARK    = '#0A0F1E';
const CARD    = '#111827';
const CARD2   = '#151E2D';
const ACCENT  = '#6C63FF';
const TEXT1   = '#F0F4FF';
const TEXT2   = '#8892A4';
const TEXT3   = '#5A6478';
const BORDER  = 'rgba(255,255,255,0.07)';
const GREEN   = '#22C55E';
const RED     = '#EF4444';
const ORANGE  = '#F97316';

const CATEGORIES = [
  { key: 'food',      label: 'Food & Dining',  icon: '🍔', color: '#6C63FF' },
  { key: 'transport', label: 'Transport',       icon: '🚗', color: '#4ECDC4' },
  { key: 'shopping',  label: 'Shopping',        icon: '🛍️', color: '#FF6B6B' },
  { key: 'bills',     label: 'Bills',           icon: '⚡', color: '#F97316' },
  { key: 'health',    label: 'Health',          icon: '💊', color: '#22C55E' },
  { key: 'fun',       label: 'Entertainment',   icon: '🎮', color: '#FFD93D' },
  { key: 'home',      label: 'Home',            icon: '🏠', color: '#8B5CF6' },
  { key: 'other',     label: 'Other',           icon: '💸', color: '#5A6478' },
];

function formatAmount(n: number) {
  return '₦' + n.toLocaleString('en-NG');
}

export default function BudgetSettingsScreen() {
  const router                        = useRouter();
  const { budgetLimits, updateBudget, expenses } = useExpenses();
  const [saving, setSaving]           = useState(false);
  const [limits, setLimits]           = useState<Record<string, string>>({
    food:      String(budgetLimits.food),
    transport: String(budgetLimits.transport),
    shopping:  String(budgetLimits.shopping),
    bills:     String(budgetLimits.bills),
    health:    String(budgetLimits.health),
    fun:       String(budgetLimits.fun),
    home:      String(budgetLimits.home),
    other:     String(budgetLimits.other),
  });

  // Current month spending per category
  const now = new Date();
  const catSpent: Record<string, number> = {};
  expenses
    .filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() &&
             d.getFullYear() === now.getFullYear() &&
             e.type !== 'income';
    })
    .forEach((e) => {
      catSpent[e.category] = (catSpent[e.category] ?? 0) + e.amount;
    });

  const handleSave = async () => {
    const parsed: any = {};
    for (const key of Object.keys(limits)) {
      const val = parseFloat(limits[key]);
      if (isNaN(val) || val < 0) {
        Alert.alert('Invalid Amount', `Please enter a valid limit for ${key}.`);
        return;
      }
      parsed[key] = val;
    }
    setSaving(true);
    await updateBudget(parsed);
    setSaving(false);
    Alert.alert('Saved! ✓', 'Your budget limits have been updated.', [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* Header */}
        <View style={styles.topbar}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={20} color={TEXT1} />
          </TouchableOpacity>
          <View style={styles.topbarCenter}>
            <Text style={styles.subtitle}>Monthly</Text>
            <Text style={styles.title}>Budget Limits</Text>
          </View>
          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.saveBtnText}>Save</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={16} color={ACCENT} />
          <Text style={styles.infoText}>
            Set monthly spending limits per category. You'll see progress bars when you're close to your limit.
          </Text>
        </View>

        {/* Category Limits */}
        <View style={styles.card}>
          {CATEGORIES.map((cat, i) => {
            const spent    = catSpent[cat.key] ?? 0;
            const limit    = parseFloat(limits[cat.key]) || 0;
            const pct      = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
            const overBudget = spent > limit && limit > 0;
            const nearLimit  = pct >= 80 && !overBudget;

            return (
              <View
                key={cat.key}
                style={[styles.catItem, i < CATEGORIES.length - 1 && styles.catBorder]}
              >
                {/* Category Header */}
                <View style={styles.catHeader}>
                  <View style={[styles.catIcon, { backgroundColor: `${cat.color}22` }]}>
                    <Text style={{ fontSize: 16 }}>{cat.icon}</Text>
                  </View>
                  <View style={styles.catInfo}>
                    <Text style={styles.catLabel}>{cat.label}</Text>
                    <Text style={[
                      styles.catSpent,
                      overBudget && { color: RED },
                      nearLimit  && { color: ORANGE },
                    ]}>
                      {formatAmount(spent)} spent this month
                    </Text>
                  </View>
                  {overBudget && (
                    <Ionicons name="warning" size={16} color={RED} />
                  )}
                  {nearLimit && (
                    <Ionicons name="warning" size={16} color={ORANGE} />
                  )}
                </View>

                {/* Progress Bar */}
                {limit > 0 && (
                  <View style={styles.progressBg}>
                    <View style={[
                      styles.progressFill,
                      {
                        width:           `${pct}%` as any,
                        backgroundColor: overBudget ? RED : nearLimit ? ORANGE : cat.color,
                      }
                    ]} />
                  </View>
                )}

                {/* Limit Input */}
                <View style={styles.inputRow}>
                  <Text style={styles.inputPrefix}>₦</Text>
                  <TextInput
                    style={styles.limitInput}
                    value={limits[cat.key]}
                    onChangeText={(val) => setLimits({ ...limits, [cat.key]: val })}
                    placeholder="Set limit"
                    placeholderTextColor={TEXT3}
                    keyboardType="numeric"
                    returnKeyType="done"
                  />
                  <Text style={styles.inputSuffix}>/month</Text>
                </View>

                {/* Status */}
                {limit > 0 && (
                  <Text style={[
                    styles.statusText,
                    overBudget && { color: RED },
                    nearLimit  && { color: ORANGE },
                    !overBudget && !nearLimit && { color: GREEN },
                  ]}>
                    {overBudget
                      ? `⚠️ Over by ${formatAmount(spent - limit)}`
                      : nearLimit
                      ? `⚠️ ${formatAmount(limit - spent)} remaining`
                      : `✓ ${formatAmount(limit - spent)} remaining`
                    }
                  </Text>
                )}
              </View>
            );
          })}
        </View>

        {/* Save Button at bottom */}
        <TouchableOpacity
          style={[styles.bottomSaveBtn, saving && { opacity: 0.7 }]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <>
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <Text style={styles.bottomSaveBtnText}>Save Budget Limits</Text>
              </>
          }
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: DARK },
  scroll:           { flex: 1 },
  content:          { paddingHorizontal: 16, paddingBottom: 40 },

  topbar:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 16 },
  backBtn:          { padding: 8, backgroundColor: CARD, borderRadius: 10, borderWidth: 1, borderColor: BORDER },
  topbarCenter:     { flex: 1, alignItems: 'center' },
  subtitle:         { fontSize: 11, color: TEXT2 },
  title:            { fontSize: 18, fontWeight: '700', color: TEXT1 },
  saveBtn:          { backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 16 },
  saveBtnText:      { color: '#fff', fontSize: 13, fontWeight: '700' },

  infoBanner:       { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: 'rgba(108,99,255,0.1)', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: 'rgba(108,99,255,0.2)', marginBottom: 16 },
  infoText:         { fontSize: 12, color: TEXT2, flex: 1, lineHeight: 18 },

  card:             { backgroundColor: CARD, borderRadius: 20, borderWidth: 1, borderColor: BORDER, overflow: 'hidden', marginBottom: 16 },

  catItem:          { padding: 16 },
  catBorder:        { borderBottomWidth: 1, borderBottomColor: BORDER },
  catHeader:        { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  catIcon:          { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  catInfo:          { flex: 1 },
  catLabel:         { fontSize: 14, fontWeight: '500', color: TEXT1, marginBottom: 2 },
  catSpent:         { fontSize: 11, color: TEXT3 },

  progressBg:       { height: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  progressFill:     { height: '100%', borderRadius: 4 },

  inputRow:         { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: BORDER, gap: 6 },
  inputPrefix:      { fontSize: 15, fontWeight: '700', color: ACCENT },
  limitInput:       { flex: 1, fontSize: 15, color: TEXT1, fontWeight: '500' },
  inputSuffix:      { fontSize: 11, color: TEXT3 },

  statusText:       { fontSize: 11, marginTop: 8, fontWeight: '500' },

  bottomSaveBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: ACCENT, borderRadius: 16, paddingVertical: 16, marginTop: 8 },
  bottomSaveBtnText:{ color: '#fff', fontSize: 16, fontWeight: '700' },
});