'use client';

import React from 'react';
import { ITrip } from '../types';
import { DollarSign, Landmark, Train, Utensils, Compass, Wallet } from 'lucide-react';

interface BudgetSummaryProps {
  trip: ITrip;
}

export const BudgetSummary: React.FC<BudgetSummaryProps> = ({ trip }) => {
  const budget = trip.estimatedBudget;

  const categories = [
    { label: 'Accommodation', amount: budget.accommodation, icon: <Landmark className="w-4 h-4 text-sky-500" />, color: 'bg-sky-500' },
    { label: 'Transportation', amount: budget.transport, icon: <Train className="w-4 h-4 text-emerald-500" />, color: 'bg-emerald-500' },
    { label: 'Food & Dining', amount: budget.food, icon: <Utensils className="w-4 h-4 text-amber-500" />, color: 'bg-amber-500' },
    { label: 'Activities', amount: budget.activities, icon: <Compass className="w-4 h-4 text-indigo-500" />, color: 'bg-indigo-500' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md transition-colors duration-200">
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
        <Wallet className="w-6 h-6 text-teal-500 dark:text-teal-400" />
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Estimated Travel Budget</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Automated cost projections (USD)</p>
        </div>
      </div>

      {/* Total Cost Display */}
      <div className="mb-6 p-4 bg-teal-500/10 border border-teal-500/20 rounded-xl flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Projected Cost</span>
        <div className="flex items-center text-2xl font-black text-teal-600 dark:text-teal-400">
          <DollarSign className="w-6 h-6 stroke-[3]" />
          <span>{budget.total}</span>
        </div>
      </div>

      {/* Category Breakdowns */}
      <div className="space-y-4">
        {categories.map((cat, idx) => {
          const ratio = budget.total > 0 ? (cat.amount / budget.total) * 100 : 0;
          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                  {cat.icon}
                  <span>{cat.label}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">${cat.amount}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`${cat.color} h-full transition-all duration-300`}
                  style={{ width: `${ratio}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
