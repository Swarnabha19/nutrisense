import { useState, useEffect } from 'react';
import { User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function useAuth() {
  const [user, setUser] = useState<User | any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for guest
    if (typeof window !== 'undefined' && localStorage.getItem('nutrisense_guest')) {
      setUser({ uid: 'guest_user', displayName: 'Guest User' });
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error signing in with Google", error);
    }
  };

  const loginAsGuest = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nutrisense_guest', 'true');
      setUser({ uid: 'guest_user', displayName: 'Guest User' });
    }
  };

  const logout = async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('nutrisense_guest');
    }
    // Only sign out of Firebase if we're not a guest
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
    setUser(null);
  };

  return { user, loading, loginWithGoogle, loginAsGuest, logout };
}
