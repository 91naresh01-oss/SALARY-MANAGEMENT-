/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Transaction, CREDIT_CATEGORIES, DEBIT_CATEGORIES } from '../types';
import { X, Calculator as CalcIcon, Image as ImageIcon, Check, Paperclip, Calendar } from 'lucide-react';
import Calculator from './Calculator';

interface TransactionFormProps {
  transactionToEdit: Transaction | null;
  onSave: (tx: Omit<Transaction, 'id'> & { id?: string }) => void;
  onClose: () => void;
}

export default function TransactionForm({ transactionToEdit, onSave, onClose }: TransactionFormProps) {
  // Form states
  const [type, setType] = useState<'credit' | 'debit'>('debit');
  const [date, setDate] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<Transaction['paymentMethod']>('Cash');
  const [party, setParty] = useState<string>('');
  const [attachment, setAttachment] = useState<string>('');
  
  // UI states
  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize values when opening (or editing)
  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type);
      setDate(transactionToEdit.date);
      setAmount(transactionToEdit.amount.toString());
      setCategory(transactionToEdit.category);
      setTitle(transactionToEdit.title);
      setNotes(transactionToEdit.notes);
      setPaymentMethod(transactionToEdit.paymentMethod);
      setParty(transactionToEdit.party || '');
      setAttachment(transactionToEdit.attachment || '');
      setImagePreview(transactionToEdit.attachment || '');
    } else {
      // Set default date-time to local current time
      const now = new Date();
      const tzOffset = now.getTimezoneOffset() * 60000; // offset in milliseconds
      const localISOTime = new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
      setDate(localISOTime);
      setType('debit');
      setAmount('');
      setCategory(DEBIT_CATEGORIES[0]);
      setTitle('');
      setNotes('');
      setPaymentMethod('Cash');
      setParty('');
      setAttachment('');
      setImagePreview('');
    }
  }, [transactionToEdit]);

  // Adjust category when type changes
  const handleTypeChange = (newType: 'credit' | 'debit') => {
    setType(newType);
    if (newType === 'credit') {
      setCategory(CREDIT_CATEGORIES[0]);
    } else {
      setCategory(DEBIT_CATEGORIES[0]);
    }
  };

  // Handle Image upload and compression
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400;
        const MAX_HEIGHT = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6); // 60% quality is very compact!
          setAttachment(compressedBase64);
          setImagePreview(compressedBase64);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleClearAttachment = () => {
    setAttachment('');
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Please enter a valid positive transaction amount.');
      return;
    }

    onSave({
      id: transactionToEdit?.id,
      type,
      date,
      amount: parsedAmount,
      category,
      title: title.trim() || category,
      notes: notes.trim(),
      paymentMethod,
      party: party.trim() || undefined,
      attachment: attachment || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-3.5 sm:p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <h3 className="font-extrabold text-sm sm:text-lg text-slate-800 dark:text-slate-100">
            {transactionToEdit ? 'Edit Ledger Record' : 'Write New Ledger Record'}
          </h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-3.5 sm:p-5 overflow-y-auto space-y-3 text-xs sm:text-sm">
          
          {/* Credit vs Debit Radio Tabs */}
          <div>
            <span className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Ledger Column Type</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange('credit')}
                className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 border-2 transition-all cursor-pointer text-xs sm:text-sm ${
                  type === 'credit'
                    ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Salary / Credit
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('debit')}
                className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 border-2 transition-all cursor-pointer text-xs sm:text-sm ${
                  type === 'debit'
                    ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                Expense / Debit
              </button>
            </div>
          </div>

          {/* Date & Time Input */}
          <div className="relative">
            <label className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Date & Time</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
              <input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full pl-8 pr-3 py-1.5 sm:py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 font-medium text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Amount Input with Calculator Attachment */}
          <div className="relative">
            <label className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Amount (INR)</label>
            <div className="flex space-x-1.5">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400 font-bold text-xs sm:text-base">₹</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                  className="w-full pl-6 pr-3 py-1.5 sm:py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-extrabold text-slate-800 dark:text-slate-100 text-xs sm:text-lg"
                />
              </div>
              
              {/* Quick Math Calculator Popover Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCalculator(!showCalculator)}
                  className={`p-1.5 sm:p-3 h-full rounded-lg sm:rounded-xl border transition-all cursor-pointer ${
                    showCalculator 
                      ? 'bg-emerald-500 text-white border-emerald-500' 
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                  title="Open calculation keypad"
                >
                  <CalcIcon size={16} />
                </button>

                {/* Calculator Dropdown Overlay */}
                {showCalculator && (
                  <div className="absolute right-0 bottom-full mb-2 z-50">
                    <Calculator
                      initialValue={amount}
                      onUseValue={(val) => setAmount(val.toString())}
                      onClose={() => setShowCalculator(false)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Category Selection */}
          <div>
            <label className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-2.5 py-1.5 sm:py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 font-medium text-xs sm:text-sm"
            >
                {type === 'credit'
                  ? CREDIT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))
                  : DEBIT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
              </select>
            </div>

          {/* Payment Method & Person/Shop name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as Transaction['paymentMethod'])}
                className="w-full px-2.5 py-1.5 sm:py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 font-medium text-xs sm:text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI (GPay/PhonePe)</option>
                <option value="Bank">Direct Bank Transfer</option>
                <option value="Card">Debit/Credit Card</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Person / Shop Name (Optional)</label>
              <input
                type="text"
                value={party}
                onChange={(e) => setParty(e.target.value)}
                placeholder="E.g., Ramesh Kirana store"
                className="w-full px-2.5 py-1.5 sm:py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 font-medium text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Image Upload Receipt Attachment */}
          <div>
            <label className="block font-bold mb-1 text-[10px] uppercase tracking-wider text-slate-400">Photo / Receipt Copy (Optional)</label>
            <div className="flex items-center space-x-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 font-semibold text-xs text-slate-600 dark:text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Paperclip size={12} />
                Attach Receipt
              </button>
              
              {imagePreview && (
                <span className="text-xs text-slate-500 truncate max-w-[150px]">
                  Receipt added
                </span>
              )}
            </div>

            {/* Receipt Preview Container */}
            {imagePreview && (
              <div className="mt-3 inline-flex items-center gap-3 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800 relative">
                <img 
                  src={imagePreview} 
                  alt="Receipt Preview" 
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleClearAttachment}
                  className="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-500 text-white rounded-full p-1 leading-none text-[10px] transition-all"
                  title="Remove image"
                >
                  <X size={10} />
                </button>
              </div>
            )}
          </div>

          {/* Action Trigger Buttons */}
          <div className="pt-2 flex space-x-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-lg sm:rounded-xl transition-all cursor-pointer text-xs sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs sm:text-sm"
            >
              <Check size={14} />
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
