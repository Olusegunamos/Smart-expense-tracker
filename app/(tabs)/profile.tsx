import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useExpenses } from '../../context/ExpenseContext';
const { expenses,  budgetLimits, clearExpenses, totalSpent, totalIncome, balance } = useExpenses();


const DARK    = '#0A0F1E';
const CARD    = '#111827';
const CARD2   = '#151E2D';
const ACCENT  = '#6C63FF';
const ACCENT2 = '#FF6B6B';
const ACCENT4 = '#4ECDC4';
const ACCENT3 = '#FFD93D';
const TEXT1   = '#F0F4FF';
const TEXT2   = '#8892A4';
const TEXT3   = '#5A6478';
const BORDER  = 'rgba(255,255,255,0.07)';
const GREEN   = '#22C55E';
const RED     = '#EF4444';
const ORANGE  = '#F97316';

function formatAmount(n: number) {
  return '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

type SettingItemProps = {
  icon: string;
  iconColor: string;
  iconBg: string;
  label: string;
  sublabel?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
};

function SettingItem({ icon, iconColor, iconBg, label, sublabel, onPress, right, danger }: SettingItemProps) {
  return (
    <TouchableOpacity
      style={styles.sItem}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.sIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={17} color={iconColor} />
      </View>
      <View style={styles.sText}>
        <Text style={[styles.sLabel, danger && { color: RED }]}>{label}</Text>
        {sublabel && <Text style={styles.sSub}>{sublabel}</Text>}
      </View>
      {right ?? <Ionicons name="chevron-forward" size={16} color={TEXT3} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router                            = useRouter();
  const { user, signOut }                 = useAuth();

  // Replace with: const { expenses, clearExpenses } = useContext(ExpenseContext) as any;
  const expenses: any[]                   = [];
  const clearExpenses                     = () => console.log('clear');

  const [notificationsOn, setNotificationsOn] = useState(true);
  const [darkMode, setDarkMode]               = useState(true);

  const totalSpent  = expenses
    .filter((e) => e.type !== 'income')
    .reduce((s: number, e: any) => s + e.amount, 0);
  const totalIncome = expenses
    .filter((e) => e.type === 'income')
    .reduce((s: number, e: any) => s + e.amount, 0);
  const balance     = totalIncome - totalSpent;
  const txnCount    = expenses.length;

  const BUDGETS = [
    { label: '🍔 Food & Dining', key: 'food',      limit:  budgetLimits.food,  color: ACCENT,  spent: expenses.filter((e: any) => e.category === 'food').reduce((s: number, e: any) => s + e.amount, 0) },
    { label: '🚗 Transport',     key: 'transport',  limit: budgetLimits.transport,  color: ACCENT4, spent: expenses.filter((e: any) => e.category === 'transport').reduce((s: number, e: any) => s + e.amount, 0) },
    { label: '🎮 Entertainment', key: 'fun',        limit: budgetLimits.fun,  color: ORANGE,  spent: expenses.filter((e: any) => e.category === 'fun').reduce((s: number, e: any) => s + e.amount, 0) },
    { label: '🛍️ Shopping',     key: 'shopping',   limit: budgetLimits.shopping,  color: ACCENT2, spent: expenses.filter((e: any) => e.category === 'shopping').reduce((s: number, e: any) => s + e.amount, 0) },
  ];

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/login' as any);
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your expenses. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: clearExpenses,
        },
      ]
    );
  };

  const handleExport = () => {
    Alert.alert('Export', 'Export feature coming soon! 📊');
  };

  const initials = (user?.displayName ?? user?.email ?? 'K')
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
      >
        {/* Header */}
        <View style={styles.topbar}>
          <View>
            <Text style={styles.subtitle}>Your account</Text>
            <Text style={styles.title}>Profile</Text>
          </View>
        </View>

        {/* Avatar + Name */}
        <View style={styles.profileHead}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.avatarBadge}>
              <Ionicons name="checkmark" size={10} color="#fff" />
            </View>
          </View>
          <Text style={styles.userName}>{user?.displayName ?? 'Kred'}</Text>
          <Text style={styles.userEmail}>{user?.email ?? 'kred@kredflow.app'}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{txnCount}</Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: RED }]}>{formatAmount(totalSpent)}</Text>
            <Text style={styles.statLabel}>Total Spent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: GREEN }]}>{formatAmount(balance)}</Text>
            <Text style={styles.statLabel}>Balance</Text>
          </View>
        </View>

        {/* Budget Limits */}
        <Text style={styles.sectionTitle}>Budget Limits</Text>
<TouchableOpacity
  style={styles.budgetNavCard}
  onPress={() => router.push('/budget-settings' as any)}
  activeOpacity={0.85}
>
  <View style={styles.budgetNavLeft}>
    <View style={styles.budgetNavIcon}>
      <Ionicons name="bar-chart-outline" size={20} color={ACCENT} />
    </View>
    <View>
      <Text style={styles.budgetNavTitle}>Set Budget Limits</Text>
      <Text style={styles.budgetNavSub}>Manage your monthly spending limits</Text>
    </View>
  </View>
  <Ionicons name="chevron-forward" size={18} color={TEXT3} />
