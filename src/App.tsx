/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Transaction } from './types';
import { 
  loadTransactions, 
  saveTransactions, 
  getLedgerStats, 
  calculateRunningBalances 
} from './utils/storage';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import Reports from './components/Reports';
import Settings from './components/Settings';
import TransactionForm from './components/TransactionForm';
import { 
  BookOpen, 
  Calculator as CalcIcon, 
  Moon, 
  Sun, 
  Settings as GearIcon, 
  Plus, 
  LayoutDashboard, 
  ListTodo, 
  LineChart, 
  Trash2,
  FileSpreadsheet,
  Check,
  X
} from 'lucide-react';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ledger' | 'reports' | 'settings'>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  // Initialize transactions and theme
  useEffect(() => {
    // 1. Load transactions
    const loaded = loadTransactions();
    setTransactions(loaded);

    // 2. Load theme
    const theme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (theme === 'dark' || (!theme && systemPrefersDark)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Theme Toggler
  const toggleTheme = () => {
    if (darkMode) {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
  };

  // Toast notifier
  const showToast = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Stats aggregator
  const stats = useMemo(() => {
    return getLedgerStats(transactions);
  }, [transactions]);

  // Dynamic Running balances matching history
  const runningBalances = useMemo(() => {
    return calculateRunningBalances(transactions);
  }, [transactions]);

  // Today's entries
  const todayTransactions = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
    return transactions.filter(tx => tx.date.startsWith(todayStr));
  }, [transactions]);

  // Chronologically sorted list of ALL entries
  const chronologicalLedger = useMemo(() => {
    return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  // Create or Update Record
  const handleSaveTransaction = (txData: Omit<Transaction, 'id'> & { id?: string }) => {
    let updated: Transaction[];
    if (txData.id) {
      // Edit mode
      updated = transactions.map(t => t.id === txData.id ? (txData as Transaction) : t);
      showToast('Ledger entry updated successfully');
    } else {
      // Add mode
      const newTx: Transaction = {
        ...txData,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      updated = [newTx, ...transactions];
      showToast('Ledger entry recorded successfully');
    }
    setTransactions(updated);
    saveTransactions(updated);
    setShowForm(false);
    setEditingTransaction(null);
  };

  // Delete Record
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    saveTransactions(updated);
    showToast('Ledger entry deleted');
  };

  // Wipe Database
  const handleWipeData = () => {
    setTransactions([]);
    saveTransactions([]);
    showToast('All database records cleared');
  };

  // Restore/Merge database
  const handleRestoreData = (newTxs: Transaction[]) => {
    setTransactions(newTxs);
    saveTransactions(newTxs);
  };

  // Trigger Print/Save as PDF
  const handlePrint = () => {
    window.print();
  };

  const handleEditClick = (tx: Transaction) => {
    setEditingTransaction(tx);
    setShowForm(true);
  };

  const handleAddClick = () => {
    setEditingTransaction(null);
    setShowForm(true);
  };

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen font-sans transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 pb-16 md:pb-6 print:bg-white print:text-black">
      
      {/* ==================== 1. DESKTOP NAVIGATION STICKY HEADER ==================== */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/55 dark:border-slate-800/55 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-13 sm:h-16 flex justify-between items-center">
          <div className="flex items-center space-x-2 sm:space-x-3 select-none">
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-600 p-1.5 sm:p-2 rounded-lg sm:rounded-xl shadow-xs text-white">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base leading-tight tracking-tight text-slate-900 dark:text-white">
                Salary Ledger
              </h1>
              <p className="text-[8px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none">
                Notebook Records
              </p>
            </div>
          </div>

          {/* Desktop Tab Buttons */}
          <nav className="hidden md:flex space-x-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/60">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'ledger'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Ledger Entries
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Reports
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Settings
            </button>
          </nav>

          {/* Quick theme toggles and settings buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg sm:rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              title="Toggle theme mode"
            >
              {darkMode ? <Sun className="w-4 h-4 sm:w-[18px] sm:h-[18px]" /> : <Moon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />}
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className="p-2 rounded-lg sm:rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer md:hidden"
              title="Database Settings"
            >
              <GearIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* ==================== 2. MAIN LAYOUT SHELL ==================== */}
      <main className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-3 sm:py-6 print:hidden">
        
        {/* Dynamic Panel Switch Router */}
        {activeTab === 'dashboard' && (
          <Dashboard 
            stats={stats}
            todayTransactions={todayTransactions}
            runningBalances={runningBalances}
            onAddClick={handleAddClick}
            onViewAllClick={() => setActiveTab('ledger')}
            onEditClick={handleEditClick}
          />
        )}

        {activeTab === 'ledger' && (
          <TransactionList
            transactions={transactions}
            runningBalances={runningBalances}
            onEdit={handleEditClick}
            onDelete={handleDeleteTransaction}
          />
        )}

        {activeTab === 'reports' && (
          <Reports
            transactions={transactions}
            onTriggerPrint={handlePrint}
          />
        )}

        {activeTab === 'settings' && (
          <Settings
            transactions={transactions}
            onWipeData={handleWipeData}
            onRestoreData={handleRestoreData}
            onShowNotification={showToast}
          />
        )}

      </main>

      {/* ==================== 3. MOBILE FOOTER BOTTOM TAB BAR ==================== */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200/50 dark:border-slate-800/60 shadow-2xl z-40 md:hidden print:hidden">
        <div className="flex justify-around items-center h-13 relative">
          
          {/* Dashboard Icon */}
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center space-y-0.5 w-14 h-full transition-all cursor-pointer ${
              activeTab === 'dashboard' ? 'text-emerald-500 font-bold scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <LayoutDashboard size={18} />
            <span className="text-[9px] tracking-tight">Home</span>
          </button>

          {/* Ledger List Icon */}
          <button 
            onClick={() => setActiveTab('ledger')}
            className={`flex flex-col items-center justify-center space-y-0.5 w-14 h-full transition-all cursor-pointer ${
              activeTab === 'ledger' ? 'text-emerald-500 font-bold scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <ListTodo size={18} />
            <span className="text-[9px] tracking-tight">Ledger</span>
          </button>

          {/* ADD RECORD CENTER FAB BUTTON */}
          <button
            onClick={handleAddClick}
            className="flex items-center justify-center -translate-y-3 w-10 h-10 bg-slate-900 dark:bg-emerald-600 text-white rounded-full shadow-lg border-2 border-white dark:border-slate-900 active:scale-90 transition-all cursor-pointer shrink-0"
            title="Record entry"
          >
            <Plus size={20} />
          </button>

          {/* Reports Analytics Icon */}
          <button 
            onClick={() => setActiveTab('reports')}
            className={`flex flex-col items-center justify-center space-y-0.5 w-14 h-full transition-all cursor-pointer ${
              activeTab === 'reports' ? 'text-emerald-500 font-bold scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <LineChart size={18} />
            <span className="text-[9px] tracking-tight">Reports</span>
          </button>

          {/* Gear Settings Icon */}
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center space-y-0.5 w-14 h-full transition-all cursor-pointer ${
              activeTab === 'settings' ? 'text-emerald-500 font-bold scale-105' : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <GearIcon size={18} />
            <span className="text-[9px] tracking-tight">Settings</span>
          </button>

        </div>
      </div>

      {/* ==================== 4. ADD / EDIT OVERLAY MODAL ==================== */}
      {showForm && (
        <TransactionForm
          transactionToEdit={editingTransaction}
          onSave={handleSaveTransaction}
          onClose={() => {
            setShowForm(false);
            setEditingTransaction(null);
          }}
        />
      )}

      {/* ==================== 5. GLOBAL NOTIFICATION FLOATING TOAST ==================== */}
      {notification && (
        <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex items-center space-x-2 bg-slate-900/95 dark:bg-white text-white dark:text-slate-950 px-4 py-3 rounded-2xl shadow-xl transition-all duration-300 transform scale-100">
          <Check size={16} className="text-emerald-500" />
          <span className="text-xs font-bold tracking-tight">{notification}</span>
        </div>
      )}

      {/* ==================== 6. BEAUTIFUL SYSTEM LEDGER PRINT SHEET (PDF EXPORT TARGET) ==================== */}
      <div className="hidden print:block text-black bg-white p-6 font-serif leading-relaxed text-sm">
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-black uppercase tracking-wider">Salary & Expense Ledger Notebook</h1>
          <p className="text-xs italic mt-1 text-slate-600">Printed on: {new Date().toLocaleDateString('en-IN')}</p>
        </div>

        {/* Financial Recap Table in print */}
        <div className="grid grid-cols-3 gap-4 border border-black p-3 rounded-md text-xs font-sans uppercase font-bold text-center mb-6">
          <div>
            <div>Starting Credit Total</div>
            <div className="text-base mt-1">₹{stats.totalCredit.toFixed(2)}</div>
          </div>
          <div className="border-x border-black">
            <div>Expense Debit Total</div>
            <div className="text-base mt-1">₹{stats.totalDebit.toFixed(2)}</div>
          </div>
          <div>
            <div>Final Notebook Balance</div>
            <div className="text-base mt-1">₹{stats.currentBalance.toFixed(2)}</div>
          </div>
        </div>

        {/* Ledger Entries rows in Print format */}
        <table className="w-full text-xs text-left border-collapse border border-black">
          <thead>
            <tr className="bg-slate-100 border-b border-black text-slate-800 uppercase font-sans font-bold">
              <th className="py-2.5 px-3 border border-black">Date</th>
              <th className="py-2.5 px-3 border border-black">Title</th>
              <th className="py-2.5 px-3 border border-black">Type</th>
              <th className="py-2.5 px-3 border border-black">Category</th>
              <th className="py-2.5 px-3 border border-black">Payment</th>
              <th className="py-2.5 px-3 border border-black text-right">Amount</th>
              <th className="py-2.5 px-3 border border-black text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/40 font-mono">
            {chronologicalLedger.map((tx) => {
              const runBal = runningBalances.get(tx.id) || 0;
              return (
                <tr key={tx.id} className="border-b border-black/20">
                  <td className="py-2 px-3 border border-black/40">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="py-2 px-3 border border-black/40 font-serif">
                    <div className="font-bold">{tx.title}</div>
                    {tx.party && <div className="text-[9px] italic text-slate-600 font-sans mt-0.5">Party: {tx.party}</div>}
                    {tx.notes && <div className="text-[9.5px] text-slate-700 font-sans mt-1 leading-relaxed border-l-2 border-slate-300 pl-2">{tx.notes}</div>}
                  </td>
                  <td className="py-2 px-3 border border-black/40 uppercase font-sans font-bold text-[10px]">{tx.type}</td>
                  <td className="py-2 px-3 border border-black/40">{tx.category}</td>
                  <td className="py-2 px-3 border border-black/40 font-sans">{tx.paymentMethod}</td>
                  <td className="py-2 px-3 border border-black/40 text-right font-bold">₹{tx.amount.toFixed(2)}</td>
                  <td className="py-2 px-3 border border-black/40 text-right font-bold">₹{runBal.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        <div className="mt-12 text-center text-[10px] text-slate-500 italic font-sans border-t pt-4">
          End of Salary Ledger Statement • Generated Securely Offline.
        </div>
      </div>

    </div>
  );
}
