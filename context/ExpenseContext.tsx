import {
  addDoc,
  collection,
  deleteDoc, doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  createContext,
  ReactNode,
  useContext, useEffect, useState
} from 'react';
import { db } from '../firebaseConfig';
import { useAuth } from './AuthContext';

type Expense = {
  id:        string;
  amount:    number;
  category:  string;
  note:      string;
  type:      string;
  date:      string;
  currency:  string;
  createdAt?: any;
};

type BudgetLimits = {
  food:      number;
  transport: number;
  shopping:  number;
  bills:     number;
  health:    number;
  fun:       number;
  home:      number;
  other:     number;
};

const DEFAULT_LIMITS: BudgetLimits = {
  food:      80000,
  transport: 50000,
  shopping:  60000,
  bills:     40000,
  health:    30000,
  fun:       20000,
  home:      50000,
  other:     20000,
};

type ExpenseContextType = {
  expenses:      Expense[];
  loading:       boolean;
  budgetLimits:  BudgetLimits;
  addExpense:    (data: Omit<Expense, 'id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  clearExpenses: () => Promise<void>;
  updateBudget:  (limits: BudgetLimits) => Promise<void>;
  totalSpent:    number;
  totalIncome:   number;
  balance:       number;
};

export const ExpenseContext = createContext<ExpenseContextType>({
  expenses:      [],
  loading:       true,
  budgetLimits:  DEFAULT_LIMITS,
  addExpense:    async () => {},
  deleteExpense: async () => {},
  clearExpenses: async () => {},
  updateBudget:  async () => {},
  totalSpent:    0,
  totalIncome:   0,
  balance:       0,
});

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const { user }                          = useAuth();
  const [expenses, setExpenses]           = useState<Expense[]>([]);
  const [loading, setLoading]             = useState(true);
  const [budgetLimits, setBudgetLimits]   = useState<BudgetLimits>(DEFAULT_LIMITS);

  // Load expenses
  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    const ref = collection(db, 'users', user.uid, 'expenses');
    const q   = query(ref, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(q, (snapshot) => {
      const data: Expense[] = snapshot.docs.map((d) => ({
        id:        d.id,
        amount:    d.data().amount,
        category:  d.data().category,
        note:      d.data().note ?? '',
        type:      d.data().type,
        date:      d.data().date,
        currency:  d.data().currency ?? '₦ NGN',
        createdAt: d.data().createdAt,
      }));
      setExpenses(data);
      setLoading(false);
    }, (error) => {
      console.error('Firestore error:', error);
      setLoading(false);
    });

    return unsub;
  }, [user]);

  // Load budget limits
  useEffect(() => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'settings', 'budgets');
    getDoc(ref).then((snap) => {
      if (snap.exists()) {
        setBudgetLimits({ ...DEFAULT_LIMITS, ...snap.data() });
      }
    });
  }, [user]);

  const addExpense = async (data: Omit<Expense, 'id'>) => {
    if (!user) return;
    try {
      const ref = collection(db, 'users', user.uid, 'expenses');
      await addDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      console.error('Add expense error:', e);
    }
  };

  const deleteExpense = async (id: string) => {
    if (!user) return;
    try {
      const ref = doc(db, 'users', user.uid, 'expenses', id);
      await deleteDoc(ref);
    } catch (e) {
      console.error('Delete expense error:', e);
    }
  };

  const clearExpenses = async () => {
    if (!user) return;
    try {
      const ref      = collection(db, 'users', user.uid, 'expenses');
      const snapshot = await getDocs(ref);
      const batch    = writeBatch(db);
      snapshot.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    } catch (e) {
      console.error('Clear expenses error:', e);
    }
  };

  const updateBudget = async (limits: BudgetLimits) => {
    if (!user) return;
    try {
      const ref = doc(db, 'users', user.uid, 'settings', 'budgets');
      await setDoc(ref, limits);
      setBudgetLimits(limits);
    } catch (e) {
      console.error('Update budget error:', e);
    }
  };

  const totalSpent  = expenses
    .filter((e) => e.type !== 'income')
    .reduce((s, e) => s + e.amount, 0);

  const totalIncome = expenses
    .filter((e) => e.type === 'income')
    .reduce((s, e) => s + e.amount, 0);

  const balance = totalIncome - totalSpent;

  return (
    <ExpenseContext.Provider value={{
      expenses, loading, budgetLimits,
      addExpense, deleteExpense, clearExpenses, updateBudget,
      totalSpent, totalIncome, balance,
    }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  return useContext(ExpenseContext);
}