</TouchableOpacity>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          <SettingItem
            icon="notifications-outline"
            iconColor={ACCENT}
            iconBg="rgba(108,99,255,0.15)"
            label="Push Notifications"
            sublabel="Budget alerts and reminders"
            right={
              <Switch
                value={notificationsOn}
                onValueChange={setNotificationsOn}
                trackColor={{ false: CARD2, true: ACCENT }}
                thumbColor="#fff"
                ios_backgroundColor={CARD2}
              />
            }
          />
          <View style={styles.itemDivider} />
          <SettingItem
            icon="moon-outline"
            iconColor={ACCENT3}
            iconBg="rgba(255,217,61,0.15)"
            label="Dark Mode"
            sublabel="Always on for best experience"
            right={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: CARD2, true: ACCENT }}
                thumbColor="#fff"
                ios_backgroundColor={CARD2}
              />
            }
          />
        </View>

        {/* Data & Account */}
        <Text style={styles.sectionTitle}>Data & Account</Text>
        <View style={styles.card}>
          <SettingItem
            icon="cloud-upload-outline"
            iconColor={ACCENT4}
            iconBg="rgba(78,205,196,0.15)"
            label="Backup & Sync"
            sublabel="Synced to Firebase"
            onPress={() => Alert.alert('Backup', 'Your data is automatically synced to Firebase.')}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            icon="download-outline"
            iconColor={ACCENT3}
            iconBg="rgba(255,217,61,0.15)"
            label="Export Report"
            sublabel="Download CSV or PDF"
            onPress={handleExport}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            icon="shield-checkmark-outline"
            iconColor={GREEN}
            iconBg="rgba(34,197,94,0.12)"
            label="Privacy & Security"
            sublabel="Manage your data"
            onPress={() => Alert.alert('Privacy', 'Your data is stored securely in Firebase.')}
          />
        </View>

        {/* Danger Zone */}
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <View style={styles.card}>
          <SettingItem
            icon="trash-outline"
            iconColor={RED}
            iconBg="rgba(239,68,68,0.12)"
            label="Clear All Data"
            sublabel="Permanently delete all expenses"
            onPress={handleClearData}
            danger
          />
          <View style={styles.itemDivider} />
          <SettingItem
            icon="log-out-outline"
            iconColor={RED}
            iconBg="rgba(239,68,68,0.12)"
            label="Sign Out"
            onPress={handleSignOut}
            danger
          />
        </View>

        {/* App Version */}
        <Text style={styles.version}>KredFlow v1.0.0 · Built with ❤️</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: DARK },
  scroll:        { flex: 1 },
  content:       { paddingHorizontal: 16, paddingBottom: 40 },

  topbar:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 10 },
  subtitle:      { fontSize: 12, color: TEXT2 },
  title:         { fontSize: 22, fontWeight: '700', color: TEXT1, marginTop: 2 },

  profileHead:   { alignItems: 'center', paddingVertical: 20 },
  avatarWrap:    { position: 'relative', marginBottom: 12 },
  avatar:        { width: 76, height: 76, borderRadius: 38, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(108,99,255,0.4)' },
  avatarText:    { fontSize: 28, fontWeight: '700', color: '#fff' },
  avatarBadge:   { position: 'absolute', bottom: 2, right: 2, width: 20, height: 20, borderRadius: 10, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: DARK },
  userName:      { fontSize: 20, fontWeight: '700', color: TEXT1 },
  userEmail:     { fontSize: 12, color: TEXT2, marginTop: 4 },

  statsRow:      { flexDirection: 'row', backgroundColor: CARD, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: BORDER, marginBottom: 24 },
  statBox:       { flex: 1, alignItems: 'center' },
  statVal:       { fontSize: 15, fontWeight: '700', color: TEXT1, marginBottom: 4 },
  statLabel:     { fontSize: 10, color: TEXT3 },
  statDivider:   { width: 1, backgroundColor: BORDER, marginHorizontal: 4 },

  sectionTitle:  { fontSize: 13, fontWeight: '700', color: TEXT2, letterSpacing: 0.5, marginBottom: 10, marginTop: 4 },

  card:          { backgroundColor: CARD, borderRadius: 20, borderWidth: 1, borderColor: BORDER, marginBottom: 20, overflow: 'hidden' },

  sItem:         { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  sIcon:         { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sText:         { flex: 1 },
  sLabel:        { fontSize: 14, color: TEXT1, fontWeight: '500' },
  sSub:          { fontSize: 11, color: TEXT3, marginTop: 2 },
  itemDivider:   { height: 1, backgroundColor: BORDER, marginLeft: 62 },

  budgetItem:    { padding: 14 },
  budgetBorder:  { borderBottomWidth: 1, borderBottomColor: BORDER },
  budgetTop:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  budgetLabel:   { fontSize: 13, color: TEXT1 },
  budgetPct:     { fontSize: 13, fontWeight: '600' },
  progressBg:    { height: 5, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' },
  progressFill:  { height: '100%', borderRadius: 4 },
  budgetBot:     { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  budgetSub:     { fontSize: 10, color: TEXT3 },
  budgetNavCard:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: CARD, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: BORDER, marginBottom: 20 },
  budgetNavLeft:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  budgetNavIcon:  { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(108,99,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  budgetNavTitle: { fontSize: 14, fontWeight: '600', color: TEXT1, marginBottom: 2 },
  budgetNavSub:   { fontSize: 11, color: TEXT3 },
  version:       { textAlign: 'center', fontSize: 11, color: TEXT3, marginTop: 8 },
});