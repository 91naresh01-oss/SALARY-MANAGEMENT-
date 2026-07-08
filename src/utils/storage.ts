/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, LedgerStats } from '../types';

const STORAGE_KEY = 'salary_ledger_transactions';

const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: 'sample-1',
    date: '2026-06-01T09:00',
    type: 'credit',
    amount: 75000,
    category: 'Salary',
    title: 'Monthly Salary Credit',
    notes: 'Received regular monthly salary direct deposit in HDFC bank.',
    paymentMethod: 'Bank',
    party: 'Acme Corporation',
  },
  {
    id: 'sample-2',
    date: '2026-06-02T11:30',
    type: 'debit',
    amount: 15000,
    category: 'Rent',
    title: 'Apartment Rent June',
    notes: 'Paid monthly house rent to landlord Sharma ji via GPay.',
    paymentMethod: 'UPI',
    party: 'Sharma Ji',
  },
  {
    id: 'sample-3',
    date: '2026-06-05T14:20',
    type: 'debit',
    amount: 2350,
    category: 'Grocery',
    title: 'Weekly Groceries Mart',
    notes: 'Purchased monthly spices, cooking oil, rice, and fresh vegetables.',
    paymentMethod: 'UPI',
    party: 'Supermart Reliance',
  },
  {
    id: 'sample-4',
    date: '2026-06-10T18:00',
    type: 'debit',
    amount: 1200,
    category: 'Petrol',
    title: 'Car Refueling',
    notes: 'Full tank fuel for weekend highway drive.',
    paymentMethod: 'Card',
    party: 'HP Petrol Pump',
  },
  {
    id: 'sample-5',
    date: '2026-06-15T12:00',
    type: 'credit',
    amount: 1500,
    category: 'Cashback',
    title: 'Credit Card Reward Cashback',
    notes: 'Cashback credited back for online dining spends.',
    paymentMethod: 'Card',
  },
  {
    id: 'sample-6',
    date: '2026-06-20T20:15',
    type: 'debit',
    amount: 450,
    category: 'Mobile Recharge',
    title: 'Jio Annual Internet Recharge',
    notes: 'Recharged 1.5GB/day data plan for next month.',
    paymentMethod: 'UPI',
  },
  {
    id: 'sample-7',
    date: '2026-06-24T15:30',
    type: 'debit',
    amount: 350,
    category: 'Other',
    title: 'Bike Chain Repair',
    notes: 'Paid ₹350 to Ramesh for bike repair. Next payment due after one month.',
    paymentMethod: 'Cash',
    party: 'Ramesh Auto Works',
  }
];

export function loadTransactions(): Transaction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      // Seed with sample data on first launch
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_TRANSACTIONS));
      return SAMPLE_TRANSACTIONS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load transactions from localStorage', error);
    return [];
  }
}

export function saveTransactions(txs: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
  } catch (error) {
    console.error('Failed to save transactions to localStorage', error);
  }
}

/**
 * Calculates running balances for an array of transactions in chronological order.
 * Returns a Map of transaction ID to running balance.
 */
export function calculateRunningBalances(txs: Transaction[]): Map<string, number> {
  // Sort in ascending chronological order
  const sorted = [...txs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const balances = new Map<string, number>();
  let currentBalance = 0;
  
  for (const tx of sorted) {
    if (tx.type === 'credit') {
      currentBalance += tx.amount;
    } else {
      currentBalance -= tx.amount;
    }
    balances.set(tx.id, currentBalance);
  }
  
  return balances;
}

/**
 * Computes general stats and current month stats.
 */
export function getLedgerStats(txs: Transaction[]): LedgerStats {
  let totalCredit = 0;
  let totalDebit = 0;
  
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed
  
  let monthlyCredit = 0;
  let monthlyDebit = 0;
  
  for (const tx of txs) {
    const amt = tx.amount;
    const txDate = new Date(tx.date);
    const isCurrentMonth = txDate.getFullYear() === currentYear && txDate.getMonth() === currentMonth;
    
    if (tx.type === 'credit') {
      totalCredit += amt;
      if (isCurrentMonth) {
        monthlyCredit += amt;
      }
    } else {
      totalDebit += amt;
      if (isCurrentMonth) {
        monthlyDebit += amt;
      }
    }
  }
  
  const currentBalance = totalCredit - totalDebit;
  const monthlySavings = monthlyCredit - monthlyDebit;
  
  return {
    currentBalance,
    totalCredit,
    totalDebit,
    monthlyCredit,
    monthlyDebit,
    monthlySavings,
  };
}

/**
 * Groups transactions by month (format: "YYYY-MM")
 */
export function getMonthlySummary(txs: Transaction[]) {
  const summary: Record<string, { credit: number; debit: number; savings: number; monthName: string }> = {};
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  for (const tx of txs) {
    const d = new Date(tx.date);
    if (isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const name = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    
    if (!summary[key]) {
      summary[key] = { credit: 0, debit: 0, savings: 0, monthName: name };
    }
    
    if (tx.type === 'credit') {
      summary[key].credit += tx.amount;
    } else {
      summary[key].debit += tx.amount;
    }
  }
  
  // Calculate savings and return sorted array by key descending
  const sortedSummary = Object.entries(summary).map(([key, value]) => {
    return {
      key,
      ...value,
      savings: value.credit - value.debit,
    };
  }).sort((a, b) => b.key.localeCompare(a.key));
  
  return sortedSummary;
}

/**
 * Aggregates expenses by category.
 */
export function getCategoryExpenseData(txs: Transaction[]): { category: string; amount: number; percentage: number }[] {
  const categories: Record<string, number> = {};
  let totalDebit = 0;
  
  for (const tx of txs) {
    if (tx.type === 'debit') {
      categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
      totalDebit += tx.amount;
    }
  }
  
  const data = Object.entries(categories).map(([category, amount]) => ({
    category,
    amount,
    percentage: totalDebit > 0 ? (amount / totalDebit) * 100 : 0,
  }));
  
  return data.sort((a, b) => b.amount - a.amount);
}

/**
 * Converts transactions into a CSV content string for Excel export.
 */
export function exportToCSV(txs: Transaction[], runningBalances: Map<string, number>): string {
  // Sort descending by date (matching visual notebook history list)
  const sorted = [...txs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const headers = ['Date', 'Title', 'Type', 'Category', 'Amount (INR)', 'Payment Method', 'Person/Shop', 'Running Balance', 'Notes'];
  const rows = sorted.map(tx => {
    const dateStr = new Date(tx.date).toLocaleString();
    const balance = runningBalances.get(tx.id) || 0;
    // Escape commas and double quotes for clean CSV
    const escape = (val: string | undefined | null) => {
      if (!val) return '""';
      return `"${val.replace(/"/g, '""')}"`;
    };
    
    return [
      escape(dateStr),
      escape(tx.title),
      tx.type === 'credit' ? 'CREDIT' : 'DEBIT',
      escape(tx.category),
      tx.amount.toFixed(2),
      tx.paymentMethod,
      escape(tx.party || '-'),
      balance.toFixed(2),
      escape(tx.notes)
    ].join(',');
  });
  
  return [headers.join(','), ...rows].join('\n');
}
