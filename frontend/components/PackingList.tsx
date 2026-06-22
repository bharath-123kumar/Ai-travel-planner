'use client';

import React, { useState } from 'react';
import { ITrip, IPackingItem } from '../types';
import { CheckSquare, Square, Luggage, Plus, Trash2 } from 'lucide-react';

interface PackingListProps {
  trip: ITrip;
  onUpdateTrip: (updatedTrip: ITrip) => void;
  onUpdateItems: (items: IPackingItem[]) => Promise<void>;
}

export const PackingList: React.FC<PackingListProps> = ({
  trip,
  onUpdateTrip,
  onUpdateItems,
}) => {
  const [newItemName, setNewItemName] = useState<string>('');
  const [newItemCategory, setNewItemCategory] = useState<string>('Clothing');
  const [isAdding, setIsAdding] = useState<boolean>(false);

  // Group items by category
  const categories = Array.from(new Set(trip.packingList.map((item) => item.category)));

  // Calculate packed progress
  const packedCount = trip.packingList.filter((item) => item.isPacked).length;
  const totalCount = trip.packingList.length;
  const progressPercent = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const handleTogglePacked = async (itemToToggle: IPackingItem) => {
    const updatedList = trip.packingList.map((item) => {
      if (item._id === itemToToggle._id || item.item === itemToToggle.item) {
        return { ...item, isPacked: !item.isPacked };
      }
      return item;
    });
    
    // Save to server
    await onUpdateItems(updatedList);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    setIsAdding(true);
    const updatedList = [
      ...trip.packingList,
      {
        item: newItemName,
        category: newItemCategory,
        isPacked: false,
      },
    ];

    try {
      await onUpdateItems(updatedList);
      setNewItemName('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteItem = async (itemToDelete: IPackingItem) => {
    const updatedList = trip.packingList.filter(
      (item) => item._id !== itemToDelete._id && item.item !== itemToDelete.item
    );
    await onUpdateItems(updatedList);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md transition-colors duration-200">
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
        <Luggage className="w-6 h-6 text-teal-500 dark:text-teal-400" />
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">AI Weather Packing Guide</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Custom list based on itinerary details</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2 mb-6">
        <div className="flex justify-between text-sm font-semibold text-slate-700 dark:text-slate-300">
          <span>Packing Progress</span>
          <span>{packedCount} / {totalCount} ({progressPercent}%)</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-premium h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Quick Add Custom Packing Item */}
      <form onSubmit={handleAddItem} className="flex gap-2 mb-6">
        <input
          type="text"
          required
          disabled={isAdding}
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Add custom item..."
          className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none dark:text-white"
        />
        <select
          value={newItemCategory}
          onChange={(e) => setNewItemCategory(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none dark:text-white"
        >
          <option value="Clothing">Clothing</option>
          <option value="Documents">Documents</option>
          <option value="Gear">Gear</option>
          <option value="Toiletries">Toiletries</option>
          <option value="Other">Other</option>
        </select>
        <button
          type="submit"
          disabled={isAdding}
          className="flex items-center justify-center p-2 rounded-lg bg-teal-500 hover:bg-teal-600 text-white transition disabled:opacity-50"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      {/* Category Accordion */}
      <div className="space-y-6">
        {categories.map((category) => {
          const categoryItems = trip.packingList.filter((item) => item.category === category);
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800/80 pb-1">
                {category}
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categoryItems.map((item) => (
                  <div
                    key={item._id || item.item}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition group shadow-sm"
                  >
                    <button
                      onClick={() => handleTogglePacked(item)}
                      className="flex items-center gap-3 text-left flex-1"
                    >
                      {item.isPacked ? (
                        <CheckSquare className="w-5 h-5 text-teal-500 shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />
                      )}
                      <span
                        className={`text-sm ${
                          item.isPacked
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-700 dark:text-slate-300 font-medium'
                        }`}
                      >
                        {item.item}
                      </span>
                    </button>

                    <button
                      onClick={() => handleDeleteItem(item)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 rounded transition"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
