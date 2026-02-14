'use client';

import { useState, useEffect } from 'react';
import { CreditCard, Plus, Trash2, Check, Shield, X } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { mockPaymentMethods } from '@/data/mockData';
import type { PaymentMethod } from '@/types';
import toast from 'react-hot-toast';
import { useNotificationStore } from '@/store/notificationStore';
import { useThemeStore } from '@/store/themeStore';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

// Stripe Card Form Component
function StripeCardForm({ onSuccess, onCancel }: { onSuccess: (last4: string, brand: string) => void; onCancel: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardError, setCardError] = useState('');
  const [name, setName] = useState('');
  const isDark = useThemeStore((s) => s.isDark);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setCardError('');

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setIsProcessing(false);
      return;
    }

    // Create a payment method with Stripe
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
      billing_details: { name },
    });

    if (error) {
      setCardError(error.message || 'Card validation failed');
      setIsProcessing(false);
    } else if (paymentMethod) {
      onSuccess(
        paymentMethod.card?.last4 || '0000',
        (paymentMethod.card?.brand || 'visa').charAt(0).toUpperCase() + (paymentMethod.card?.brand || 'visa').slice(1)
      );
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300" htmlFor="card-name">
          Cardholder Name
        </label>
        <input
          id="card-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Gauri Sharma"
          className="input-base"
          required
          aria-label="Cardholder name"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
          Card Details
        </label>
        <div className="input-base py-3">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: isDark ? '#eef0e5' : '#1e2415',
                  '::placeholder': { color: isDark ? '#888' : '#aaa' },
                },
                invalid: { color: '#dc2626' },
              },
            }}
          />
        </div>
      </div>
      {cardError && (
        <p className="text-sm text-red-500" role="alert">{cardError}</p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          {isProcessing ? (
            <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {isProcessing ? 'Processing...' : 'Add Card'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function PaymentsPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [showAdd, setShowAdd] = useState(false);
  const { addNotification } = useNotificationStore();

  const handleStripeSuccess = (last4: string, brand: string) => {
    const method: PaymentMethod = {
      id: `pm-${Date.now()}`,
      type: 'card',
      last4,
      brand,
      expiryMonth: 12,
      expiryYear: 2028,
      isDefault: methods.length === 0,
    };
    setMethods([...methods, method]);
    setShowAdd(false);
    toast.success('Payment method added via Stripe');
    addNotification({ type: 'success', title: 'Payment Added', message: `Card ending in ${last4} has been added securely via Stripe.` });
  };

  const handleRemove = (id: string) => {
    setMethods(methods.filter((m) => m.id !== id));
    toast.success('Payment method removed');
  };

  const handleSetDefault = (id: string) => {
    setMethods(methods.map((m) => ({ ...m, isDefault: m.id === id })));
    toast.success('Default payment method updated');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
            <CreditCard className="w-6 h-6 text-olive-600" />
            Payment Methods
          </h1>
          <p className="text-sm text-olive-500 mt-1">Manage your payment options</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2" aria-label="Add new card">
          <Plus className="w-4 h-4" /> Add Card
        </button>
      </div>

      {/* Stripe Notice */}
      <div className="card shadow-soft p-4 bg-olive-50 dark:bg-olive-950 border-olive-200 dark:border-olive-800" role="status">
        <div className="flex items-center gap-2 text-sm text-olive-600 dark:text-olive-400">
          <Shield className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <p>Payments are securely processed via <strong>Stripe</strong>. Your card details are encrypted and never stored on our servers.</p>
        </div>
      </div>

      {/* Add Card Form — Stripe Elements */}
      {showAdd && (
        <div className="card shadow-soft-lg p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Add New Card</h3>
            <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-olive-100 dark:hover:bg-olive-900" aria-label="Close add card form">
              <X className="w-5 h-5 text-olive-500" />
            </button>
          </div>
          <Elements stripe={stripePromise}>
            <StripeCardForm onSuccess={handleStripeSuccess} onCancel={() => setShowAdd(false)} />
          </Elements>
        </div>
      )}

      {/* Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="list" aria-label="Saved payment methods">
        {methods.map((method) => (
          <div key={method.id} role="listitem" className={`card shadow-soft p-5 relative ${method.isDefault ? 'ring-2 ring-olive-500' : ''}`}>
            {method.isDefault && (
              <span className="absolute top-3 right-3 text-xs bg-olive-600 text-white px-2 py-0.5 rounded-full font-medium">
                Default
              </span>
            )}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-8 rounded-lg bg-gradient-to-br from-olive-700 to-olive-500 flex items-center justify-center" aria-hidden="true">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold" style={{ color: 'var(--fg)' }}>{method.brand}</p>
                <p className="text-sm text-olive-500">•••• •••• •••• {method.last4}</p>
              </div>
            </div>
            <p className="text-xs text-olive-400 mb-4">
              Expires {String(method.expiryMonth).padStart(2, '0')}/{method.expiryYear}
            </p>
            <div className="flex gap-2">
              {!method.isDefault && (
                <button onClick={() => handleSetDefault(method.id)} className="btn-secondary text-xs flex items-center gap-1" aria-label={`Set ${method.brand} ending in ${method.last4} as default`}>
                  <Check className="w-3 h-3" /> Set Default
                </button>
              )}
              <button onClick={() => handleRemove(method.id)} className="text-xs px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center gap-1" aria-label={`Remove ${method.brand} ending in ${method.last4}`}>
                <Trash2 className="w-3 h-3" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {methods.length === 0 && (
        <div className="card shadow-soft p-12 text-center">
          <CreditCard className="w-12 h-12 text-olive-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-olive-500">No payment methods added yet</p>
        </div>
      )}
    </div>
  );
}
