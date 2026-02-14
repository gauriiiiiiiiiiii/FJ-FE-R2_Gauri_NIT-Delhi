'use client';

import Link from 'next/link';
import { Car, MapPin, Shield, Star, Users, Zap, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const features = [
  { icon: MapPin, title: 'Smart Booking', desc: 'Set locations on an interactive map and get instant fare estimates' },
  { icon: Shield, title: 'Secure Payments', desc: 'Stripe-powered secure payment processing with multiple methods' },
  { icon: Users, title: 'Ride Sharing', desc: 'Share rides with others and split the fare automatically' },
  { icon: Star, title: 'Rate & Review', desc: 'Leave feedback for drivers and improve the riding experience' },
  { icon: Zap, title: 'Real-time Chat', desc: 'Coordinate with your driver via Socket.IO live chat' },
  { icon: Car, title: 'Loyalty Rewards', desc: 'Earn points on every ride and redeem exciting rewards' },
];

export default function Home() {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-olive-600/10 via-transparent to-olive-400/5" />
        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-32">
          <div className="text-center max-w-3xl mx-auto animate-fade-in">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-olive-600 to-olive-500 flex items-center justify-center mx-auto mb-8 shadow-soft-lg">
              <Car className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6" style={{ color: 'var(--fg)' }}>
              Your Ride,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-olive-600 to-olive-400">
                Your Way
              </span>
            </h1>
            <p className="text-lg md:text-xl text-olive-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Book rides, track in real-time, share with friends, and earn rewards.
              The smarter way to travel.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href={isAuthenticated ? '/dashboard' : '/login'}
                className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-4 text-lg"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                <ArrowRight className="w-5 h-5" />
              </Link>
              {!isAuthenticated && (
                <Link
                  href="/register"
                  className="btn-secondary inline-flex items-center justify-center gap-2 px-8 py-4 text-lg"
                >
                  Create Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-12" style={{ color: 'var(--fg)' }}>
          Everything You Need for the{' '}
          <span className="text-olive-600">Perfect Ride</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="card shadow-soft p-6 hover:shadow-soft-lg transition-shadow animate-slide-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-olive-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--fg)' }}>{feature.title}</h3>
              <p className="text-sm text-olive-500 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-16 mb-8">
        <div className="card shadow-soft-lg p-8 md:p-12 text-center bg-gradient-to-br from-olive-50 to-olive-100 dark:from-olive-950 dark:to-olive-900">
          <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ color: 'var(--fg)' }}>
            Ready to Ride?
          </h2>
          <p className="text-olive-500 mb-6">
            Join thousands of riders who trust RideShare for their daily commute.
          </p>
          <Link
            href={isAuthenticated ? '/dashboard' : '/register'}
            className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-lg"
          >
            {isAuthenticated ? 'Book a Ride' : 'Sign Up Free'}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 text-center text-sm text-olive-400" style={{ borderColor: 'var(--card-border)' }}>
        <p>&copy; 2026 RideShare. Built with Next.js, TypeScript, Tailwind CSS.</p>
      </footer>
    </div>
  );
}
