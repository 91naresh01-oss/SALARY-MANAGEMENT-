/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Transaction } from '../types';
import { saveTransactions } from '../utils/storage';
import { 
  Download, 
  Upload, 
  Trash2, 
  ShieldCheck, 
  AlertTriangle,
  RefreshCw,
  FolderSync,
  X,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface SettingsProps {
  transactions: Transaction[];
  onWipeData: () => void;
  onRestoreData: (txs: Transaction[]) => void;
  onShowNotification: (msg: string) => void;
}

export default function Settings({
  transactions,
  onWipeData,
  onRestoreData,
  onShowNotification,
}: SettingsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);

  // 1. Download Backup as JSON File
  const handleDownloadBackup = () => {
    if (transactions.length === 0) {
      alert('The ledger has no logs. Record some entries before downloading a backup.');
      return;
    }
    const dataStr = JSON.stringify(transactions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Salary_Ledger_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowNotification('Backup downloaded successfully');
  };

  // 2. Restore/Merge Data from JSON File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (Array.isArray(importedData)) {
          // Validate structure of first item if exists
          let isValid = true;
          if (importedData.length > 0) {
            const first = importedData[0];
            if (!first.id || !first.date || !first.type || typeof first.amount !== 'number') {
              isValid = false;
            }
          }

          if (isValid) {
            // Filter out exact duplicate IDs if any, and merge
            const existingIds = new Set(transactions.map(tx => tx.id));
            const newEntries = importedData.filter(tx => !existingIds.has(tx.id));
            
            if (newEntries.length === 0) {
              onShowNotification('Backup loaded: No new unique records to merge');
            } else {
              const merged = [...transactions, ...newEntries];
              onRestoreData(merged);
              onShowNotification(`Successfully merged ${newEntries.length} new ledger entries`);
            }
          } else {
            alert('Error: Selected backup file does not match the valid Salary Ledger database schema.');
          }
        } else {
          alert('Error: Selected backup file has an invalid format.');
        }
      } catch (err) {
        alert('Failed to parse file. Ensure it is a valid backup JSON file.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmWipe = () => {
    onWipeData();
    setShowWipeConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      
      {/* 1. COMPACT PRIVACY SHIELD BLOCK */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xs flex items-start gap-4">
        <div className="p-3 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-2xl shrink-0">
          <ShieldCheck size={28} />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">
            100% Client-Side Privacy Secured
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            All salary calculations, receipt attachments, and notes remain encrypted directly on your local device. We never transfer your personal budget data to external servers. To guard against loss due to browser storage resets, please download periodic backups below.
          </p>
        </div>
      </div>

      {/* 2. LEDGER SETTINGS MANAGEMENT BLOCK */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-md space-y-6">
        <div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
            Database Maintenance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage files to back up or restore ledger transactions smoothly.
          </p>
        </div>

        <div className="space-y-5">
          
          {/* JSON Export item */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <h5 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                Backup Ledger Database
              </h5>
              <p className="text-[11px] text-slate-400 max-w-md">
                Download a secure JSON copy containing all your transaction histories, categories, payment methods, and notes. Save this file anywhere safe.
              </p>
            </div>
            <button
              onClick={handleDownloadBackup}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Download size={14} />
              Save JSON Backup
            </button>
          </div>

          {/* JSON Import/Restore item */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <h5 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                Restore Data Backup
              </h5>
              <p className="text-[11px] text-slate-400 max-w-md">
                Upload a previously exported JSON backup file to merge missing ledger entries directly with your active database without wiping existing logs.
              </p>
            </div>
            
            <div className="w-full sm:w-auto">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".json"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Upload size={14} />
                Upload Backup file
              </button>
            </div>
          </div>

          {/* Dangerous Factory Reset ledger */}
          <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <h5 className="font-bold text-sm text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle size={16} />
                Factory Reset Ledger
              </h5>
              <p className="text-[11px] text-slate-400 max-w-md">
                Instantly clear all logs, balances, and attachments from your local database, returning it to pristine initial factory defaults. Make sure you have exported a copy first!
              </p>
            </div>
            <button
              onClick={() => setShowWipeConfirm(true)}
              className="w-full sm:w-auto bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
            >
              Clear Database
            </button>
          </div>

        </div>
      </div>

      {/* Safety confirmation dialog wipe */}
      {showWipeConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full border border-slate-150 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400">
                <AlertTriangle size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">Full Database Wipe?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Are you absolutely sure you want to delete every record in your ledger notebook? This action cannot be undone. We recommend saving a backup JSON before performing this step.
                </p>
              </div>
            </div>

            <div className="flex space-x-2.5 pt-1.5">
              <button
                onClick={() => setShowWipeConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmWipe}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                Reset Database
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
