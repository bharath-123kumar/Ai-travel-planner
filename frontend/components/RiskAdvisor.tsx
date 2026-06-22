'use client';

import React, { useState } from 'react';
import { ITrip } from '../types';
import { ShieldAlert, AlertTriangle, Info, ShieldCheck, HeartPulse, UserCheck } from 'lucide-react';

interface RiskAdvisorProps {
  trip: ITrip;
}

export const RiskAdvisor: React.FC<RiskAdvisorProps> = ({ trip }) => {
  const [activeTab, setActiveTab] = useState<'safety' | 'scams' | 'health' | 'culture'>('safety');

  const risk = trip.riskAdvisor || {
    safetyTips: ['Avoid unlit streets at night.', 'Keep copy of passport on your phone.'],
    scamAwareness: ['Beware of unlicensed taxis at airport.', 'Ignore street vendors offering free gifts.'],
    weatherWarnings: ['Check local forecasts for seasonal rain patterns.'],
    healthPrecautions: ['Drink only bottled water.', 'Use insect repellent.'],
    localEtiquette: ['Always remove shoes before entering traditional homes.', 'Tipping is optional.'],
  };

  const tabs = [
    { id: 'safety', label: 'Safety & Security', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'scams', label: 'Scam Alerts', icon: <AlertTriangle className="w-4 h-4 text-amber-500" /> },
    { id: 'health', label: 'Health Advisory', icon: <HeartPulse className="w-4 h-4 text-emerald-500" /> },
    { id: 'culture', label: 'Local Etiquette', icon: <UserCheck className="w-4 h-4 text-indigo-500" /> },
  ];

  const getTabClass = (tabId: string) => {
    if (activeTab !== tabId) return 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50';
    switch (tabId) {
      case 'safety':
        return 'bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-100';
      case 'scams':
        return 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100';
      case 'health':
        return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100';
      case 'culture':
        return 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/40 dark:text-indigo-100';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'safety':
        return (
          <div className="space-y-3">
            <div className="flex gap-2 items-center text-rose-500 bg-rose-50 dark:bg-rose-950/20 p-3 rounded-xl border border-rose-100 dark:border-rose-900/30">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <div className="text-xs font-semibold">
                <span className="font-bold">Weather Warning: </span>
                {risk.weatherWarnings && risk.weatherWarnings.length > 0
                  ? risk.weatherWarnings[0]
                  : 'No critical weather warnings reported for this season.'}
              </div>
            </div>
            <ul className="space-y-2.5">
              {risk.safetyTips.map((tip, idx) => (
                <li key={idx} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <span className="text-teal-500 dark:text-teal-400 font-bold">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      case 'scams':
        return (
          <ul className="space-y-2.5">
            {risk.scamAwareness.map((scam, idx) => (
              <li key={idx} className="flex gap-2.5 items-start p-3 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-900/20 rounded-xl text-sm text-slate-700 dark:text-slate-300">
                <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{scam}</span>
              </li>
            ))}
          </ul>
        );
      case 'health':
        return (
          <ul className="space-y-2.5">
            {risk.healthPrecautions.map((precaution, idx) => (
              <li key={idx} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-emerald-500 dark:text-emerald-400 font-bold">•</span>
                <span>{precaution}</span>
              </li>
            ))}
          </ul>
        );
      case 'culture':
        return (
          <ul className="space-y-2.5">
            {risk.localEtiquette.map((etiquette, idx) => (
              <li key={idx} className="flex gap-3 items-start p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-sm text-slate-700 dark:text-slate-300">
                <Info className="w-4.5 h-4.5 text-teal-500 shrink-0 mt-0.5" />
                <span>{etiquette}</span>
              </li>
            ))}
          </ul>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md transition-colors duration-200">
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
        <ShieldCheck className="w-6 h-6 text-teal-500 dark:text-teal-400" />
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Smart Travel Risk Advisor</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Local advice synthesized by Gemini AI</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-100 dark:border-slate-800 pb-2 mb-4 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition shrink-0 ${getTabClass(tab.id)}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="min-h-[140px]">{renderContent()}</div>
    </div>
  );
};
