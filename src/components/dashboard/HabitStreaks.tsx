'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'framer-motion';

export function HabitStreaks() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const habitsRef = collection(db, 'users', user.uid, 'habits');
    const unsub = onSnapshot(habitsRef, (snap) => {
      const data: any[] = [];
      snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      setHabits(data);
    });
    return () => unsub();
  }, [user]);

  if (!habits.length) return null;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-lg font-semibold text-white/80">Active Habits</h3>
      {habits.map((h, i) => (
        <motion.div 
          key={h.id} 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="glass-card p-4 flex items-center justify-between"
        >
          <span className="font-medium">{h.title || h.id.replace('_', ' ')}</span>
          <div className="flex items-center gap-2">
            <span className="text-primary font-bold">{h.streak} 🔥</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
