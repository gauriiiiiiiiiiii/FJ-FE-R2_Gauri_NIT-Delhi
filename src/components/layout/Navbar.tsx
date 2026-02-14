'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useNotificationStore } from '@/store/notificationStore';
import {
  Car,
  MapPin,
  History,
  User,
  CreditCard,
  Users,
  MessageSquare,
  Star,
  Bell,
  Sun,
  Moon,
  LogOut,
  Trophy,
  Menu,
  X,
  Bot,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', icon: MapPin, label: 'Book Ride', small: true },
  { href: '/dashboard/history', icon: History, label: 'Ride History', small: true },
  { href: '/dashboard/profile', icon: User, label: 'Profile', small: false },
  { href: '/dashboard/payments', icon: CreditCard, label: 'Payments', small: false },
  { href: '/dashboard/ride-share', icon: Users, label: 'Ride Share', small: true },
  { href: '/dashboard/feedback', icon: Star, label: 'Feedback', small: false },
  { href: '/dashboard/chat', icon: MessageSquare, label: 'Live Chat', small: true },
  { href: '/dashboard/loyalty', icon: Trophy, label: 'Loyalty', small: false },
  { href: '/dashboard/ai-assistant', icon: Bot, label: 'AI', small: true },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();
  const { unreadCount } = useNotificationStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Top Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b"
        style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)' }}>
        <div className="flex items-center px-4 md:px-6 h-16 whitespace-nowrap">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-olive-600 to-olive-500 flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--fg)' }}>
              Ride<span className="text-olive-600">Share</span>
            </span>
          </Link>

          {/* Desktop Nav — centered, no wrap */}
          <nav className="hidden lg:flex items-center gap-0.5 mx-auto shrink-0" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1 px-2 xl:px-3 py-2 rounded-lg font-medium transition-colors ${
                    item.small ? 'text-[11px] xl:text-xs' : 'text-xs xl:text-sm'
                  } ${
                    isActive
                      ? 'bg-olive-100 text-olive-700 dark:bg-olive-900 dark:text-olive-300'
                      : 'hover:bg-olive-50 dark:hover:bg-olive-950 text-olive-700/70 dark:text-olive-300/70'
                  }`}
                >
                  <item.icon className={item.small ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right section — far right */}
          <div className="flex items-center gap-2 shrink-0 ml-auto lg:ml-0">
            {/* Notifications */}
            <Link
              href="/dashboard/notifications"
              className="relative p-2 rounded-lg hover:bg-olive-50 dark:hover:bg-olive-950 transition-colors"
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            >
              <Bell className="w-5 h-5 text-olive-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-olive-50 dark:hover:bg-olive-950 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-olive-400" />
              ) : (
                <Moon className="w-5 h-5 text-olive-600" />
              )}
            </button>

            {/* User */}
            {user && (
              <div className="hidden md:flex items-center gap-2 pl-2 border-l" style={{ borderColor: 'var(--card-border)' }}>
                <div className="w-8 h-8 rounded-full bg-olive-200 dark:bg-olive-800 flex items-center justify-center overflow-hidden">
                  {user.image ? (
                    <img src={user.image} alt={`${user.firstName} ${user.lastName} avatar`} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-bold text-olive-700 dark:text-olive-300">
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>
                  {user.firstName}
                </span>
                <button
                  onClick={logout}
                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-olive-50 dark:hover:bg-olive-950"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div
            className="lg:hidden border-t px-4 py-3 animate-fade-in"
            style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)' }}
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-olive-100 text-olive-700 dark:bg-olive-900 dark:text-olive-300'
                        : 'hover:bg-olive-50 dark:hover:bg-olive-950 text-olive-700/70 dark:text-olive-300/70'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {user && (
                <button
                  onClick={() => { logout(); setMobileOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
