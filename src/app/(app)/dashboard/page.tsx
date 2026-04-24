'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { NutritionRing } from '@/components/dashboard/NutritionRing';
import { MoodWidget } from '@/components/dashboard/MoodWidget';
import { HabitStreaks } from '@/components/dashboard/HabitStreaks';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [macros, setMacros] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });

  useEffect(() => {
    if (!user) return;
    const loadData = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid, 'profile', 'data'));
        if (snap.exists()) setProfile(snap.data());

        // Fetch today's logs
        const today = new Date().toISOString().split('T')[0];
        const logsRef = collection(db, 'users', user.uid, 'logs', today, 'entries');
        const logsSnap = await getDocs(logsRef);
        
        let c = 0, p = 0, ch = 0, f = 0;
        logsSnap.forEach(d => {
          const entry = d.data();
          c += Number(entry.calories) || 0;
          p += Number(entry.protein) || 0;
          ch += Number(entry.carbs) || 0;
          f += Number(entry.fat) || 0;
        });
        setMacros({ calories: Math.round(c), protein: Math.round(p), carbs: Math.round(ch), fat: Math.round(f) });

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user]);

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Simple heuristic for maxCalories based on goal
  const baseCalories = profile?.goal === 'lose weight' ? 1800 : profile?.goal === 'gain muscle' ? 2800 : 2200;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <header>
        <span className="text-sm text-primary font-medium">{todayStr}</span>
        <h1 className="text-3xl font-bold mt-1">{getGreeting()}, {profile?.name || 'there'}!</h1>
      </header>

      <NutritionRing 
        calories={macros.calories}
        maxCalories={baseCalories}
        protein={macros.protein}
        carbs={macros.carbs}
        fat={macros.fat}
      />

      <MoodWidget />

      {/* AI Meal Advisor Banner */}
      <div 
        onClick={() => window.location.href = '/meal-advisor'}
        className="glass flex items-center justify-between p-5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors border border-primary/20 bg-primary/5"
      >
        <div className="flex flex-col">
          <span className="font-semibold text-white flex items-center gap-2">🤖 Ask AI Meal Advisor</span>
          <span className="text-sm text-foreground/80">Get tailored food recommendations</span>
        </div>
        <div className="bg-primary/20 text-primary w-8 h-8 rounded-full flex items-center justify-center">
          →
        </div>
      </div>

      <HabitStreaks />
    </div>
  );
}
