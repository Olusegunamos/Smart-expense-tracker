import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../../context/ExpenseContext';

const DARK    = '#0A0F1E';
const CARD    = '#111827';
const ACCENT  = '#6C63FF';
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

const FILTERS = ['All', 'Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Fun', 'Income'];

function formatAmount(n: number) {
  return '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

function groupByMonth(expenses: any[]) {
  const groups: Record<string, any[]> = {};
  expenses.forEach((e) => {
    const d = new Date(e.date);
    const key = d.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });
  return groups;
}

export default function HistoryScreen() {
  const router                          = useRouter();
  const { expenses, deleteExpense }     = useExpenses();

  const [filter, setFilter]             = useState('All');
  const [search, setSearch]             = useState('');
  const [showSearch, setShowSearch]     = useState(false);

  const filtered = useMemo(() => {
    let list = [...expenses].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    if (filter !== 'All') {
      list = list.filter((e) => e.category?.toLowerCase() === filter.toLowerCase());
    }
    if (search.trim()) {
      list = list.filter((e) =>
        e.note?.toLowerCase().includes(search.toLowerCase()) ||
        e.category?.toLowerCase().includes(search.toLowerCase())
      );
    }
    return list;
  }, [expenses, filter, search]);

  const grouped = useMemo(() => groupByMonth(filtered), [filtered]);

  const totalFiltered = filtered
    .filter((e) => e.type !== 'income')
    .reduce((s: number, e: any) => s + e.amount, 0);

  const handleDelete = (id: string) => {
    deleteExpense(id);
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
          <View>
            <Text style={styles.subtitle}>All records</Text>
            <Text style={styles.title}>History</Text>
          </View>
          <TouchableOpacity
            style={styles.searchToggle}
            onPress={() => { setShowSearch(!showSearch); setSearch(''); }}
            activeOpacity={0.75}
          >
            <Ionicons
              name={showSearch ? 'close-outline' : 'search-outline'}
              size={20}
              color={TEXT2}
            />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        {showSearch && (
          <View style={styles.searchWrap}>
            <Ionicons name="search-outline" size={16} color={TEXT3} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search transactions..."
              placeholderTextColor={TEXT3}
              autoFocus
              returnKeyType="search"
            />
          </View>
        )}

        {/* Summary Card */}
        {filtered.length > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Transactions</Text>
              <Text style={styles.summaryVal}>{filtered.length}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Spent</Text>
              <Text style={[styles.summaryVal, { color: RED }]}>{formatAmount(totalFiltered)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Avg / txn</Text>
              <Text style={styles.summaryVal}>
                {formatAmount(
                  filtered.filter(e => e.type !== 'income').length > 0
                    ? totalFiltered / filtered.filter(e => e.type !== 'income').length
                    : 0
                )}
              </Text>
            </View>
          </View>
        )}

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={{ paddingRight: 8 }}
        >
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipOn]}
              onPress={() => setFilter(f)}
              activeOpacity={0.75}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextOn]}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Empty State */}
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🗂️</Text>
            <Text style={styles.emptyTitle}>
              {search ? 'No results found' : 'No transactions yet'}
            </Text>
            <Text style={styles.emptySub}>
              {search
                ? `No transactions match "${search}"`
                : 'Your expense history will appear here once you start adding expenses.'}
            </Text>
            {!search && (
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => router.push('/(tabs)/add' as any)}
                activeOpacity={0.8}
              >
                <Text style={styles.emptyBtnText}>Add First Expense</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Grouped Transaction List */}
        {Object.entries(grouped).map(([month, txns]) => {
          const monthSpent = txns
            .filter((e) => e.type !== 'income')
            .reduce((s, e) => s + e.amount, 0);

          return (
            <View key={month}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthLabel}>{month}</Text>
                <Text style={[styles.monthTotal, { color: RED }]}>
                  -{formatAmount(monthSpent)}
                </Text>
              </View>

              <View style={styles.txnList}>
                {txns.map((exp, i) => (
                  <TouchableOpacity
                    key={exp.id ?? i}
                    style={styles.txn}
                    onLongPress={() => handleDelete(exp.id)}
                    activeOpacity={0.85}
                  >
                    <View style={[
                      styles.txnIcon,
                      { backgroundColor: CATEGORY_COLORS[exp.category] ?? CATEGORY_COLORS.other }
                    ]}>
                      <Text style={{ fontSize: 18 }}>
                        {CATEGORY_ICONS[exp.category] ?? '💸'}
                      </Text>
                    </View>

                    <View style={styles.txnInfo}>
                      <Text style={styles.txnName} numberOfLines={1}>
                        {exp.note || exp.category}
                      </Text>
                      <View style={styles.txnMeta}>
                        <Text style={styles.txnCat}>{exp.category}</Text>
                        <Text style={styles.txnDot}>·</Text>
                        <Text style={styles.txnDate}>{formatDate(exp.date)}</Text>
                      </View>
                    </View>

                    <View style={styles.txnRight}>
                      <Text style={[
                        styles.txnAmount,
                        { color: exp.type === 'income' ? GREEN : RED }
                      ]}>
                        {exp.type === 'income' ? '+' : '-'}{formatAmount(exp.amount)}
                      </Text>
                      <Text style={styles.txnType}>{exp.type}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: DARK },
  scroll:          { flex: 1 },
  content:         { paddingHorizontal: 16, paddingBottom: 30 },

  topbar:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 10 },
  subtitle:        { fontSize: 12, color: TEXT2 },
  title:           { fontSize: 22, fontWeight: '700', color: TEXT1, marginTop: 2 },
  searchToggle:    { backgroundColor: CARD, borderWidth: 1, borderColor: BORDER, borderRadius: 10, padding: 9 },

  searchWrap:      { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, borderColor: BORDER, marginBottom: 14 },
  searchInput:     { flex: 1, fontSize: 14, color: TEXT1 },

  summaryCard:     { flexDirection: 'row', backgroundColor: CARD, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: BORDER, marginBottom: 14 },
  summaryItem:     { flex: 1, alignItems: 'center' },
  summaryLabel:    { fontSize: 10, color: TEXT3, marginBottom: 4 },
  summaryVal:      { fontSize: 14, fontWeight: '700', color: TEXT1 },
  summaryDivider:  { width: 1, backgroundColor: BORDER, marginHorizontal: 4 },

  filterScroll:    { marginBottom: 16 },
  filterChip:      { backgroundColor: CARD, borderWidth: 1, borderColor: BORDER, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, marginRight: 8 },
  filterChipOn:    { backgroundColor: ACCENT, borderColor: ACCENT },
  filterText:      { fontSize: 12, color: TEXT2 },
  filterTextOn:    { color: '#fff', fontWeight: '600' },

  empty:           { alignItems: 'center', paddingVertical: 60 },
  emptyIcon:       { fontSize: 52, marginBottom: 14, opacity: 0.4 },
  emptyTitle:      { fontSize: 17, fontWeight: '700', color: TEXT2, marginBottom: 8 },
  emptySub:        { fontSize: 13, color: TEXT3, textAlign: 'center', lineHeight: 20, marginBottom: 24, paddingHorizontal: 20 },
  emptyBtn:        { backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 28 },
  emptyBtnText:    { color: '#fff', fontSize: 14, fontWeight: '600' },

  monthHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10, paddingHorizontal: 4 },
  monthLabel:      { fontSize: 11, color: TEXT3, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  monthTotal:      { fontSize: 12, fontWeight: '600' },

  txnList:         { gap: 8 },
  txn:             { backgroundColor: CARD, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: BORDER },
  txnIcon:         { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  txnInfo:         { flex: 1 },
  txnName:         { fontSize: 14, fontWeight: '500', color: TEXT1, marginBottom: 3, textTransform: 'capitalize' },
  txnMeta:         { flexDirection: 'row', alignItems: 'center', gap: 4 },
  txnCat:          { fontSize: 10, color: TEXT3, textTransform: 'capitalize' },
  txnDot:          { fontSize: 10, color: TEXT3 },
  txnDate:         { fontSize: 10, color: TEXT3 },
  txnRight:        { alignItems: 'flex-end' },
  txnAmount:       { fontSize: 14, fontWeight: '600' },
  txnType:         { fontSize: 9, color: TEXT3, textTransform: 'capitalize', marginTop: 2 },
});