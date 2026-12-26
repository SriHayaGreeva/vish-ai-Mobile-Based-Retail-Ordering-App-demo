import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { MessageSquare, ShoppingCart, User, BarChart3, Home, Store } from 'lucide-react';
import { cn } from '@/lib/utils';
import AamadmiLogo from '../AamadmiLogo';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/chat', icon: MessageSquare, label: 'VISH' },
  { path: '/orders', icon: ShoppingCart, label: 'Orders' },
  { path: '/shop', icon: Store, label: 'Shop' },
  { path: '/analytics', icon: BarChart3, label: 'Insights' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-20 md:pb-0 md:pl-20">
        <Outlet />
      </main>

      {/* Desktop sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 bg-accent flex-col items-center py-8 z-50">
        <div className="mb-10">
          <AamadmiLogo className="h-10 w-auto rounded-lg" />
        </div>
        <div className="flex flex-col gap-2 flex-1">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path || 
              (path !== '/' && location.pathname.startsWith(path));
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  "w-14 h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-200",
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/30"
                    : "text-white/50 hover:text-white hover:bg-white/10"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-border z-50 safe-area-pb">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path ||
              (path !== '/' && location.pathname.startsWith(path));
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5]")} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}