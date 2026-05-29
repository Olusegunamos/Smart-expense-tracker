import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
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
const RED     = '#EF4444';

const CATEGORY_ICONS: Record<string, string> = {
  food:      '🍔',
  transport: '🚗',
  shopping:  '🛍️',
  bills:     '⚡',
  health:    '💊',
  fun:       '🎮',
  home:      '🏠',
  income:    '💰',
  other:     '💸',
};

const CATEGORY_COLORS: Record<string, string> = {
  food:      'rgba(239,68,68,0.15)',
  transport: 'rgba(78,205,196,0.15)',
  shopping:  'rgba(108,99,255,0.15)',
  bills:     'rgba(249,115,22,0.15)',
  health:    'rgba(34,197,94,0.12)',
  fun:       'rgba(255,217,61,0.15)',
  home:      'rgba(255,107,107,0.15)',
  income:    'rgba(34,197,94,0.12)',
  other:     'rgba(136,146,164,0.15)',
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatAmount(n: number) {
  return '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) {
    return 'Today, ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (d.toDateString() === yesterday.toDateString()) {
    return 'Yesterday, ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

export default function HomeScreen() {
  const router                                      = useRouter();
  const { user }                                    = useAuth();
  const { expenses, totalSpent, totalIncome, balance } = useExpenses();
  const [refreshing, setRefreshing]                 = useState(false);

  const saved  = totalIncome * 0.115;
  const recent = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const displayName = user?.displayName
    ?? user?.email?.split('@')[0]
    ?? 'Kred';

  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={ACCENT}
            colors={[ACCENT]}
          />
        }
      >
        {/* Top Bar */}
        <View style={styles.topbar}>
          <View>
            <Text style={styles.greeting}>{getGreeting()} 👋</Text>
            <Text style={styles.userName}>{displayName}</Text>
          </View>
          <TouchableOpacity
            style={styles.avatar}
            onPress={() => router.push('/(tabs)/profile' as any)}
            activeOpacity={0.8}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.glowTopRight} />
          <View style={styles.glowBottomLeft} />
          <Text style={styles.balLabel}>TOTAL BALANCE</Text>
          <Text style={styles.balAmount}>{formatAmount(balance)}</Text>
          <View style={styles.balRow}>
            <View style={styles.balPill}>
              <Text style={styles.pillLabel}>Income</Text>
              <Text style={[styles.pillValue, { color: GREEN }]}>
                +{formatAmount(totalIncome)}
              </Text>
            </View>
            <View style={styles.balPill}>
              <Text style={styles.pillLabel}>Expenses</Text>
              <Text style={[styles.pillValue, { color: RED }]}>
                -{formatAmount(totalSpent)}
              </Text>
            </View>
            <View style={styles.balPill}>
              <Text style={styles.pillLabel}>Saved</Text>
              <Text style={[styles.pillValue, { color: ACCENT4 }]}>
                {formatAmount(saved)}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { label: 'Add',      icon: 'add-circle-outline',  color: ACCENT,   bg: 'rgba(108,99,255,0.15)',  route: '/(tabs)/add'      },
            { label: 'Insights', icon: 'pie-chart-outline',   color: ACCENT4,  bg: 'rgba(78,205,196,0.15)',  route: '/(tabs)/insights' },
            { label: 'History',  icon: 'time-outline',        color: ACCENT2,  bg: 'rgba(255,107,107,0.15)', route: '/(tabs)/history'  },
            { label: 'Profile',  icon: 'person-outline',      color: '#FFD93D',bg: 'rgba(255,217,61,0.15)',  route: '/(tabs)/profile'  },
          ].map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.quickBtn}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.75}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Recent</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/history' as any)}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {recent.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💸</Text>
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptySub}>
              Tap the + button below to add your first expense
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/(tabs)/add' as any)}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyBtnText}>Add Expense</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.txnList}>
            {recent.map((exp, i) => (
              <View key={exp.id ?? i} style={styles.txn}>
                <View style={[
                  styles.txnIcon,
                  { backgroundColor: CATEGORY_COLORS[exp.category] ?? CATEGORY_COLORS.other }
                ]}>
                  <Text style={{ fontSize: 18 }}>
                    {CATEGORY_ICONS[exp.category] ?? '💸'}
                  </Text>
                </View>
                <View style={styles.txnInfo}>
                  <Text style={styles.txnName}>{exp.note || exp.category}</Text>
                  <Text style={styles.txnDate}>{formatDate(exp.date)}</Text>
                </View>
                <Text style={[
                  styles.txnAmount,
                  { color: exp.type === 'income' ? GREEN : RED }
                ]}>
                  {exp.type === 'income' ? '+' : '-'}{formatAmount(exp.amount)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: DARK },
  scroll:         { flex: 1 },
  content:        { paddingHorizontal: 16, paddingBottom: 30 },

  topbar:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 10 },
  greeting:       { fontSize: 12, color: TEXT2 },
  userName:       { fontSize: 22, fontWeight: '700', color: TEXT1, marginTop: 2 },
  avatar:         { width: 40, height: 40, borderRadius: 20, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center' },
  avatarText:     { color: '#fff', fontSize: 16, fontWeight: '700' },

  balanceCard:    { backgroundColor: CARD2, borderRadius: 24, padding: 22, borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)', marginBottom: 20, overflow: 'hidden', position: 'relative' },
  glowTopRight:   { position: 'absolute', top: -40, right: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(108,99,255,0.12)' },
  glowBottomLeft: { position: 'absolute', bottom: -30, left: 20, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(78,205,196,0.08)' },
  balLabel:       { fontSize: 10, color: TEXT2, letterSpacing: 1.2, marginBottom: 6 },
  balAmount:      { fontSize: 34, fontWeight: '700', color: TEXT1, marginBottom: 16 },
  balRow:         { flexDirection: 'row', gap: 8 },
  balPill:        { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: BORDER },
  pillLabel:      { fontSize: 9, color: TEXT2, marginBottom: 2 },
  pillValue:      { fontSize: 12, fontWeight: '600' },

  sectionHead:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle:   { fontSize: 15, fontWeight: '700', color: TEXT1, marginBottom: 12 },
  seeAll:         { fontSize: 12, color: ACCENT },

  quickGrid:      { flexDirection: 'row', gap: 8, marginBottom: 24 },
  quickBtn:       { flex: 1, backgroundColor: CARD, borderRadius: 16, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  quickIcon:      { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  quickLabel:     { fontSize: 9, color: TEXT2 },

  txnList:        { gap: 8 },
  txn:            { backgroundColor: CARD, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: BORDER },
  txnIcon:        { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  txnInfo:        { flex: 1 },
  txnName:        { fontSize: 14, fontWeight: '500', color: TEXT1, marginBottom: 2, textTransform: 'capitalize' },
  txnDate:        { fontSize: 11, color: TEXT2 },
  txnAmount:      { fontSize: 14, fontWeight: '600' },

  empty:          { alignItems: 'center', paddingVertical: 50 },
  emptyIcon:      { fontSize: 52, marginBottom: 14, opacity: 0.4 },
  emptyTitle:     { fontSize: 17, fontWeight: '700', color: TEXT2, marginBottom: 8 },
  emptySub:       { fontSize: 13, color: TEXT3, textAlign: 'center', lineHeight: 20, marginBottom: 24, paddingHorizontal: 20 },
  emptyBtn:       { backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28 },
  emptyBtnText:   { color: '#fff', fontSize: 14, fontWeight: '600' },
});