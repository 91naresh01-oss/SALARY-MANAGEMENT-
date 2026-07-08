/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { 
  getMonthlySummary, 
  getCategoryExpenseData, 
  exportToCSV, 
  calculateRunningBalances 
} from '../utils/storage';
import { 
  FileSpreadsheet, 
  Printer, 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight, 
  PieChart, 
  BarChart4, 
  CalendarDays,
  Award
} from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  onTriggerPrint: () => void;
}

export default function Reports({ transactions, onTriggerPrint }: ReportsProps) {
  
  // 1. Group transaction sums by month
  const monthlySummary = useMemo(() => {
    return getMonthlySummary(transactions);
  }, [transactions]);

  // 2. Aggregate debit expenditures by category
  const categoryExpenses = useMemo(() => {
    return getCategoryExpenseData(transactions);
  }, [transactions]);

  // 3. Prepare Excel CSV and trigger download
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('The ledger is empty. Please record some transactions before exporting.');
      return;
    }
    const balances = calculateRunningBalances(transactions);
    const csvContent = exportToCSV(transactions, balances);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Salary_Ledger_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Generate category accent colors dynamically
  const getCategoryColor = (index: number) => {
    const colors = [
      'bg-indigo-500', 'bg-rose-500', 'bg-teal-500', 'bg-amber-500', 
      'bg-purple-500', 'bg-emerald-500', 'bg-blue-500', 'bg-orange-500',
      'bg-cyan-500', 'bg-lime-500', 'bg-pink-500', 'bg-fuchsia-500'
    ];
    return colors[index % colors.length];
  };

  const getCategoryTextColor = (index: number) => {
    const colors = [
      'text-indigo-600 dark:text-indigo-400', 'text-rose-600 dark:text-rose-400', 
      'text-teal-600 dark:text-teal-400', 'text-amber-600 dark:text-amber-400', 
      'text-purple-600 dark:text-purple-400', 'text-emerald-600 dark:text-emerald-400', 
      'text-blue-600 dark:text-blue-400', 'text-orange-600 dark:text-orange-400',
      'text-cyan-600 dark:text-cyan-400', 'text-lime-600 dark:text-lime-400', 
      'text-pink-600 dark:text-pink-400', 'text-fuchsia-600 dark:text-fuchsia-400'
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-4 md:space-y-6">
      
      {/* 1. REPORT TOOLBAR CONTROL PANEL */}
      <div className="bg-white dark:bg-slate-900 rounded-xl md:rounded-2xl p-3 md:p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h3 className="font-extrabold text-sm sm:text-base md:text-lg text-slate-800 dark:text-slate-100">
            Ledger Financial Reporting
          </h3>
          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
            Generate and export ledger statements, cash flows, and category distributions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {/* Export CSV (Excel) */}
          <button
            onClick={handleExportCSV}
            className="flex-1 md:flex-initial bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-[11px] md:text-xs font-bold py-1.5 md:py-2.5 px-2.5 md:px-4 rounded-lg md:rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            CSV Export
          </button>

          {/* Export PDF (via System Print Option) */}
          <button
            onClick={onTriggerPrint}
            className="flex-1 md:flex-initial bg-rose-600 hover:bg-rose-500 text-white text-[11px] md:text-xs font-bold py-1.5 md:py-2.5 px-2.5 md:px-4 rounded-lg md:rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Statement
          </button>

          {/* Direct Print Ledger */}
          <button
            onClick={onTriggerPrint}
            className="flex-1 md:flex-initial bg-slate-800 hover:bg-slate-700 dark:bg-slate-750 dark:hover:bg-slate-650 text-white text-[11px] md:text-xs font-bold py-1.5 md:py-2.5 px-2.5 md:px-4 rounded-lg md:rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* 2. DUAL COLUMN CHARTS LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
        
        {/* Left Column: Category Wise Bento Spending Progress list */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-3.5 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2 sm:pb-3">
            <PieChart className="w-4 h-4 text-rose-500" />
            <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wide">
              Category-wise Outflow Allocation
            </h4>
          </div>

          {categoryExpenses.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs font-medium">
              No debit/payout transactions recorded to compute category distribution.
            </div>
          ) : (
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {categoryExpenses.map((cat, idx) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <span className={`w-2.5 h-2.5 rounded-full ${getCategoryColor(idx)}`}></span>
                      {cat.category}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {formatCurrency(cat.amount)} ({Math.round(cat.percentage)}%)
                    </span>
                  </div>
                  
                  {/* Tailwind native rounded bar indicator */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getCategoryColor(idx)} rounded-full transition-all duration-500`}
                      style={{ width: `${cat.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Monthly Bar Comparison SVG Layout */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-xl md:rounded-2xl p-3.5 md:p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-2 sm:pb-3">
            <BarChart4 className="w-4 h-4 text-teal-500" />
            <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wide">
              Monthly Inflow vs Outflow Comparison
            </h4>
          </div>

          {monthlySummary.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs font-medium">
              Insufficient monthly timeline records to compile chart visualizations.
            </div>
          ) : (
            <div className="space-y-3">
              {/* past 4 months layout */}
              <div className="space-y-2.5">
                {monthlySummary.slice(0, 4).map((m) => {
                  const maxAmt = Math.max(...monthlySummary.map(item => Math.max(item.credit, item.debit, 1)));
                  const creditPercentage = (m.credit / maxAmt) * 100;
                  const debitPercentage = (m.debit / maxAmt) * 100;

                  return (
                    <div key={m.key} className="space-y-1.5 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-1">
                        <span className="text-slate-700 dark:text-slate-300 font-extrabold flex items-center gap-1">
                          <CalendarDays size={13} />
                          {m.monthName}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${m.savings >= 0 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                          Saved: {formatCurrency(m.savings)}
                        </span>
                      </div>

                      {/* Stacked comparison bars */}
                      <div className="space-y-1">
                        {/* Credit row */}
                        <div className="flex items-center space-x-2">
                          <span className="text-[9px] font-bold w-12 text-slate-400">CREDIT</span>
                          <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                              style={{ width: `${creditPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold w-14 text-right">
                            {formatCurrency(m.credit)}
                          </span>
                        </div>

                        {/* Debit row */}
                        <div className="flex items-center space-x-2">
                          <span className="text-[9px] font-bold w-12 text-slate-400">DEBIT</span>
                          <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-rose-500 rounded-full transition-all duration-500"
                              style={{ width: `${debitPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold w-14 text-right">
                            {formatCurrency(m.debit)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* 3. YEARLY SUMMARIZED LEDGER TABLE */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-md">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800/60 pb-3">
          <Award size={18} className="text-amber-500" />
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wide">
            Yearly Statement Timeline breakdown
          </h4>
        </div>

        {monthlySummary.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs font-semibold">
            No transaction records found to compile yearly timeline ledger.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400 uppercase">
                  <th className="py-3 px-2">Ledger Month Period</th>
                  <th className="py-3 px-2 text-right">Credit (Salary & Inputs)</th>
                  <th className="py-3 px-2 text-right">Debit (Expenditure Outflow)</th>
                  <th className="py-3 px-2 text-right">Monthly Cash Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                {monthlySummary.map((m) => (
                  <tr key={m.key} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/25 transition-colors">
                    <td className="py-3 px-2 font-sans font-bold text-slate-700 dark:text-slate-300">
                      {m.monthName}
                    </td>
                    <td className="py-3 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(m.credit)}
                    </td>
                    <td className="py-3 px-2 text-right font-extrabold text-rose-600 dark:text-rose-400">
                      {formatCurrency(m.debit)}
                    </td>
                    <td className={`py-3 px-2 text-right font-black ${
                      m.savings >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {formatCurrency(m.savings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
