// The catalogue controls publication only. A new number cannot opt into a lower access level.
export const accessLabels = { public: 'Free Access', member: 'Members Only', plus: 'ePeak+' };

export function workoutAccess(number) {
  if (!Number.isSafeInteger(number) || number < 1) throw new RangeError('Invalid workout number');
  if (number === 1) return 'public';
  return number <= 3 ? 'member' : 'plus';
}

export function canAccessWorkout(number, user, profile) {
  const access = workoutAccess(number);
  if (access === 'public') return true;
  if (!user?.id || user.is_anonymous) return false;
  if (access === 'member') return true;
  // Stripe confirmation and webhooks maintain the tier and status. Scheduled
  // cancellations retain access until the subscription ends and the tier changes.
  return profile?.tier === 'premium' &&
    ['active', 'trialing', 'canceling'].includes(profile.subscription_status);
}
