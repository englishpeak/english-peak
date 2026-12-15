import { canAccessWorkout, workoutAccess } from '../../workouts/access.js';
import secondSet from './workout-02.js';
import thirdSet from './workout-03.js';
import fourthSet from './workout-04.js';

// Only Workout 01 is a public asset. Keep all subsequent sets under api/_lib.
export const protectedSets = new Map([[2, secondSet], [3, thirdSet], [4, fourthSet]]);

export async function serveWorkout(rawNumber, user, supabase, res) {
  if (typeof rawNumber !== 'string' || !/^[1-9]\d*$/.test(rawNumber) || !Number.isSafeInteger(Number(rawNumber))) {
    return res.status(400).json({ error: 'Invalid workout number.' });
  }
  const number = Number(rawNumber);
  const set = protectedSets.get(number);
  if (!set) return res.status(404).json({ error: 'Workout not found.' });

  let profile;
  if (workoutAccess(number) === 'plus') {
    const { data, error } = await supabase.from('profiles').select('tier,subscription_status')
      .eq('id', user.id).maybeSingle();
    if (error) return res.status(503).json({ error: 'Access could not be checked. Please try again.' });
    profile = data;
  }
  if (!canAccessWorkout(number, user, profile)) {
    return res.status(403).json({ error: 'This workout requires ePeak+.' });
  }
  return res.status(200).json({ userId: user.id, set });
}
