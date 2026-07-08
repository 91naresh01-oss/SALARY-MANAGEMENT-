/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string;
  date: string; // ISO 8601 string (e.g., "2026-06-25T12:00")
  type: 'credit' | 'debit';
  amount: number;
  category: string;
  title: string;
  notes: string;
  paymentMethod: 'Cash' | 'UPI' | 'Bank' | 'Card' | 'Other';
  party?: string; // Optional Person/Shop Name
  attachment?: string; // Base64 Data URL of image
}

export type CategoryType = 'credit' | 'debit';

export const CREDIT_CATEGORIES = [
  'Salary',
  'Bonus',
  'Cashback',
  'Gift',
  'Refund',
  'Saving Money',
  'Other',
] as const;

export const DEBIT_CATEGORIES = [
  'Food',
  'Grocery',
  'Petrol',
  'Mobile Recharge',
  'Electricity',
  'Water Bill',
  'Internet',
  'Rent',
  'Shopping',
  'Medicine',
  'Travel',
  'Education',
  'Entertainment',
  'EMI',
  'Loan',
  'Family',
  'Saving Money',
  'Other',
] as const;

export interface LedgerStats {
  currentBalance: number;
  totalCredit: number;
  totalDebit: number;
  monthlyCredit: number;
  monthlyDebit: number;
  monthlySavings: number;
}
