'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Home, Plus, BarChart2, User as UserIcon } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Home' },
    { href: '/food-logger', icon: Plus, label: 'Log', floating: true },
    { href: '/insights', icon: BarChart2, label: 'Insights' },
    { href: '/profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <div className="min-h-screen pb-24 relative overflow-hidden hidden-scrollbar">
      {/* Background decorations */}
      <div className="fixed top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[10%] right-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 max-w-lg mx-auto w-full p-6">
        {children}
      </div>

      <nav className="fixed bottom-0 left-0 w-full z-50 bg-background/80 backdrop-blur-lg border-t border-white/5 pb-safe">
        <div className="max-w-md mx-auto flex justify-between items-center px-6 py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            if (item.floating) {
              return (
                <Link key={item.href} href={item.href} className="absolute left-1/2 -translate-x-1/2 -top-6">
                  <div className="bg-primary text-primary-foreground p-4 rounded-full shadow-[0_0_15px_rgba(0,255,135,0.4)] flex items-center justify-center hover:scale-105 transition-transform">
                    <item.icon className="w-6 h-6" />
                  </div>
                </Link>
              );
            }
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-white'}`}
              >
                <item.icon className={`w-6 h-6 ${isActive && 'drop-shadow-[0_0_8px_rgba(0,255,135,0.8)]'}`} />
                <span className="text-xs">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
