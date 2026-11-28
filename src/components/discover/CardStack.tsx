'use client';

/**
 * CardStack – renders the top 3 profiles as a stacked deck.
 *
 * - Top card is draggable via SwipeCard.
 * - Cards below are static ghost cards (scaled down) for depth.
 * - AnimatePresence handles exit animations when top card is swiped.
 */

import { AnimatePresence } from 'framer-motion';
import { SwipeCard } from './SwipeCard';
import type { ProfileFeedItem, SwipeDirection } from '@/types';

interface CardStackProps {
  profiles: ProfileFeedItem[];
  onSwipe: (id: string, direction: SwipeDirection) => void;
  isSubmitting: boolean;
}

export function CardStack({ profiles, onSwipe, isSubmitting }: CardStackProps) {
  // Show at most 3 cards; render from bottom to top so CSS z-index works
  const visibleProfiles = profiles.slice(0, 3);

  return (
    <div className="relative w-full" style={{ height: 'min(460px, calc(100dvh - 280px))' }}>
      <AnimatePresence>
        {[...visibleProfiles].reverse().map((profile, reversedIdx) => {
          const stackIndex = visibleProfiles.length - 1 - reversedIdx;
          const isTop = stackIndex === 0;

          return (
            <SwipeCard
              key={profile.id}
              profile={profile}
              isTop={isTop}
              stackIndex={stackIndex}
              isSubmitting={isSubmitting}
              onSwipe={(direction) => {
                if (isTop) onSwipe(profile.id, direction);
              }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
