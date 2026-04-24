'use client';

import { motion } from 'framer-motion';

interface NutritionRingProps {
  calories: number;
  maxCalories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function NutritionRing({ calories, maxCalories, protein, carbs, fat }: NutritionRingProps) {
  const percentage = Math.min((calories / maxCalories) * 100, 100);
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 glass-card relative">
      <h3 className="text-lg font-semibold mb-4 text-white/80 w-full text-left">Today's Macros</h3>
      
      <div className="relative w-40 h-40 flex items-center justify-center mb-6">
        {/* Background Ring */}
        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-white/10"
          />
          {/* Progress Ring */}
          <motion.circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeLinecap="round"
            className="text-primary drop-shadow-[0_0_8px_rgba(0,255,135,0.8)]"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>

        <div className="flex flex-col items-center justify-center z-10 text-center mt-2">
          <span className="text-3xl font-bold text-white">{calories}</span>
          <span className="text-xs text-white/50 uppercase tracking-wider">/ {maxCalories} kcal</span>
        </div>
      </div>

      <div className="w-full flex justify-between px-2">
        <div className="flex flex-col items-center">
          <span className="text-xs text-muted-foreground uppercase mb-1">Protein</span>
          <span className="font-semibold">{protein}g</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-muted-foreground uppercase mb-1">Carbs</span>
          <span className="font-semibold">{carbs}g</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-muted-foreground uppercase mb-1">Fat</span>
          <span className="font-semibold">{fat}g</span>
        </div>
      </div>
    </div>
  );
}
