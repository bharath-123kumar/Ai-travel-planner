'use client';

import React from 'react';
import { ITrip } from '../types';
import { Landmark, Star, DollarSign } from 'lucide-react';

interface HotelRecommendationsProps {
  trip: ITrip;
}

export const HotelRecommendations: React.FC<HotelRecommendationsProps> = ({ trip }) => {
  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Budget':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'Mid-range':
        return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20';
      case 'Luxury':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const floor = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i < floor
              ? 'fill-amber-400 text-amber-400'
              : 'text-slate-300 dark:text-slate-600'
          }`}
        />
      );
    }
    return <div className="flex gap-0.5">{stars}</div>;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md transition-colors duration-200">
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
        <Landmark className="w-6 h-6 text-teal-500 dark:text-teal-400" />
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Hotel Recommendations</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Top picks generated matching the budget tier</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trip.hotels.map((hotel, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between p-4 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 rounded-xl hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm transition shadow-sm"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getCategoryBadgeClass(hotel.category)}`}>
                  {hotel.category}
                </span>
                <div className="flex items-center gap-1">
                  {renderStars(hotel.rating)}
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    ({hotel.rating})
                  </span>
                </div>
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                {hotel.name}
              </h4>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/80 mt-4 pt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Est. Price / night</span>
              <div className="flex items-center text-sm font-extrabold text-teal-600 dark:text-teal-400">
                <DollarSign className="w-4 h-4 shrink-0" />
                <span>{hotel.pricePerNight}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
