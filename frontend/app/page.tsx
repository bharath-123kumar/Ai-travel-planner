'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';
import { Compass, Sparkles, Luggage, ShieldCheck, ArrowRight, MapPin } from 'lucide-react';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-teal-500" />,
      title: 'AI Itinerary Generation',
      desc: 'Instantly construct day-by-day schedules customized to your timeframe, budget, and travel interests.',
    },
    {
      icon: <Luggage className="w-6 h-6 text-sky-500" />,
      title: 'Weather-Aware Packing Assistant',
      desc: 'Never forget essentials. Receive a dynamic checklist customized to your destination climate and activities.',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-indigo-500" />,
      title: 'Smart Travel Risk Advisor',
      desc: 'Stay informed with real-time local warnings, common scam alerts, health reminders, and etiquette tips.',
    },
  ];

  return (
    <div className="flex-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen flex flex-col justify-between">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-premium flex items-center justify-center text-white shadow-md">
            <MapPin className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-xl bg-gradient-premium bg-clip-text text-transparent">
            Vagabond AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-bold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white transition"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="text-sm font-bold text-white bg-gradient-premium px-4 py-2 rounded-xl shadow-md shadow-teal-500/10 hover:opacity-95 transition"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 flex-1 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-teal-500/20 bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-bold mb-6">
          <Compass className="w-4 h-4 animate-spin-slow" />
          <span>The Next Generation of Travel Planning</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white max-w-4xl leading-tight">
          Plan Your Next Journey With{' '}
          <span className="bg-gradient-premium bg-clip-text text-transparent">AI Intelligence</span>
        </h1>
        
        <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Skip hours of research. Generate rich custom itineraries, packing checklists, hotel recommendations, and local travel advisories instantly.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <Link
            href="/register"
            className="flex items-center justify-center gap-2 py-4 px-8 rounded-xl bg-gradient-premium hover:opacity-95 text-white font-bold shadow-xl shadow-teal-500/15 transition active:scale-[0.98]"
          >
            <span>Start Planning Free</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 py-4 px-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 font-bold text-slate-700 dark:text-slate-300 transition"
          >
            Explore Dashboard
          </Link>
        </div>

        {/* Features list */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-6xl w-full">
          {features.map((feat, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm hover:shadow-md transition"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center mb-4">
                {feat.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">{feat.title}</h3>
              <p className="mt-2 text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-900 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Vagabond AI. Crafted for smart adventurers.</p>
      </footer>
    </div>
  );
}
