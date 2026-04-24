'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/Button';

const PROBLEM_HABITS = [
  { id: 'skip_breakfast', label: 'Skipping Breakfast', icon: '🍳' },
  { id: 'late_snack', label: 'Late Night Snacking', icon: '🌙' },
  { id: 'sugar', label: 'Too Much Sugar', icon: '🍩' },
  { id: 'low_water', label: 'Not Enough Water', icon: '💧' },
  { id: 'fast_food', label: 'Frequent Fast Food', icon: '🍔' },
  { id: 'large_portions', label: 'Large Portions', icon: '🍽️' },
];

export default function Onboarding() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [diet, setDiet] = useState('veg');
  const [goal, setGoal] = useState('lose weight');
  const [habits, setHabits] = useState<string[]>([]);

  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => s - 1);

  const toggleHabit = (id: string) => {
    if (habits.includes(id)) {
      setHabits(habits.filter((h) => h !== id));
    } else if (habits.length < 3) {
      setHabits([...habits, id]);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', user.uid, 'profile', 'data'), {
        name,
        age: parseInt(age),
        diet,
        goal,
        habits,
        onboardedAt: new Date(),
      });
      
      // Initialize habit streaks
      for (const h of habits) {
        await setDoc(doc(db, 'users', user.uid, 'habits', h), {
          streak: 0,
          lastCompleted: null,
          title: PROBLEM_HABITS.find(p => p.id === h)?.label
        });
      }

      router.replace('/dashboard');
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const slideVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-destructive/20 rounded-full blur-[100px]" />

      <div className="glass-card p-8 md:p-12 max-w-xl w-full z-10 relative overflow-hidden hidden-scrollbar">
        <div className="w-full bg-white/10 h-1 mb-8 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: '33%' }}
            animate={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col gap-6">
              <h2 className="text-3xl font-bold">Let's get to know you</h2>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-muted-foreground">What should we call you?</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-muted-foreground">Your Age</label>
                <input 
                  type="number" 
                  className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="25"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-muted-foreground">Dietary Preference</label>
                <div className="grid grid-cols-3 gap-3">
                  {['veg', 'non-veg', 'vegan'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setDiet(t)}
                      className={`py-3 rounded-xl border transition-all ${diet === t ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 text-gray-400 hover:border-white/30'}`}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button onClick={handleNext} disabled={!name || !age}>Next</Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col gap-6">
              <h2 className="text-3xl font-bold">What's your main goal?</h2>
              
              <div className="grid grid-cols-1 gap-3">
                {['lose weight', 'gain muscle', 'eat cleaner', 'manage energy'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGoal(g)}
                    className={`py-4 px-6 rounded-xl border text-left text-lg transition-all ${goal === g ? 'border-primary bg-primary/10 text-primary scale-[1.02]' : 'border-white/10 text-gray-300 hover:border-white/30'}`}
                  >
                    {g.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex justify-between">
                <Button variant="ghost" onClick={handleBack}>Back</Button>
                <Button onClick={handleNext}>Next</Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" variants={slideVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col gap-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Identify the hurdles</h2>
                <p className="text-muted-foreground">Pick up to 3 habits you want to break.</p>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {PROBLEM_HABITS.map((h) => {
                  const isSelected = habits.includes(h.id);
                  const canSelect = isSelected || habits.length < 3;
                  return (
                     <button
                        key={h.id}
                        onClick={() => toggleHabit(h.id)}
                        disabled={!canSelect}
                        className={`p-4 rounded-xl border flex flex-col items-center gap-2 text-center transition-all ${
                          isSelected 
                            ? 'border-destructive bg-destructive/10 text-destructive scale-105' 
                            : !canSelect 
                              ? 'border-white/5 opacity-50 cursor-not-allowed text-gray-500' 
                              : 'border-white/10 text-gray-300 hover:border-white/30'
                        }`}
                      >
                        <span className="text-2xl">{h.icon}</span>
                        <span className="text-sm font-medium">{h.label}</span>
                     </button>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-between">
                <Button variant="ghost" onClick={handleBack}>Back</Button>
                <Button onClick={handleComplete} isLoading={loading} disabled={habits.length === 0}>
                  Finish Setup
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
