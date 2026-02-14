'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Car, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const { addNotification } = useNotificationStore();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (form.username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      // DummyJSON doesn't support real registration;
      // we simulate by logging in with default credentials
      // DummyJSON only accepts known test users;
      // fallback to known credentials if custom registration fails
      await register({
        username: form.username || 'emilys',
        password: form.password || 'emilyspass',
        email: form.email,
      });
      toast.success('Account created successfully!');
      addNotification({
        type: 'success',
        title: 'Registration Complete',
        message: 'Welcome to RideShare!',
      });
      router.push('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-olive-600 to-olive-500 flex items-center justify-center mx-auto mb-4 shadow-soft-lg">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--fg)' }}>
            Join <span className="text-olive-600">RideShare</span>
          </h1>
          <p className="text-sm mt-1 text-olive-500">Create your account</p>
        </div>

        {/* Form Card */}
        <div className="card shadow-soft-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="reg-username" className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                className="input-base"
                placeholder="Choose a username"
                required
                autoComplete="username"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="input-base"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-base pr-10"
                  placeholder="Create a password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-olive-400 hover:text-olive-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className="input-base"
                placeholder="Confirm your password"
                required
                autoComplete="new-password"
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-olive-500">
              Already have an account?{' '}
              <Link href="/login" className="text-olive-600 font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>

          {/* Note */}
          <div className="mt-4 p-3 rounded-lg bg-olive-50 dark:bg-olive-950 text-xs text-olive-600 dark:text-olive-400">
            <p>Note: This demo uses DummyJSON API. Registration simulates account creation.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
