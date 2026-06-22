'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { ITrip, IActivity, IPackingItem } from '../../types';
import { tripService } from '../../services/tripService';
import { Navbar } from '../../components/Navbar';
import { TripForm } from '../../components/TripForm';
import { ItineraryView } from '../../components/ItineraryView';
import { BudgetSummary } from '../../components/BudgetSummary';
import { HotelRecommendations } from '../../components/HotelRecommendations';
import { PackingList } from '../../components/PackingList';
import { RiskAdvisor } from '../../components/RiskAdvisor';
import { AlertCircle, Calendar, MapPin, Compass, Plus, Trash2, ShieldAlert } from 'lucide-react';

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [trips, setTrips] = useState<ITrip[]>([]);
  const [activeTrip, setActiveTrip] = useState<ITrip | null>(null);
  const [tripsLoading, setTripsLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);

  // Authenticated redirect guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  // Fetch trips on boot
  useEffect(() => {
    if (isAuthenticated) {
      fetchTrips();
    }
  }, [isAuthenticated]);

  const fetchTrips = async () => {
    setTripsLoading(true);
    setError(null);
    try {
      const data = await tripService.getTrips();
      setTrips(data);
      if (data.length > 0) {
        setActiveTrip(data[0]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch trips');
    } finally {
      setTripsLoading(false);
    }
  };

  const handleCreateTrip = async (formData: any) => {
    setActionLoading(true);
    setError(null);
    try {
      const newTrip = await tripService.createTrip(formData);
      setTrips((prev) => [newTrip, ...prev]);
      setActiveTrip(newTrip);
      setShowCreateForm(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate itinerary. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTrip = async (id: string) => {
    if (!confirm('Are you sure you want to delete this trip?')) return;
    setError(null);
    try {
      await tripService.deleteTrip(id);
      const updatedTrips = trips.filter((t) => t._id !== id);
      setTrips(updatedTrips);
      if (updatedTrips.length > 0) {
        setActiveTrip(updatedTrips[0]);
      } else {
        setActiveTrip(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete trip');
    }
  };

  const handleUpdateTripItems = async (items: IPackingItem[]) => {
    if (!activeTrip) return;
    try {
      const updated = await tripService.updateTrip(activeTrip._id, {
        packingList: items,
      });
      setActiveTrip(updated);
      setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update packing list');
    }
  };

  const handleAddActivity = async (dayNumber: number, activity: Omit<IActivity, '_id'>) => {
    if (!activeTrip) return;
    try {
      const updated = await tripService.addActivity(activeTrip._id, dayNumber, activity);
      setActiveTrip(updated);
      setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add activity');
      throw err;
    }
  };

  const handleRemoveActivity = async (activityId: string) => {
    if (!activeTrip) return;
    try {
      const updated = await tripService.removeActivity(activeTrip._id, activityId);
      setActiveTrip(updated);
      setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove activity');
    }
  };

  const handleRegenerateDay = async (dayNumber: number, prompt: string) => {
    if (!activeTrip) return;
    try {
      const updated = await tripService.regenerateDay(activeTrip._id, dayNumber, prompt);
      setActiveTrip(updated);
      setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to optimize day');
      throw err;
    }
  };

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Alert bar */}
        {error && (
          <div className="mb-6 flex gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-2xl text-sm font-semibold text-rose-500">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL (4 Cols on LG) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Create Trip Trigger */}
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold flex items-center justify-center gap-2 shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
            >
              <Plus className="w-5 h-5" />
              <span>{showCreateForm ? 'View Active Trip' : 'Create New Trip'}</span>
            </button>

            {/* Saved Trips List */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Saved Trips</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md">
                  {trips.length}
                </span>
              </div>

              {tripsLoading ? (
                <div className="space-y-2 py-4">
                  <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                  <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                </div>
              ) : trips.length === 0 ? (
                <div className="text-center py-6">
                  <Compass className="w-8 h-8 text-slate-350 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">No trips planned yet.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {trips.map((trip) => {
                    const isActive = activeTrip?._id === trip._id;
                    return (
                      <div
                        key={trip._id}
                        onClick={() => {
                          setActiveTrip(trip);
                          setShowCreateForm(false);
                        }}
                        className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition ${
                          isActive
                            ? 'border-teal-500 bg-teal-500/5 text-teal-600 dark:text-teal-400 font-bold'
                            : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-500' : 'text-slate-400'}`} />
                          <div className="truncate text-sm font-medium">
                            {trip.destination}
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0 font-medium ml-2">
                          {trip.durationDays}d
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Budget Summary Panel */}
            {activeTrip && !showCreateForm && (
              <BudgetSummary trip={activeTrip} />
            )}
          </div>

          {/* MAIN PANEL (8 Cols on LG) */}
          <div className="lg:col-span-8 space-y-6">
            
            {showCreateForm || !activeTrip ? (
              <TripForm onSubmit={handleCreateTrip} isLoading={actionLoading} />
            ) : (
              <div className="space-y-6">
                
                {/* Active Trip Header */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-200">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                        {activeTrip.destination}
                      </h2>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 rounded">
                        {activeTrip.budgetTier} Budget
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 font-medium">
                      <Calendar className="w-4 h-4" />
                      <span>{activeTrip.durationDays} Days Itinerary</span>
                      <span>•</span>
                      <span>{activeTrip.interests.join(', ')}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTrip(activeTrip._id)}
                    className="flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-rose-200 dark:border-rose-900/30 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/35 transition shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Trip
                  </button>
                </div>

                {/* Day-by-Day Itinerary timeline */}
                <ItineraryView
                  trip={activeTrip}
                  onUpdateTrip={setActiveTrip}
                  onAddActivity={handleAddActivity}
                  onRemoveActivity={handleRemoveActivity}
                  onRegenerateDay={handleRegenerateDay}
                />

                {/* Hotels Recommendations */}
                <HotelRecommendations trip={activeTrip} />

                {/* Weather-Aware Packing assistant */}
                <PackingList
                  trip={activeTrip}
                  onUpdateTrip={setActiveTrip}
                  onUpdateItems={handleUpdateTripItems}
                />

                {/* Smart Travel Risk Advisor */}
                <RiskAdvisor trip={activeTrip} />

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
