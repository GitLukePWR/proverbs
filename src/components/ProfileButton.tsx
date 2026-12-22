import { Sprout } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { newItemsLabel } from '../domain/character';
import { profileLabel } from '../domain/navigation';
import { useHabit } from '../hooks/useHabit';
import { useCharacter } from '../hooks/useCharacter';
import { Character } from './character/Character';
import { GoalRing } from './GoalRing';

export const PROFILE_BUTTON_ID = 'profile-button';
/** Profile's Settings button, where focus lands on Back from Settings. */
export const PROFILE_SETTINGS_ID = 'profile-settings';
/** Profile's "Your character" link, where focus lands on Back from that screen. */
export const PROFILE_CHARACTER_ID = 'profile-character';

/**
 * The one control at the top right: your profile, with today's goal ring
 * drawn around it and the streak beside it. Opens Profile as a full page.
 * Reaching the goal during a visit pulses the ring once and is announced
 * politely.
 */
export function ProfileButton() {
  const { goal, streak } = useHabit();
  const { look, fresh } = useCharacter();
  const [celebrate, setCelebrate] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const wasMet = useRef(goal.met);

  useEffect(() => {
    if (goal.met && !wasMet.current) {
      setCelebrate(true);
      setAnnouncement('Daily goal reached.');
      const timer = window.setTimeout(() => setCelebrate(false), 700);
      wasMet.current = true;
      return () => window.clearTimeout(timer);
    }
    wasMet.current = goal.met;
  }, [goal.met]);

  const label = `${profileLabel(goal.xp, goal.target, goal.met, streak.streak)}${fresh.length ? `, ${fresh.length === 1 ? 'a ' : ''}${newItemsLabel(fresh)} to try` : ''}`;

  return (
    <>
      <Link
        id={PROFILE_BUTTON_ID}
        to="/profile"
        aria-label={label}
        title={label}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full py-1 pl-1 pr-1 text-caption font-medium text-sage-deep transition-colors duration-200 ease-calm hover:bg-sage-wash data-[streak=true]:pr-3"
        data-streak={streak.streak > 0}
      >
        <GoalRing fraction={goal.fraction} met={goal.met} size={36} stroke={3} className={celebrate ? 'animate-goal-met' : ''}>
          <Character look={look} size={28} className="absolute" />
          {fresh.length > 0 && (
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-cream bg-sage-deep" aria-hidden data-profile-new-item />
          )}
        </GoalRing>
        {streak.streak > 0 && (
          <span className="inline-flex items-center gap-1 tabular-nums" aria-hidden data-profile-streak>
            <Sprout size={16} />
            {streak.streak}
            <span className="hidden sm:inline"> {streak.streak === 1 ? 'day' : 'days'}</span>
          </span>
        )}
      </Link>
      {/* A live region without the status role, so it never competes with the app's toasts. */}
      <span aria-live="polite" className="sr-only" data-testid="habit-announcement">
        {announcement}
      </span>
    </>
  );
}
