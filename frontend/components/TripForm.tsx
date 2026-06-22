'use client';

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Compass, Sparkles, MapPin, Calendar, DollarSign } from 'lucide-react';

const tripSchema = z.object({
  destination: z.string().min(1, 'Destination is required'),
  durationDays: z
    .number()
    .int()
    .min(1, 'Duration must be at least 1 day')
    .max(14, 'Max duration is 14 days'),
  budgetTier: z.enum(['Low', 'Medium', 'High']),
  interests: z.array(z.string()).min(1, 'Select at least one interest'),
});

type TripFormInput = z.infer<typeof tripSchema>;

interface TripFormProps {
  onSubmit: (data: TripFormInput) => Promise<void>;
  isLoading: boolean;
}

const INTEREST_OPTIONS = [
  { id: 'Food', label: 'Food 🍲' },
  { id: 'Culture', label: 'Culture 🏛️' },
  { id: 'Adventure', label: 'Adventure 🧗' },
  { id: 'Shopping', label: 'Shopping 🛍️' },
  { id: 'Nature', label: 'Nature 🌲' },
  { id: 'Nightlife', label: 'Nightlife 🍻' },
  { id: 'Photography', label: 'Photography 📷' },
];

export const TripForm: React.FC<TripFormProps> = ({ onSubmit, isLoading }) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TripFormInput>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      destination: '',
      durationDays: 3,
      budgetTier: 'Medium',
      interests: [],
    },
  });

  const selectedInterests = watch('interests');

  const handleInterestToggle = (interestId: string) => {
    if (selectedInterests.includes(interestId)) {
      setValue(
        'interests',
        selectedInterests.filter((id) => id !== interestId)
      );
    } else {
      setValue('interests', [...selectedInterests, interestId]);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl transition-all"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <Compass className="w-6 h-6 text-teal-500 dark:text-teal-400" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Plan New Adventure</h2>
      </div>

      {/* Destination */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Where do you want to go?
        </label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            {...register('destination')}
            type="text"
            placeholder="e.g. Tokyo, Paris, Bali"
            disabled={isLoading}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition disabled:opacity-50 dark:text-white"
          />
        </div>
        {errors.destination && (
          <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.destination.message}</p>
        )}
      </div>

      {/* Duration */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Number of Days
        </label>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            {...register('durationDays', { valueAsNumber: true })}
            type="number"
            min="1"
            max="14"
            disabled={isLoading}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition disabled:opacity-50 dark:text-white"
          />
        </div>
        {errors.durationDays && (
          <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.durationDays.message}</p>
        )}
      </div>

      {/* Budget Tier */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Budget Tier
        </label>
        <Controller
          name="budgetTier"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-3 gap-3">
              {(['Low', 'Medium', 'High'] as const).map((tier) => {
                const isSelected = field.value === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    disabled={isLoading}
                    onClick={() => field.onChange(tier)}
                    className={`py-3 px-4 rounded-xl border text-sm font-semibold flex flex-col items-center justify-center gap-1 transition ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    {tier}
                  </button>
                );
              })}
            </div>
          )}
        />
        {errors.budgetTier && (
          <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.budgetTier.message}</p>
        )}
      </div>

      {/* Interests */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Interests & Preferences
        </label>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => {
            const isSelected = selectedInterests.includes(interest.id);
            return (
              <button
                key={interest.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleInterestToggle(interest.id)}
                className={`py-2 px-3 rounded-full text-xs font-semibold border transition ${
                  isSelected
                    ? 'border-teal-500 bg-teal-500 text-white shadow-md shadow-teal-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {interest.label}
              </button>
            );
          })}
        </div>
        {errors.interests && (
          <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.interests.message}</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3.5 px-4 rounded-xl bg-gradient-premium hover:opacity-95 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 disabled:opacity-50 transition active:scale-[0.98]"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Crafting Itinerary...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>Generate Trip</span>
          </>
        )}
      </button>
    </form>
  );
};
