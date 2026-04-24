'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/Button';
import { Loader2, Bot, Info, AlertTriangle } from 'lucide-react';

export default function MealAdvisorPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  
  const [mood, setMood] = useState('good');
  const [lastMeal, setLastMeal] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'users', user.uid, 'profile', 'data')).then(snap => {
      if (snap.exists()) setProfile(snap.data());
    });
  }, [user]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mood || !lastMeal || !profile) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/ai/meal-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood, lastMeal, goal: profile.goal })
      });
      const data = await res.json();
      setAdvice(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 pb-10">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <Bot className="w-8 h-8 text-primary" /> Meal Advisor
      </h1>
      <p className="text-muted-foreground">Not sure what to eat next? Ask our AI for a contextual recommendation.</p>

      <form onSubmit={handleAsk} className="glass-card p-6 flex flex-col gap-5">
        <div>
          <label className="block text-sm font-medium mb-2 text-white/80">How are you feeling right now?</label>
          <select 
            value={mood} 
            onChange={e => setMood(e.target.value)}
            className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-foreground appearance-none"
          >
            <option value="good">Good & Energetic</option>
            <option value="stressed">Stressed or Anxious</option>
            <option value="tired">Tired / Low Energy</option>
            <option value="sad">A bit Sad / Down</option>
            <option value="hungry">Extremely Hungry</option>
          </select>
        </div>

        <div>
           <label className="block text-sm font-medium mb-2 text-white/80">What did you eat last?</label>
           <input 
             type="text" 
             required
             value={lastMeal}
             onChange={e => setLastMeal(e.target.value)}
             placeholder="e.g. A heavy pasta dish, or just coffee"
             className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-foreground"
           />
        </div>

        <Button type="submit" isLoading={loading} className="w-full mt-2">
          Get Recommendation
        </Button>
      </form>

      <AnimatePresence>
        {advice && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
          >
            {/* Chat Bubble Tail */}
            <div className="absolute -top-3 left-8 w-6 h-6 bg-[#1A233A] rotate-45 border-l border-t border-white/10"></div>
            
            <div className="bg-[#1A233A] border border-white/10 rounded-2xl p-6 relative z-10 shadow-xl flex flex-col gap-4">
              <div>
                <span className="text-xs uppercase text-primary font-bold tracking-wider mb-1 block">Suggestion</span>
                <span className="text-xl font-semibold text-white">{advice.suggestion}</span>
              </div>
              
              <div className="flex gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                <Info className="w-5 h-5 text-blue-400 shrink-0" />
                <p className="text-sm text-foreground/90">{advice.explanation}</p>
              </div>

              <div className="flex gap-3 bg-destructive/10 border border-destructive/20 p-3 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
                <p className="text-sm text-destructive-foreground">Avoid: <strong>{advice.avoid}</strong></p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
