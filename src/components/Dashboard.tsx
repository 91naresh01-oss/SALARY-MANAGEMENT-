/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Transaction, LedgerStats } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  BookOpen, 
  Calendar,
  AlertCircle,
  Eye,
  User,
  FileText
} from 'lucide-react';

interface DashboardProps {
  stats: LedgerStats;
  todayTransactions: Transaction[];
  runningBalances: Map<string, number>;
  onAddClick: () => void;
  onViewAllClick: () => void;
  onEditClick: (tx: Transaction) => void;
}

export default function Dashboard({
  stats,
  todayTransactions,
  runningBalances,
  onAddClick,
  onViewAllClick,
  onEditClick,
}: DashboardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      
      {/* 1. KEY HERO STATS */}
      <div className="grid grid-cols-3 gap-1.5 md:gap-4">
        
        {/* Net Running Balance Card */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-2 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs relative overflow-hidden group">
          <div className="space-y-0.5 md:space-y-1 relative z-10">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Balance
            </span>
            <div className={`text-sm sm:text-xl md:text-3xl font-black tracking-tight truncate ${stats.currentBalance >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatCurrency(stats.currentBalance)}
            </div>
            <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 flex items-center gap-0.5 md:gap-1 leading-none mt-0.5 truncate">
              <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              Live value
            </span>
          </div>
          <div className="hidden sm:block text-slate-100 dark:text-slate-800/30 absolute -right-2 -bottom-2 z-0 transform rotate-12 group-hover:scale-110 transition-transform duration-300">
            <Wallet size={110} />
          </div>
        </div>

        {/* Total Credit Card */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-2 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs relative overflow-hidden group">
          <div className="space-y-0.5 md:space-y-1 relative z-10">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 md:gap-1">
              <TrendingUp className="w-2.5 h-2.5 sm:w-[14px] sm:h-[14px]" /> <span className="truncate">Credit</span>
            </span>
            <div className="text-sm sm:text-xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400 truncate">
              {formatCurrency(stats.totalCredit)}
            </div>
            <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 block leading-none mt-0.5 truncate">
              Total credit
            </span>
          </div>
          <div className="hidden sm:block text-emerald-500/5 dark:text-emerald-500/5 absolute -right-2 -bottom-2 z-0 transform rotate-12 group-hover:scale-110 transition-transform duration-300">
            <ArrowUpRight size={110} />
          </div>
        </div>

        {/* Total Debit Card */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-2 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs relative overflow-hidden group">
          <div className="space-y-0.5 md:space-y-1 relative z-10">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-0.5 md:gap-1">
              <TrendingDown className="w-2.5 h-2.5 sm:w-[14px] sm:h-[14px]" /> <span className="truncate">Debit</span>
            </span>
            <div className="text-sm sm:text-xl md:text-3xl font-black tracking-tight text-rose-600 dark:text-rose-400 truncate">
              {formatCurrency(stats.totalDebit)}
            </div>
            <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 block leading-none mt-0.5 truncate">
              Total debit
            </span>
          </div>
          <div className="hidden sm:block text-rose-500/5 dark:text-rose-500/5 absolute -right-2 -bottom-2 z-0 transform rotate-12 group-hover:scale-110 transition-transform duration-300">
            <ArrowDownLeft size={110} />
          </div>
        </div>

      </div>

      {/* 3. QUICK ACTIONS & TODAY'S LEDGER ENTRIES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-6">
        
        {/* Manual Record Launcher */}
        <div className="lg:col-span-1">
          <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-3.5 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs space-y-3">
            <div className="flex items-center gap-1.5 md:gap-2">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500" />
              <h3 className="font-extrabold text-sm sm:text-base md:text-lg text-slate-800 dark:text-slate-100">
                Ledger Workspace
              </h3>
            </div>

            <button
              onClick={onAddClick}
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold py-2 md:py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 md:gap-2 group cursor-pointer text-xs sm:text-sm"
            >
              <Plus className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] group-hover:rotate-90 transition-transform duration-200" />
              Add Ledger Entry
            </button>
          </div>
        </div>

        {/* Today's Ledger Logs */}
        <div className="lg:col-span-2">
          <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-3.5 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs flex flex-col h-full">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-1.5 md:gap-2">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500" />
                <h3 className="font-extrabold text-sm sm:text-base md:text-lg text-slate-800 dark:text-slate-100">
                  Today's Ledger Logs
                </h3>
              </div>
              <span className="text-[10px] sm:text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-full">
                {todayTransactions.length} {todayTransactions.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {/* List Container */}
            <div className="flex-1 overflow-y-auto max-h-[180px] sm:max-h-[220px] space-y-2 pr-1">
              {todayTransactions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-6 text-slate-400 dark:text-slate-500 space-y-1">
                  <AlertCircle className="w-6 h-6 sm:w-8 sm:h-8 stroke-[1.5]" />
                  <p className="text-[11px] font-semibold">No transactions logged today yet</p>
                  <p className="text-[10px] text-slate-400">Click Add Ledger Entry to record salary credits or payouts.</p>
                </div>
              ) : (
                [...todayTransactions]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((tx) => {
                  const runningBal = runningBalances.get(tx.id) || 0;
                  const prevBal = tx.type === 'credit' ? runningBal - tx.amount : runningBal + tx.amount;
                  return (
                    <div 
                      key={tx.id}
                      onClick={() => onEditClick(tx)}
                      className={`group flex items-start p-3 md:p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl border border-slate-150 dark:border-slate-800/60 transition-all cursor-pointer shadow-3xs ${
                        tx.type === 'credit' ? 'border-l-4 border-l-emerald-500' : 'border-l-4 border-l-rose-500'
                      }`}
                    >
                      {/* Left: Type Indicator Icon */}
                      <div className={`mr-2.5 md:mr-3 p-1.5 md:p-2 rounded-lg shrink-0 ${
                        tx.type === 'credit' 
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {tx.type === 'credit' ? <ArrowUpRight className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" /> : <ArrowDownLeft className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" />}
                      </div>

                      {/* Right: Content Container */}
                      <div className="flex-1 min-w-0 space-y-2">
                        {/* Top Row: Title, Category, Payment, Party Badges & Prominent Amount */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                          <div className="flex items-center gap-2 min-w-0 flex-wrap">
                            <span className="font-extrabold text-sm sm:text-base text-slate-800 dark:text-slate-100 truncate">
                              {tx.title}
                            </span>
                            {tx.title !== tx.category && (
                              <span className="px-1.5 py-0.5 text-[11px] sm:text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200/40 dark:border-slate-700/40 text-slate-600 dark:text-slate-300 font-bold font-sans rounded shrink-0">
                                {tx.category}
                              </span>
                            )}
                            
                            {/* Payment Method Badge */}
                            <span className="px-1.5 py-0.5 text-[11px] sm:text-xs bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/15 text-sky-600 dark:text-sky-400 rounded shrink-0 font-sans font-bold">
                              PAY: <span className="font-extrabold">{tx.paymentMethod}</span>
                            </span>

                            {/* Party Badge */}
                            {tx.party && (
                              <span className="px-1.5 py-0.5 text-[11px] sm:text-xs bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/15 text-amber-600 dark:text-amber-400 rounded flex items-center gap-1 shrink-0 font-sans font-bold">
                                <User size={11} className="shrink-0" />
                                PARTY: <span className="font-extrabold">{tx.party}</span>
                              </span>
                            )}
                          </div>

                          {/* Amount Column */}
                          <div className="flex items-baseline sm:items-end justify-between sm:justify-start sm:flex-col gap-2 sm:gap-0 shrink-0">
                            <span className={`font-black text-sm sm:text-base md:text-lg ${
                              tx.type === 'credit' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                            }`}>
                              {tx.type === 'credit' ? '+' : '-'} {formatCurrency(tx.amount)}
                            </span>
                            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold font-mono sm:hidden">
                              Bal: {formatCurrency(runningBal)}
                            </span>
                          </div>
                        </div>

                        {/* Separate Styled Sub-Row: Math Flow & Note Badge */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold font-mono border-t border-slate-100 dark:border-slate-800/40 pt-1.5">
                          {/* Math Flow calculation using arrows */}
                          <span className="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800/40 px-2 py-0.5 rounded-lg text-[10px] sm:text-xs text-slate-600 dark:text-slate-355 flex items-center gap-1 font-mono shrink-0">
                            <span>{formatCurrency(prevBal)}</span>
                            <span className="text-slate-300 dark:text-slate-600 font-sans">→</span>
                            <span className={tx.type === 'credit' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>
                              {tx.type === 'credit' ? '+' : '-'} {formatCurrency(tx.amount)}
                            </span>
                            <span className="text-slate-300 dark:text-slate-600 font-sans">→</span>
                            <span className="text-slate-900 dark:text-slate-200 font-bold">{formatCurrency(runningBal)}</span>
                          </span>

                          {/* Note Badge */}
                          {tx.notes && (
                            <>
                              <span className="text-slate-300 dark:text-slate-700 font-normal select-none">•</span>
                              <span className="px-1.5 py-0.5 text-[11px] sm:text-xs bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/15 text-emerald-600 dark:text-emerald-450 rounded flex items-center gap-1 shrink-0 max-w-[120px] sm:max-w-[180px] truncate font-sans" title={tx.notes}>
                                <FileText size={12} className="shrink-0" />
                                NOTE: <span className="font-extrabold truncate">{tx.notes}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* PC Balance Display on Right */}
                      <div className="hidden sm:block text-right pl-4 shrink-0 self-center">
                        <p className="text-xs sm:text-sm text-slate-400 font-semibold font-mono">
                          Bal: {formatCurrency(runningBal)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* View Ledger tab redirect */}
            {todayTransactions.length > 0 && (
              <button 
                onClick={onViewAllClick}
                className="mt-3 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1.5 py-1.5 hover:bg-emerald-500/5 rounded-lg transition-colors cursor-pointer"
              >
                <Eye size={13} />
                View Complete Historical Notebook
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
