'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2 } from 'lucide-react';

export default function InsightsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [summary, setSummary] = useState('');
  const [habits, setHabits] = useState<any[]>([]);
  const [topFoods, setTopFoods] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchInsights = async () => {
      try {
        const profileSnap = await getDoc(doc(db, 'users', user.uid, 'profile', 'data'));
        const goal = profileSnap.data()?.goal || 'stay healthy';

        // Fetch past 7 days logs
        const today = new Date();
        const past7Days = Array.from({ length: 7 }).map((_, i) => {
          const d = new Date(today);
          d.setDate(today.getDate() - 6 + i); // 6 days ago up to today
          return d.toISOString().split('T')[0];
        });

        let totalCalByDay: any[] = [];
        let allFoods: any = {};
        
        for (const dateStr of past7Days) {
          const logsRef = collection(db, 'users', user.uid, 'logs', dateStr, 'entries');
          const snap = await getDocs(logsRef);
          let dayCals = 0;
          snap.forEach(d => {
            const entry = d.data();
            dayCals += Number(entry.calories) || 0;
            const fname = entry.name?.toLowerCase();
            if (fname) {
              allFoods[fname] = (allFoods[fname] || 0) + 1;
            }
          });
          
          const shortDay = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
          totalCalByDay.push({ name: shortDay, calories: Math.round(dayCals), date: dateStr });
        }
        
        setChartData(totalCalByDay);

        const sortedFoods = Object.entries(allFoods).sort((a: any, b: any) => b[1] - a[1]).slice(0, 3);
        setTopFoods(sortedFoods);

        // Fetch habits and assume streak / 7 as a rough completion rate purely for display logic
        const hbRef = collection(db, 'users', user.uid, 'habits');
        const hbSnap = await getDocs(hbRef);
        let hbData: any[] = [];
        hbSnap.forEach(d => {
          hbData.push({ id: d.id, ...d.data(), completion: Math.min(((d.data().streak || 0) / 7) * 100, 100) });
        });
        setHabits(hbData);

        // Fetch AI Summary
        try {
          const res = await fetch('/api/ai/insights-summary', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ chartData: totalCalByDay, goal, topFoods: sortedFoods.map(f => f[0]) })
          });
          const resData = await res.json();
          setSummary(resData.summary);
        } catch (e) {
          setSummary('Keep up the good work! Try to maintain consistency next week.');
        }
        
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, [user]);

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in pb-10">
      <h1 className="text-3xl font-bold">Weekly Insights</h1>

      {/* Chart */}
      <div className="glass-card p-6 min-h-[250px]">
        <h3 className="text-lg font-semibold mb-6 text-white/80">Calorie Trend</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.1)' }}
                contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} 
              />
              <Bar dataKey="calories" fill="#00FF87" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Summary */}
      <div className="glass flex flex-col p-6 rounded-2xl relative overflow-hidden">
        <h3 className="text-lg font-semibold mb-2 text-white flex items-center gap-2">✨ AI Summary</h3>
        <p className="text-sm text-foreground/90 leading-relaxed z-10">{summary}</p>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/20 rounded-full blur-[50px] pointer-events-none" />
      </div>

      {/* Top logged foods */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4 text-white/80">Top Foods</h3>
        <div className="flex flex-col gap-3">
          {topFoods.length > 0 ? topFoods.map((f, i) => (
            <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
              <span className="capitalize">{f[0]}</span>
              <span className="text-sm text-muted-foreground">{f[1]} times</span>
            </div>
          )) : (
            <span className="text-sm text-muted-foreground">Log some foods to see data here.</span>
          )}
        </div>
      </div>

      {/* Habit Completion */}
      <div className="glass-card p-6 mb-10">
        <h3 className="text-lg font-semibold mb-4 text-white/80">Habit Completion</h3>
        <div className="flex flex-col gap-4">
          {habits.map((h, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span>{h.title || h.id.replace('_', ' ')}</span>
                <span className="text-primary">{Math.round(h.completion)}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary" 
                  style={{ width: `${Math.max(5, h.completion)}%` }} 
                />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
