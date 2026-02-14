'use client';

import { useState } from 'react';
import { Star, MessageSquare, Send, ThumbsUp } from 'lucide-react';
import { useRideStore } from '@/store/rideStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatDate, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function FeedbackPage() {
  const { rides, rateRide } = useRideStore();
  const { addNotification } = useNotificationStore();
  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const unratedRides = rides.filter((r) => r.status === 'completed' && !r.rating);
  const ratedRides = rides.filter((r) => r.status === 'completed' && r.rating);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRideId || rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    rateRide(selectedRideId, rating, comment);
    toast.success('Feedback submitted!');
    addNotification({ type: 'success', title: 'Feedback Sent', message: 'Thank you for your feedback!' });
    setSelectedRideId(null);
    setRating(0);
    setComment('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <Star className="w-6 h-6 text-olive-600" />
          Feedback
        </h1>
        <p className="text-sm text-olive-500 mt-1">Rate your rides and leave feedback for drivers</p>
      </div>

      {/* Rides to Rate */}
      {unratedRides.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--fg)' }}>Rides to Rate</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unratedRides.map((ride) => (
              <div
                key={ride.id}
                onClick={() => setSelectedRideId(ride.id)}
                className={`card shadow-soft p-4 cursor-pointer transition-all hover:shadow-soft-lg ${
                  selectedRideId === ride.id ? 'ring-2 ring-olive-500' : ''
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-olive-200 dark:bg-olive-800 overflow-hidden">
                    <img src={ride.driver.avatar} alt={ride.driver.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{ride.driver.name}</p>
                    <p className="text-xs text-olive-500">{ride.driver.vehicle.make} {ride.driver.vehicle.model}</p>
                  </div>
                  <span className="ml-auto font-bold text-olive-600">{formatCurrency(ride.fare)}</span>
                </div>
                <p className="text-xs text-olive-400">{formatDate(ride.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rating Form */}
      {selectedRideId && (
        <div className="card shadow-soft-lg p-6 animate-slide-up">
          <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--fg)' }}>Rate Your Ride</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Star Rating */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoverRating || rating)
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-olive-200 dark:text-olive-800'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-medium text-olive-500">
                {rating > 0 ? ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating] : 'Select rating'}
              </span>
            </div>

            {/* Comment */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">
                <MessageSquare className="w-3.5 h-3.5" /> Comment (optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                className="input-base resize-none"
                placeholder="Share your experience..."
              />
            </div>

            <button type="submit" className="btn-primary flex items-center gap-2">
              <Send className="w-4 h-4" /> Submit Feedback
            </button>
          </form>
        </div>
      )}

      {/* No rides to rate */}
      {unratedRides.length === 0 && !selectedRideId && (
        <div className="card shadow-soft p-8 text-center">
          <ThumbsUp className="w-10 h-10 text-olive-300 mx-auto mb-2" />
          <p className="text-olive-500 text-sm">All caught up! No rides pending feedback.</p>
        </div>
      )}

      {/* Past Feedback */}
      {ratedRides.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--fg)' }}>Your Past Reviews</h3>
          <div className="space-y-3">
            {ratedRides.map((ride) => (
              <div key={ride.id} className="card shadow-soft p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-olive-200 dark:bg-olive-800 overflow-hidden">
                      <img src={ride.driver.avatar} alt={ride.driver.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-medium text-sm" style={{ color: 'var(--fg)' }}>{ride.driver.name}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < (ride.rating || 0) ? 'text-yellow-500 fill-yellow-500' : 'text-olive-200'}`} />
                    ))}
                  </div>
                </div>
                {ride.feedback && (
                  <p className="text-sm text-olive-500 italic">&ldquo;{ride.feedback}&rdquo;</p>
                )}
                <p className="text-xs text-olive-400 mt-2">{formatDate(ride.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
