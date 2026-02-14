'use client';

import { useState } from 'react';
import { User, Mail, Phone, MapPin, Camera, Save, BarChart3, Car, DollarSign, Star, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useRideStore } from '@/store/rideStore';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore();
  const { rides } = useRideStore();

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '+91-98100-00000',
    address: user?.address?.address || '42 MG Road',
    city: user?.address?.city || 'New Delhi',
  });

  const completedRides = rides.filter((r) => r.status === 'completed');
  const totalSpent = completedRides.reduce((s, r) => s + r.fare, 0);
  const avgRating =
    completedRides.filter((r) => r.rating).reduce((s, r) => s + (r.rating || 0), 0) /
    (completedRides.filter((r) => r.rating).length || 1);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      address: {
        address: form.address,
        city: form.city,
        state: 'NY',
        postalCode: '10001',
      },
    });
    toast.success('Profile updated successfully');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <User className="w-6 h-6 text-olive-600" />
          Profile
        </h1>
        <p className="text-sm text-olive-500 mt-1">Manage your account and view statistics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card shadow-soft p-6 text-center">
          <div className="relative inline-block mb-4">
            <div className="w-24 h-24 rounded-full bg-olive-200 dark:bg-olive-800 flex items-center justify-center overflow-hidden mx-auto ring-4 ring-olive-100 dark:ring-olive-900">
              {user?.image ? (
                <img src={user.image} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-olive-700 dark:text-olive-300">
                  {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                </span>
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-olive-600 text-white flex items-center justify-center shadow-soft">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>
            {user?.firstName} {user?.lastName}
          </h2>
          <p className="text-sm text-olive-500">@{user?.username}</p>
          <p className="text-xs text-olive-400 mt-1">{user?.email}</p>

          <div className="mt-6 pt-4 border-t space-y-3" style={{ borderColor: 'var(--card-border)' }}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-olive-500">Member since</span>
              <span className="font-medium" style={{ color: 'var(--fg)' }}>Jan 2026</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-olive-500">Loyalty Tier</span>
              <span className="font-medium text-olive-600">Silver</span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2 card shadow-soft p-6">
          <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--fg)' }}>Edit Profile</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                  First Name
                </label>
                <input name="firstName" value={form.firstName} onChange={handleChange} className="input-base" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                  Last Name
                </label>
                <input name="lastName" value={form.lastName} onChange={handleChange} className="input-base" />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                <Mail className="w-3.5 h-3.5" /> Email
              </label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-base" />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                <Phone className="w-3.5 h-3.5" /> Phone
              </label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-base" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                  <MapPin className="w-3.5 h-3.5" /> Address
                </label>
                <input name="address" value={form.address} onChange={handleChange} className="input-base" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                  City
                </label>
                <input name="city" value={form.city} onChange={handleChange} className="input-base" />
              </div>
            </div>

            <button type="submit" className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </form>
        </div>
      </div>

      {/* Ride Statistics */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <BarChart3 className="w-5 h-5 text-olive-600" />
          Ride Statistics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card shadow-soft p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center">
                <Car className="w-5 h-5 text-olive-600" />
              </div>
              <div>
                <p className="text-xs text-olive-500">Total Rides</p>
                <p className="text-xl font-bold" style={{ color: 'var(--fg)' }}>{completedRides.length}</p>
              </div>
            </div>
          </div>
          <div className="card shadow-soft p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-olive-600" />
              </div>
              <div>
                <p className="text-xs text-olive-500">Total Spent</p>
                <p className="text-xl font-bold" style={{ color: 'var(--fg)' }}>{formatCurrency(totalSpent)}</p>
              </div>
            </div>
          </div>
          <div className="card shadow-soft p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <Star className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-olive-500">Avg Rating Given</p>
                <p className="text-xl font-bold" style={{ color: 'var(--fg)' }}>{avgRating.toFixed(1)}</p>
              </div>
            </div>
          </div>
          <div className="card shadow-soft p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-olive-500">This Month</p>
                <p className="text-xl font-bold" style={{ color: 'var(--fg)' }}>
                  {rides.filter((r) => new Date(r.createdAt).getMonth() === new Date().getMonth()).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
