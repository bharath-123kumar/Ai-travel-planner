'use client';

import React, { useState } from 'react';
import { ITrip, IActivity } from '../types';
import { Plus, Trash2, RefreshCw, Sun, Sunrise, Sunset, DollarSign, Calendar } from 'lucide-react';

interface ItineraryViewProps {
  trip: ITrip;
  onUpdateTrip: (updatedTrip: ITrip) => void;
  onAddActivity: (dayNumber: number, activity: Omit<IActivity, '_id'>) => Promise<void>;
  onRemoveActivity: (activityId: string) => Promise<void>;
  onRegenerateDay: (dayNumber: number, prompt: string) => Promise<void>;
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({
  trip,
  onUpdateTrip,
  onAddActivity,
  onRemoveActivity,
  onRegenerateDay,
}) => {
  const [activeDay, setActiveDay] = useState<number>(1);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');
  const [newCost, setNewCost] = useState<number>(0);
  const [newTime, setNewTime] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');

  const [regenPrompt, setRegenPrompt] = useState<string>('');
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [regenError, setRegenError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState<boolean>(false);

  // Get active day plan
  const activeDayPlan = trip.itinerary.find((d) => d.dayNumber === activeDay) || {
    dayNumber: activeDay,
    activities: [],
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    setIsAdding(true);
    try {
      await onAddActivity(activeDay, {
        title: newTitle,
        description: newDesc,
        estimatedCost: newCost,
        timeOfDay: newTime,
      });
      // Reset form
      setNewTitle('');
      setNewDesc('');
      setNewCost(0);
      setNewTime('Morning');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRegenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regenPrompt.trim()) return;

    setIsRegenerating(true);
    setRegenError(null);
    try {
      await onRegenerateDay(activeDay, regenPrompt);
      setRegenPrompt('');
    } catch (err: any) {
      console.error(err);
      setRegenError(err.response?.data?.message || err.message || 'Failed to regenerate day. Please try again.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const getTimeIcon = (time: string) => {
    switch (time) {
      case 'Morning':
        return <Sunrise className="w-5 h-5 text-amber-500" />;
      case 'Afternoon':
        return <Sun className="w-5 h-5 text-orange-500" />;
      case 'Evening':
        return <Sunset className="w-5 h-5 text-indigo-500" />;
      default:
        return <Sun className="w-5 h-5 text-teal-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Day Selector Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {trip.itinerary.map((day) => (
          <button
            key={day.dayNumber}
            onClick={() => {
              setActiveDay(day.dayNumber);
              setShowAddForm(false);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition shrink-0 ${
              activeDay === day.dayNumber
                ? 'bg-gradient-premium text-white shadow-md shadow-teal-500/10'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Day {day.dayNumber}
          </button>
        ))}
      </div>

      {/* Main Day Content card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md transition-colors duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Day {activeDay} Schedule</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Customizable daily routing</p>
          </div>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/30 text-sm font-bold transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Custom Activity
          </button>
        </div>

        {/* Add Activity Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="mb-8 p-5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-4 animate-fadeIn"
          >
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Add Custom Activity</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Visit Eiffel Tower"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Time of Day
                </label>
                <select
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none dark:text-white"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Cost (USD)
                </label>
                <input
                  type="number"
                  min="0"
                  value={newCost}
                  onChange={(e) => setNewCost(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Description
              </label>
              <textarea
                required
                rows={2}
                placeholder="Details about what you plan to do..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none dark:text-white resize-none"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAdding}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition disabled:opacity-50"
              >
                {isAdding ? 'Adding...' : 'Add Activity'}
              </button>
            </div>
          </form>
        )}

        {/* Timeline Activities List */}
        <div className="space-y-6">
          {activeDayPlan.activities.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">No activities planned for this day yet.</p>
          ) : (
            activeDayPlan.activities.map((act) => (
              <div
                key={act._id || act.title}
                className="group relative flex gap-4 p-4 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-800 rounded-xl transition shadow-sm"
              >
                <div className="flex flex-col items-center">
                  <div className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                    {getTimeIcon(act.timeOfDay)}
                  </div>
                  <div className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-800 mt-2 group-last:hidden" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {act.title}
                    </h4>
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>{act.estimatedCost} USD</span>
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                    {act.description}
                  </p>
                  <span className="inline-block text-[10px] font-semibold tracking-wide uppercase text-slate-400 dark:text-slate-500">
                    {act.timeOfDay}
                  </span>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => onRemoveActivity(act._id || '')}
                  className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-all"
                  title="Remove Activity"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Regenerate Day Section */}
        <div className="border-t border-slate-100 dark:border-slate-800 mt-8 pt-6">
          <form onSubmit={handleRegenSubmit} className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              AI Day Optimizer
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                disabled={isRegenerating}
                value={regenPrompt}
                onChange={(e) => setRegenPrompt(e.target.value)}
                placeholder="e.g. Change Day plan with more historical spots or budget-friendly ideas"
                className="flex-1 px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none dark:text-white"
              />
              <button
                type="submit"
                disabled={isRegenerating}
                className="flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-gradient-premium text-white text-sm font-bold hover:opacity-95 shadow transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
                <span>{isRegenerating ? 'Optimizing...' : 'Regenerate'}</span>
              </button>
            </div>
            {regenError && (
              <p className="text-xs text-rose-500 font-semibold mt-2">{regenError}</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
