/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Transaction, CREDIT_CATEGORIES, DEBIT_CATEGORIES } from '../types';
import { 
  Search, 
  SlidersHorizontal, 
  Calendar, 
  Trash2, 
  Edit3, 
  X, 
  ArrowUpRight, 
  ArrowDownLeft,
  BookOpen,
  Filter,
  User,
  Paperclip,
  CheckCircle,
  HelpCircle,
  FileText
} from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  runningBalances: Map<string, number>;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export default function TransactionList({
  transactions,
  runningBalances,
  onEdit,
  onDelete,
}: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest' | 'highest' | 'lowest'>('latest');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Derive unique months for the dropdown (sorted descending)
  const uniqueMonths = useMemo(() => {
    const monthsSet = new Set<string>();
    transactions.forEach(tx => {
      const d = new Date(tx.date);
      if (!isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthsSet.add(key);
      }
    });
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    return Array.from(monthsSet)
      .sort((a, b) => b.localeCompare(a))
      .map(key => {
        const [yr, mo] = key.split('-');
        const index = parseInt(mo) - 1;
        return {
          key,
          label: `${monthNames[index]} ${yr}`
        };
      });
  }, [transactions]);

  // Combine category options for filtering
  const allCategories = useMemo(() => {
    return Array.from(new Set([...CREDIT_CATEGORIES, ...DEBIT_CATEGORIES]));
  }, []);

  // Filter & sort transactions
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Search query matches title, notes, party, category, payment method, or amount
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        tx => 
          tx.title.toLowerCase().includes(q) || 
          (tx.notes || '').toLowerCase().includes(q) || 
          (tx.party && tx.party.toLowerCase().includes(q)) ||
          tx.category.toLowerCase().includes(q) ||
          tx.paymentMethod.toLowerCase().includes(q) ||
          tx.amount.toString().includes(q)
      );
    }

    // Filter by Month (YYYY-MM) with safe Date comparison
    if (selectedMonth) {
      const [selYear, selMonth] = selectedMonth.split('-').map(Number);
      result = result.filter(tx => {
        const d = new Date(tx.date);
        return !isNaN(d.getTime()) && d.getFullYear() === selYear && (d.getMonth() + 1) === selMonth;
      });
    }

    // Filter by Category
    if (selectedCategory) {
      result = result.filter(tx => tx.category === selectedCategory);
    }

    // Sort Transactions
    result.sort((a, b) => {
      if (sortOrder === 'latest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortOrder === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortOrder === 'highest') {
        return b.amount - a.amount;
      } else if (sortOrder === 'lowest') {
        return a.amount - b.amount;
      }
      return 0;
    });

    return result;
  }, [transactions, search, selectedMonth, selectedCategory, sortOrder]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handleConfirmDelete = (id: string) => {
    onDelete(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-3">
      
      {/* 1. FILTER CONTROLS BAR */}
      <div className="bg-white dark:bg-slate-900 rounded-xl md:rounded-2xl p-2.5 md:p-4 border border-slate-200/60 dark:border-slate-800/60 shadow-xs space-y-2">
        <div className="flex flex-col md:flex-row gap-2">
          
          {/* Main search input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, notes, or person..."
              className="w-full pl-8 pr-3 py-1.5 md:py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg md:rounded-xl text-xs md:text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-700 dark:text-slate-200"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            {/* Toggle mobile/desktop advanced options filter */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex-1 md:flex-initial px-3 py-1.5 md:py-2.5 rounded-lg md:rounded-xl border font-bold text-xs md:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                showFilters || selectedMonth || selectedCategory
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400'
                  : 'bg-white border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <SlidersHorizontal size={14} />
              Filters
              {(selectedMonth || selectedCategory) && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              )}
            </button>

            {/* Quick Sort Order Toggle */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="flex-1 md:flex-initial px-2 py-1.5 md:py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg md:rounded-xl text-xs md:text-sm font-bold outline-none text-slate-600 dark:text-slate-350 focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
            >
              <option value="latest">📅 Latest First</option>
              <option value="oldest">📅 Oldest First</option>
              <option value="highest">💰 Highest Amount</option>
              <option value="lowest">💰 Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Dynamic Filters drawer expandable */}
        {(showFilters || selectedMonth || selectedCategory) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Filter by Month */}
            <div className="space-y-0.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Ledger Month</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="">All Months</option>
                {uniqueMonths.map(m => (
                  <option key={m.key} value={m.key}>{m.label}</option>
                ))}
              </select>
            </div>

            {/* Filter by Category */}
            <div className="space-y-0.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Ledger Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="">All Categories</option>
                {allCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 2. LEDGER BOOK RECONCILIATION */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl md:rounded-2xl shadow-xl overflow-hidden">
        
        {/* Vintage Notebook Header Style */}
        <div className="bg-amber-50/40 dark:bg-slate-800/40 p-2.5 md:p-4 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-emerald-500" />
            <span className="text-[10px] md:text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase font-mono">
              Running Balance Ledger (Ruled Copy)
            </span>
          </div>
          <span className="text-[9px] md:text-[11px] font-mono text-slate-400">
            Showing {filteredTransactions.length} records matching filters
          </span>
        </div>

        {/* Premium Separately Boxed Ledger Cards */}
        <div className="relative min-h-[350px]">
          {filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 sm:py-24 text-slate-400 space-y-3 px-4">
              <Filter className="w-8 h-8 stroke-[1.5] text-slate-300 dark:text-slate-600" />
              <p className="font-bold text-xs sm:text-sm text-slate-700 dark:text-slate-300">No Ledger Logs Found</p>
              <p className="text-[10px] sm:text-xs max-w-xs leading-relaxed text-slate-400">
                Try widening your filters or clearing your search query to see previous ledger history entries.
              </p>
              {(search || selectedMonth || selectedCategory) && (
                <button
                  onClick={() => {
                    setSearch('');
                    setSelectedMonth('');
                    setSelectedCategory('');
                  }}
                  className="mt-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 cursor-pointer shadow-xs active:scale-95"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4 p-3 sm:p-5 bg-slate-50/50 dark:bg-slate-950/20">
              {filteredTransactions.map((tx) => {
                const isCredit = tx.type === 'credit';
                const runningBal = runningBalances.get(tx.id) || 0;
                const txDate = new Date(tx.date);
                const day = txDate.getDate();
                const monthShort = txDate.toLocaleString('en-US', { month: 'short' });
                const timeStr = txDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

                return (
                  <div 
                    key={tx.id} 
                    className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all p-4 sm:p-5 flex flex-col gap-4 relative overflow-hidden ${
                      isCredit 
                        ? 'border-l-4 border-l-emerald-500 hover:bg-emerald-50/5 dark:hover:bg-emerald-950/5' 
                        : 'border-l-4 border-l-rose-500 hover:bg-rose-50/5 dark:hover:bg-rose-950/5'
                    }`}
                  >
                    {/* ROW 1: TOP ROW (Calendar, Title/Badges & Prominent Amount) */}
                    <div className="flex items-center justify-between gap-3 min-w-0">
                      {/* Left: Compact calendar block + Title & category badges */}
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Compact Calendar block with time below */}
                        <div className="flex flex-col items-center gap-1 shrink-0">
                          <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-lg flex flex-col items-center justify-center text-center border border-slate-200/40 dark:border-slate-700/40 select-none shadow-2xs">
                            <span className="text-[10px] sm:text-xs uppercase tracking-wider font-black text-slate-400 dark:text-slate-500 leading-none">
                              {monthShort}
                            </span>
                            <span className="text-base font-black text-slate-800 dark:text-slate-100 leading-none mt-0.5 font-mono">
                              {day}
                            </span>
                          </div>
                          <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-bold font-mono tracking-tight whitespace-nowrap">
                            {timeStr}
                          </span>
                        </div>

                        {/* Title and Badges */}
                        <div className="min-w-0 space-y-1">
                          <h4 className="font-extrabold text-sm sm:text-base text-slate-800 dark:text-slate-100 tracking-tight truncate">
                            {tx.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs font-bold font-mono text-slate-500 dark:text-slate-400">
                            {tx.title !== tx.category && (
                              <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/30 dark:border-slate-700/30 rounded shrink-0">
                                {tx.category}
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/30 dark:border-slate-700/30 rounded shrink-0">
                              {tx.paymentMethod}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Prominent amount in emerald/rose */}
                      <div className="text-right shrink-0">
                        <span className={`text-base sm:text-lg font-black tracking-tight font-mono ${
                          isCredit 
                            ? 'text-emerald-600 dark:text-emerald-400' 
                            : 'text-rose-600 dark:text-rose-400'
                        }`}>
                          {isCredit ? '+' : '-'} {formatCurrency(tx.amount)}
                        </span>
                      </div>
                    </div>

                    {/* ROW 2: MIDDLE ROW (Calculation math block & Optional Receipt) */}
                    <div className="flex flex-col sm:flex-row gap-3 items-stretch justify-between">
                      {/* Premium Before/After Equation Block */}
                      <div className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl p-2.5 font-mono select-none">
                        <div className="text-[10px] sm:text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1 font-sans">
                          <span className={`w-1.5 h-1.5 rounded-full ${isCredit ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                          Ledger Math Calculation
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs sm:text-sm">
                          <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-lg p-1.5">
                            <div className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-sans font-bold uppercase mb-0.5">Before Bal</div>
                            <div className="font-extrabold text-slate-600 dark:text-slate-450">{formatCurrency(isCredit ? runningBal - tx.amount : runningBal + tx.amount)}</div>
                          </div>
                          
                          <div className="flex flex-col justify-center items-center">
                            <span className={`text-[10px] sm:text-xs font-black leading-none ${isCredit ? "text-emerald-500" : "text-rose-500"}`}>
                              {isCredit ? 'ADD' : 'DEDUCT'}
                            </span>
                            <span className={`font-black text-xs sm:text-sm mt-0.5 ${isCredit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {formatCurrency(tx.amount)}
                            </span>
                          </div>

                          <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/40 dark:border-blue-900/30 rounded-lg p-1.5 ring-1 ring-blue-400/5">
                            <div className="text-[10px] sm:text-xs text-blue-600 dark:text-blue-400 font-sans font-extrabold uppercase tracking-wide mb-0.5">After Bal</div>
                            <div className="font-black text-blue-700 dark:text-blue-300">{formatCurrency(runningBal)}</div>
                          </div>
                        </div>
                      </div>

                      {/* Optional Receipt Attachment */}
                      {tx.attachment && (
                        <div className="shrink-0 flex items-center">
                          <a 
                            href={tx.attachment} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="w-full sm:w-auto inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-450 hover:underline bg-emerald-500/5 dark:bg-emerald-950/15 border border-emerald-500/10 rounded-xl p-2 h-full min-h-[50px] transition-all hover:bg-emerald-500/10"
                          >
                            <img 
                              src={tx.attachment} 
                              alt="Receipt Copy" 
                              className="w-8 h-8 object-cover rounded-lg border border-slate-200/50 dark:border-slate-800" 
                            />
                            <div className="text-left font-sans">
                              <span className="block font-bold leading-none text-slate-700 dark:text-slate-200">Receipt Copy</span>
                              <span className="text-[10px] sm:text-xs text-slate-400 font-medium mt-0.5 block">Click to view</span>
                            </div>
                          </a>
                        </div>
                      )}
                    </div>

                    {/* ROW 3: BOTTOM ROW (Notes, Party & Actions) */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                      {/* Left: Notes & Party */}
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                        {tx.party && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/15 rounded-lg text-amber-700 dark:text-amber-400 font-semibold">
                            <User size={12} className="shrink-0 text-amber-600 dark:text-amber-455" />
                            <span>Party: <strong>{tx.party}</strong></span>
                          </span>
                        )}
                        {tx.notes && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-lg text-slate-650 dark:text-slate-300 max-w-[250px] sm:max-w-md truncate" title={tx.notes}>
                            <FileText size={12} className="shrink-0 text-slate-400 dark:text-slate-550" />
                            <span className="truncate">Note: <strong>{tx.notes}</strong></span>
                          </span>
                        )}
                        {!tx.party && !tx.notes && (
                          <span className="text-[11px] sm:text-xs text-slate-450 dark:text-slate-500 italic">No notes or party assigned</span>
                        )}
                      </div>

                      {/* Right: Actions (Edit/Delete) */}
                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button
                          onClick={() => onEdit(tx)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200/60 dark:border-slate-700/60 text-slate-700 dark:text-slate-350 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer hover:shadow-2xs active:scale-95"
                          title="Edit Record"
                        >
                          <Edit3 size={12} />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(tx.id)}
                          className="px-3 py-1.5 bg-rose-500/5 hover:bg-rose-500/10 dark:bg-rose-950/10 dark:hover:bg-rose-950/20 border border-rose-200/40 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer hover:shadow-2xs active:scale-95"
                          title="Delete Record"
                        >
                          <Trash2 size={11} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. VINTAGE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full border border-slate-150 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400">
                <HelpCircle size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Wipe Ledger Entry?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Are you sure you want to permanently delete this transaction? This will instantly recalculate all running ledger balances. This action is irreversible.
                </p>
              </div>
            </div>

            <div className="flex space-x-2.5 pt-1.5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmDelete(deleteConfirmId)}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
