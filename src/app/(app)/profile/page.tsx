'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { getDoc, doc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/Button';
import { Loader2, LogOut, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [daysTracked, setDaysTracked] = useState(0);

  useEffect(() => {
    if (!user) return;
    const loadProfile = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid, 'profile', 'data'));
        if (snap.exists()) setProfile(snap.data());

        // Count unique dates tracked
        const logsRef = collection(db, 'users', user.uid, 'logs');
        const logsSnap = await getDocs(logsRef);
        setDaysTracked(logsSnap.size || 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid, 'profile', 'data'), {
        name: profile.name,
        age: profile.age,
        diet: profile.diet,
        goal: profile.goal
      });
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in pb-10">
      <h1 className="text-3xl font-bold">Profile</h1>
      
      <div className="flex items-center gap-4 bg-primary/10 border border-primary/20 p-4 rounded-2xl">
         <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-xl">
           {profile?.name?.charAt(0) || user?.displayName?.charAt(0) || 'U'}
         </div>
         <div>
           <div className="font-semibold text-lg">{profile?.name || user?.displayName}</div>
           <div className="text-sm text-primary flex items-center gap-1"><CheckCircle className="w-4 h-4"/> {daysTracked} days tracked</div>
         </div>
         <div className="ml-auto px-3 py-1 bg-white/10 rounded-full text-xs font-medium uppercase tracking-wider">
           {profile?.diet}
         </div>
      </div>

      <form onSubmit={handleUpdate} className="glass-card p-6 flex flex-col gap-5">
        <div>
          <label className="block text-sm font-medium mb-1 text-white/80">Name</label>
          <input 
            type="text" 
            value={profile?.name || ''} 
            onChange={e => setProfile({...profile, name: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-white"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-white/80">Age</label>
            <input 
              type="number" 
              value={profile?.age || ''} 
              onChange={e => setProfile({...profile, age: e.target.value})}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-white"
            />
          </div>
          <div>
             <label className="block text-sm font-medium mb-1 text-white/80">Diet</label>
             <select 
               value={profile?.diet || 'veg'} 
               onChange={e => setProfile({...profile, diet: e.target.value})}
               className="w-full bg-[#1E293B] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-white appearance-none"
             >
                <option value="veg">Veg</option>
                <option value="non-veg">Non-Veg</option>
                <option value="vegan">Vegan</option>
             </select>
          </div>
        </div>

        <div>
           <label className="block text-sm font-medium mb-1 text-white/80">Goal</label>
           <select 
             value={profile?.goal || 'lose weight'} 
             onChange={e => setProfile({...profile, goal: e.target.value})}
             className="w-full bg-[#1E293B] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-white appearance-none"
           >
              <option value="lose weight">Lose Weight</option>
              <option value="gain muscle">Gain Muscle</option>
              <option value="eat cleaner">Eat Cleaner</option>
              <option value="manage energy">Manage Energy</option>
           </select>
        </div>

        <Button type="submit" isLoading={saving} className="mt-2 text-sm py-2 px-4 ml-auto w-auto">Save Changes</Button>
      </form>

      <Button variant="danger" onClick={handleLogout} className="mt-4"><LogOut className="w-5 h-5" /> Sign Out</Button>
    </div>
  );
}
