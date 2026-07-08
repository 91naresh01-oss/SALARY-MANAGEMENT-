/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Delete, Check, X, Percent, Divide, Asterisk, Minus, Plus } from 'lucide-react';

interface CalculatorProps {
  onUseValue: (val: number) => void;
  onClose: () => void;
  initialValue?: string;
}

export default function Calculator({ onUseValue, onClose, initialValue = '0' }: CalculatorProps) {
  const [expression, setExpression] = useState<string>('');
  const [displayValue, setDisplayValue] = useState<string>(initialValue === '0' ? '' : initialValue);
  const [shouldReset, setShouldReset] = useState<boolean>(false);

  const handleDigit = (digit: string) => {
    if (shouldReset) {
      setDisplayValue(digit);
      setShouldReset(false);
    } else {
      setDisplayValue((prev) => (prev === '0' ? digit : prev + digit));
    }
  };

  const handleDecimal = () => {
    if (shouldReset) {
      setDisplayValue('0.');
      setShouldReset(false);
      return;
    }
    if (!displayValue.includes('.')) {
      setDisplayValue((prev) => (prev === '' ? '0.' : prev + '.'));
    }
  };

  const handleOperator = (op: string) => {
    const currentNum = parseFloat(displayValue || '0');
    setExpression((prev) => `${prev} ${currentNum} ${op}`);
    setShouldReset(true);
  };

  const calculateResult = () => {
    if (!expression) return;
    const finalTerm = parseFloat(displayValue || '0');
    const fullExpr = `${expression} ${finalTerm}`;
    
    try {
      // Safe mathematical evaluation
      const tokens = fullExpr.trim().split(/\s+/);
      if (tokens.length < 3) return;
      
      let result = parseFloat(tokens[0]);
      for (let i = 1; i < tokens.length; i += 2) {
        const op = tokens[i];
        const nextVal = parseFloat(tokens[i + 1]);
        if (isNaN(nextVal)) continue;
        
        switch (op) {
          case '+':
            result += nextVal;
            break;
          case '-':
            result -= nextVal;
            break;
          case '*':
            result *= nextVal;
            break;
          case '/':
            result = nextVal !== 0 ? result / nextVal : 0;
            break;
        }
      }
      
      // Round to 2 decimal places
      const finalResult = Math.round(result * 100) / 100;
      setDisplayValue(finalResult.toString());
      setExpression('');
      setShouldReset(true);
    } catch (e) {
      setDisplayValue('Error');
      setExpression('');
      setShouldReset(true);
    }
  };

  const handleClear = () => {
    setDisplayValue('');
    setExpression('');
    setShouldReset(false);
  };

  const handleBackspace = () => {
    if (displayValue.length > 0) {
      setDisplayValue((prev) => prev.slice(0, -1));
    }
  };

  const handleUse = () => {
    // If there is an outstanding expression, calculate first
    let finalValue = parseFloat(displayValue || '0');
    if (expression) {
      const finalTerm = parseFloat(displayValue || '0');
      const fullExpr = `${expression} ${finalTerm}`;
      try {
        const tokens = fullExpr.trim().split(/\s+/);
        let result = parseFloat(tokens[0]);
        for (let i = 1; i < tokens.length; i += 2) {
          const op = tokens[i];
          const nextVal = parseFloat(tokens[i + 1]);
          if (!isNaN(nextVal)) {
            if (op === '+') result += nextVal;
            else if (op === '-') result -= nextVal;
            else if (op === '*') result *= nextVal;
            else if (op === '/') result = nextVal !== 0 ? result / nextVal : 0;
          }
        }
        finalValue = Math.round(result * 100) / 100;
      } catch (_) {}
    }
    onUseValue(finalValue);
    onClose();
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 w-72 flex flex-col pointer-events-auto">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quick Calculator</span>
        <button 
          type="button" 
          onClick={onClose} 
          className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Screen Display */}
      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl mb-4 text-right min-h-[64px] flex flex-col justify-end border border-slate-100 dark:border-slate-800/80">
        <div className="text-xs text-slate-400 font-mono truncate h-5">
          {expression}
        </div>
        <div className="text-2xl font-bold font-mono text-slate-800 dark:text-slate-100 truncate">
          {displayValue || '0'}
        </div>
      </div>

      {/* Button Grid */}
      <div className="grid grid-cols-4 gap-2 text-sm font-semibold font-mono">
        <button
          type="button"
          onClick={handleClear}
          className="p-3 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-xl transition-all"
        >
          C
        </button>
        <button
          type="button"
          onClick={() => handleOperator('/')}
          className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all flex items-center justify-center text-slate-600 dark:text-slate-300"
        >
          <Divide size={16} />
        </button>
        <button
          type="button"
          onClick={() => handleOperator('*')}
          className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all flex items-center justify-center text-slate-600 dark:text-slate-300"
        >
          <Asterisk size={16} />
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all flex items-center justify-center text-slate-600 dark:text-slate-300"
        >
          <Delete size={16} />
        </button>

        <button
          type="button"
          onClick={() => handleDigit('7')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          7
        </button>
        <button
          type="button"
          onClick={() => handleDigit('8')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          8
        </button>
        <button
          type="button"
          onClick={() => handleDigit('9')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          9
        </button>
        <button
          type="button"
          onClick={() => handleOperator('-')}
          className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all flex items-center justify-center text-slate-600 dark:text-slate-300"
        >
          <Minus size={16} />
        </button>

        <button
          type="button"
          onClick={() => handleDigit('4')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          4
        </button>
        <button
          type="button"
          onClick={() => handleDigit('5')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          5
        </button>
        <button
          type="button"
          onClick={() => handleDigit('6')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          6
        </button>
        <button
          type="button"
          onClick={() => handleOperator('+')}
          className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all flex items-center justify-center text-slate-600 dark:text-slate-300"
        >
          <Plus size={16} />
        </button>

        <button
          type="button"
          onClick={() => handleDigit('1')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          1
        </button>
        <button
          type="button"
          onClick={() => handleDigit('2')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          2
        </button>
        <button
          type="button"
          onClick={() => handleDigit('3')}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          3
        </button>
        <button
          type="button"
          onClick={calculateResult}
          className="p-3 bg-slate-900 dark:bg-slate-750 hover:bg-slate-800 dark:hover:bg-slate-650 text-white rounded-xl transition-all"
        >
          =
        </button>

        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="col-span-2 p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100 text-center"
        >
          0
        </button>
        <button
          type="button"
          onClick={handleDecimal}
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 shadow-xs rounded-xl transition-all text-slate-800 dark:text-slate-100"
        >
          .
        </button>
        <button
          type="button"
          onClick={handleUse}
          className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all flex flex-col items-center justify-center text-[10px] uppercase font-bold"
          title="Use calculated value"
        >
          <Check size={14} className="mb-0.5" />
          Use
        </button>
      </div>
    </div>
  );
}
