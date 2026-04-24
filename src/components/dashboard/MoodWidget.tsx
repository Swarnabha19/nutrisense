'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const MOODS = [
  { emoji: '😫', label: 'Stressed', val: 'stressed' },
  { emoji: '😔', label: 'Sad', val: 'sad' },
  { emoji: '😐', label: 'Okay', val: 'okay' },
  { emoji: '🙂', label: 'Good', val: 'good' },
  { emoji: '🤩', label: 'Great', val: 'great' },
];

export function MoodWidget() {
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState('');

  const handleMood = async (val: string) => {
    setSelected(val);
    setLoading(true);
    setSuggestion('');
    try {
      const res = await fetch('/api/ai/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: val })
      });
      const data = await res.json();
      setSuggestion(data.suggestion || "Take a deep breath and stay hydrated.");
    } catch (e) {
      console.error(e);
      setSuggestion("Unable to fetch suggestion right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card p-6 flex flex-col gap-4 relative overflow-hidden">
      <h3 className="text-lg font-semibold text-white/80">How are you feeling?</h3>
      
      <div className="flex justify-between items-center bg-white/5 p-2 rounded-2xl">
        {MOODS.map((m) => (
          <button
            key={m.val}
            onClick={() => handleMood(m.val)}
            className={`text-3xl p-2 rounded-xl transition-all relative ${selected === m.val ? 'scale-125 bg-white/10 z-10' : 'hover:scale-110 opacity-70 hover:opacity-100'}`}
          >
            {m.emoji}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {(loading || suggestion) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm mt-2 text-primary-foreground leading-relaxed"
          >
            {loading ? (
              <div className="flex items-center gap-2 text-primary">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking of a good tip for you...</span>
              </div>
            ) : (
              <span className="text-white/90">{suggestion}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
