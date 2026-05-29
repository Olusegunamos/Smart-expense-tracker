import { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '../../context/ExpenseContext';
const { expenses, budgetLimits } = useExpenses();
const { width } = Dimensions.get('window');

const DARK    = '#0A0F1E';
const CARD    = '#111827';
const ACCENT  = '#6C63FF';
const ACCENT4 = '#4ECDC4';
const ACCENT3 = '#FFD93D';
const TEXT1   = '#F0F4FF';
const TEXT2   = '#8892A4';
const TEXT3   = '#5A6478';
const BORDER  = 'rgba(255,255,255,0.07)';
const GREEN   = '#22C55E';
const RED     = '#EF4444';
const ORANGE  = '#F97316';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CATEGORY_COLORS: Record<string, string> = {
  food:      '#6C63FF',
  transport: '#4ECDC4',
  shopping:  '#FF6B6B',
  bills:     '#F97316',
  health:    '#22C55E',
  fun:       '#FFD93D',
  home:      '#8B5CF6',
  other:     '#5A6478',
};

function formatAmount(n: number) {
  if (n >= 1000000) return '₦' + (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000)    return '₦' + (n / 1000).toFixed(0) + 'K';
  return '₦' + n.toLocaleString();
}

export default function InsightsScreen() {
  const now                             = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const { expenses }                    = useExpenses();

  const monthExpenses = expenses.filter((e: any) => {
    const d = new Date(e.date);
    return d.getMonth() === selectedMonth && e.type !== 'income';
  });

  const totalSpent  = monthExpenses.reduce((s: number, e: any) => s + e.amount, 0);
  const monthIncome = expenses
    .filter((e: any) => new Date(e.date).getMonth() === selectedMonth && e.type === 'income')
    .reduce((s: number, e: any) => s + e.amount, 0);

  // Category breakdown
  const catMap: Record<string, number> = {};
  monthExpenses.forEach((e: any) => {
    catMap[e.category] = (catMap[e.category] ?? 0) + e.amount;
  });

  const catData = Object.entries(catMap)
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount]) => ({
      name,
      amount,
      color:           CATEGORY_COLORS[name] ?? '#5A6478',
      legendFontColor: TEXT2,
      legendFontSize:  12,
      population:      amount,
    }));

  // Monthly bar data — last 6 months
  const barData = Array.from({ length: 6 }, (_, i) => {
    const mIdx = (selectedMonth - 5 + i + 12) % 12;
    const spent = expenses
      .filter((e: any) => new Date(e.date).getMonth() === mIdx && e.type !== 'income')
      .reduce((s: number, e: any) => s + e.amount, 0);
    return { month: MONTHS[mIdx], spent };
  });
  const maxBar = Math.max(...barData.map(b => b.spent), 1);

  const prevMonthIdx = (selectedMonth - 1 + 12) % 12;
  const prevSpent    = expenses
    .filter((e: any) => new Date(e.date).getMonth() === prevMonthIdx && e.type !== 'income')
    .reduce((s: number, e: any) => s + e.amount, 0);
  const spentDiff    = prevSpent > 0
    ? Math.round(((totalSpent - prevSpent) / prevSpent) * 100)
    : 0;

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
            <Text style={styles.subtitle}>Overview</Text>
            <Text style={styles.title}>Analytics</Text>
          </View>
        </View>

        {/* Month Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.monthScroll}
          contentContainerStyle={{ paddingRight: 8 }}
        >
          {MONTHS.map((m, i) => (
            <TouchableOpacity
              key={m}
              style={[styles.monthChip, selectedMonth === i && styles.monthChipOn]}
              onPress={() => setSelectedMonth(i)}
              activeOpacity={0.75}
            >
              <Text style={[styles.monthChipText, selectedMonth === i && styles.monthChipTextOn]}>
                {m}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Stat Cards */}
        <View style={styles.statRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>SPENT</Text>
            <Text style={[styles.statVal, { color: RED }]}>{formatAmount(totalSpent)}</Text>
            <Text style={[styles.statSub, { color: spentDiff > 0 ? RED : GREEN }]}>
              {spentDiff > 0 ? '↑' : '↓'} {Math.abs(spentDiff)}% vs last month
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>INCOME</Text>
            <Text style={[styles.statVal, { color: GREEN }]}>{formatAmount(monthIncome)}</Text>
            <Text style={[styles.statSub, { color: TEXT3 }]}>This month</Text>
          </View>
        </View>

        {/* Bar Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Monthly spending trend</Text>
          <View style={styles.barsWrap}>
            {barData.map((b, i) => {
              const isActive = b.month === MONTHS[selectedMonth];
              const pct      = maxBar > 0 ? (b.spent / maxBar) * 100 : 0;
              return (
                <View key={i} style={styles.barCol}>
                  <Text style={styles.barAmt}>
                    {b.spent > 0 ? formatAmount(b.spent) : ''}
                  </Text>
                  <View style={styles.barBg}>
                    <View style={[
                      styles.barFill,
                      {
                        height: `${Math.max(pct, 4)}%` as any,
                        backgroundColor: isActive ? ACCENT : 'rgba(108,99,255,0.3)',
                      }
                    ]} />
                  </View>
                  <Text style={[styles.barLbl, isActive && { color: ACCENT }]}>
                    {b.month}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Pie Chart */}
        {catData.length > 0 ? (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Spending by category</Text>
            <PieChart
              data={catData}
              width={width - 64}
              height={180}
              chartConfig={{
                color: (opacity = 1) => `rgba(240,244,255,${opacity})`,
                backgroundColor: CARD,
                backgroundGradientFrom: CARD,
                backgroundGradientTo: CARD,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="10"
              hasLegend={true}
            />
          </View>
        ) : (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Spending by category</Text>
            <View style={styles.emptyChart}>
              <Text style={styles.emptyIcon}>📊</Text>
              <Text style={styles.emptyText}>No data for {MONTHS[selectedMonth]}</Text>
            </View>
          </View>
        )}

        {/* Category Breakdown List */}
        {catData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Category breakdown</Text>
            <View style={{ gap: 12 }}>
              {catData.map((cat) => {
                const pct = totalSpent > 0 ? Math.round((cat.amount / totalSpent) * 100) : 0;
                return (
                  <View key={cat.name}>
                    <View style={styles.catRow}>
                      <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                      <Text style={styles.catName}>{cat.name}</Text>
                      <Text style={styles.catPct}>{pct}%</Text>
                      <Text style={styles.catAmt}>{formatAmount(cat.amount)}</Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View style={[
                        styles.progressFill,
                        { width: `${pct}%` as any, backgroundColor: cat.color }
                      ]} />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Budget Progress */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Budget limits</Text>
          {[
            { label: '🍔 Food & Dining', spent: catMap.food ?? 0,      limit: budgetLimits.food,  color: ACCENT  },
            { label: '🚗 Transport',     spent: catMap.transport ?? 0,  limit: budgetLimits.transport,  color: ACCENT4 },
            { label: '🎮 Entertainment', spent: catMap.fun ?? 0,        limit: budgetLimits.fun,  color: ORANGE  },
          ].map((b) => {
            const pct        = Math.min(Math.round((b.spent / b.limit) * 100), 100);
            const overBudget = b.spent > b.limit;
            return (
              <View key={b.label} style={styles.budgetItem}>
                <View style={styles.budgetTop}>
                  <Text style={styles.budgetLabel}>{b.label}</Text>
                  <Text style={[styles.budgetPct, { color: overBudget ? RED : b.color }]}>
                    {pct}%
                  </Text>
                </View>
                <View style={styles.progressBg}>
                  <View style={[
                    styles.progressFill,
                    {
                      width: `${pct}%` as any,
                      backgroundColor: overBudget ? RED : b.color,
                    }
                  ]} />
                </View>
                <View style={styles.budgetBot}>
                  <Text style={styles.budgetSub}>{formatAmount(b.spent)} spent</Text>
                  <Text style={styles.budgetSub}>{formatAmount(b.limit)} limit</Text>
                </View>
              </View>
            );
          })}
        </View>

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

  monthScroll:     { marginBottom: 16 },
  monthChip:       { backgroundColor: CARD, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 16, marginRight: 8, borderWidth: 1, borderColor: BORDER },
  monthChipOn:     { backgroundColor: ACCENT, borderColor: ACCENT },
  monthChipText:   { fontSize: 12, color: TEXT2 },
  monthChipTextOn: { color: '#fff', fontWeight: '600' },

  statRow:         { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard:        { flex: 1, backgroundColor: CARD, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: BORDER },
  statLabel:       { fontSize: 9, color: TEXT2, letterSpacing: 0.8, marginBottom: 6 },
  statVal:         { fontSize: 22, fontWeight: '700', color: TEXT1 },
  statSub:         { fontSize: 11, marginTop: 4 },

  chartCard:       { backgroundColor: CARD, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: BORDER, marginBottom: 14 },
  chartTitle:      { fontSize: 13, color: TEXT2, marginBottom: 14 },

  barsWrap:        { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  barCol:          { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barAmt:          { fontSize: 7, color: TEXT3, marginBottom: 3, textAlign: 'center' },
  barBg:           { width: '100%', height: '75%', justifyContent: 'flex-end', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 6 },
  barFill:         { width: '100%', borderRadius: 6, minHeight: 4 },
  barLbl:          { fontSize: 9, color: TEXT3, marginTop: 5 },

  emptyChart:      { alignItems: 'center', paddingVertical: 30 },
  emptyIcon:       { fontSize: 36, marginBottom: 8, opacity: 0.4 },
  emptyText:       { fontSize: 13, color: TEXT3 },

  catRow:          { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  catDot:          { width: 8, height: 8, borderRadius: 4 },
  catName:         { flex: 1, fontSize: 13, color: TEXT1, textTransform: 'capitalize' },
  catPct:          { fontSize: 12, color: TEXT2, marginRight: 4 },
  catAmt:          { fontSize: 12, color: TEXT2 },

  progressBg:      { height: 5, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' },
  progressFill:    { height: '100%', borderRadius: 4 },

  budgetItem:      { marginBottom: 14 },
  budgetTop:       { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  budgetLabel:     { fontSize: 13, color: TEXT1 },
  budgetPct:       { fontSize: 13, fontWeight: '600' },
  budgetBot:       { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  budgetSub:       { fontSize: 10, color: TEXT3 },
});