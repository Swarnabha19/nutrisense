'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function Home() {
  const { user, loading: authLoading, loginWithGoogle, loginAsGuest } = useAuth();
  const router = useRouter();
  const [checkingProfile, setCheckingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setCheckingProfile(true);
      const checkProfile = async () => {
        try {
          const profileRef = doc(db, 'users', user.uid, 'profile', 'data');
          const docSnap = await getDoc(profileRef);
          if (docSnap.exists()) {
            router.replace('/dashboard');
          } else {
            router.replace('/onboarding');
          }
        } catch (error) {
          console.error('Error checking profile:', error);
          // If we fail because of permission / setup on real firebase, fallback to onboarding so we don't get stuck forever
          router.replace('/onboarding');
          setCheckingProfile(false);
        }
      };
      checkProfile();
    }
  }, [user, router]);

  if (authLoading || checkingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="glass-card p-10 max-w-md w-full flex flex-col items-center gap-6">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-4">
            <span className="text-4xl">🥑</span>
          </div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-400">
            NutriSense
          </h1>
          <p className="text-muted-foreground text-lg mb-4">
            Your smart food and habit coach. Start making better choices today.
          </p>
          <div className="w-full flex flex-col gap-3">
            <Button className="w-full text-lg py-5" onClick={loginWithGoogle}>
              Continue with Google
            </Button>
            <Button variant="secondary" className="w-full text-lg py-5" onClick={loginAsGuest}>
              Continue as Guest
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
