'use client';

/**
 * SwipeCard – a single draggable profile card.
 *
 * - Framer Motion drag on X axis.
 * - Tilt rotation proportional to drag offset.
 * - LIKE / PASS stamp overlays that appear while dragging.
 * - Calls onSwipe when drag exceeds threshold or exits.
 */

import { useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import type { ProfileFeedItem, SwipeDirection } from '@/types';

// ─── constants ────────────────────────────────────────────────────────────────

const SWIPE_THRESHOLD = 80; // px before a drag registers as a swipe
const SWIPE_VELOCITY_THRESHOLD = 500; // px/s

interface SwipeCardProps {
  profile: ProfileFeedItem;
  onSwipe: (direction: SwipeDirection) => void;
  isTop: boolean;
  stackIndex: number; // 0 = top, 1 = second, 2 = third
  isSubmitting: boolean;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function InterestTag({ label }: { label: string }) {
  return (
    <span className="inline-block rounded-full border border-[#111111] bg-[#EDE9FF] px-3 py-0.5 text-xs font-medium text-[#111111]">
      {label}
    </span>
  );
}

// ─── component ────────────────────────────────────────────────────────────────

export function SwipeCard({
  profile,
  onSwipe,
  isTop,
  stackIndex,
  isSubmitting,
}: SwipeCardProps) {
  const dragX = useMotionValue(0);

  // Track which direction we're swiping so exit animation knows
  const [swipeDir, setSwipeDir] = useState<SwipeDirection | null>(null);

  // Rotate card while dragging
  const rotate = useTransform(dragX, [-200, 200], [-18, 18]);

  // Stamp opacities
  const likeOpacity = useTransform(dragX, [0, SWIPE_THRESHOLD], [0, 1]);
  const passOpacity = useTransform(dragX, [-SWIPE_THRESHOLD, 0], [1, 0]);

  // Ghost card scale & y offset for depth effect
  const scale = isTop ? 1 : stackIndex === 1 ? 0.95 : 0.90;
  const yOffset = isTop ? 0 : stackIndex === 1 ? 12 : 24;

  const interests: string[] = (() => {
    try {
      const raw = profile.interests;
      if (Array.isArray(raw)) return raw as string[];
      return typeof raw === 'string' ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  })();

  // Determine exit x based on swipe direction stored in state
  const exitX = swipeDir === 'like' ? 600 : swipeDir === 'pass' ? -600 : 0;
  const exitRotate = swipeDir === 'like' ? 20 : swipeDir === 'pass' ? -20 : 0;

  return (
    <motion.div
      key={profile.id}
      className="absolute inset-0"
      style={{
        scale,
        y: yOffset,
        zIndex: 10 - stackIndex,
      }}
      initial={{ scale, y: yOffset, opacity: 1 }}
      animate={{ scale, y: yOffset }}
      exit={{
        x: exitX,
        opacity: 0,
        rotate: exitRotate,
        transition: { duration: 0.35 },
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <motion.div
        className="relative h-full w-full cursor-grab select-none overflow-hidden rounded-3xl border-2 border-[#111111] bg-white shadow-coy active:cursor-grabbing"
        style={isTop ? { x: dragX, rotate } : {}}
        drag={isTop && !isSubmitting ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.9}
        aria-label={`${profile.name}, ${profile.age}`}
        aria-roledescription="Swipe card"
        role="article"
        onDragEnd={(_event, info) => {
          const { offset, velocity } = info;
          if (
            offset.x > SWIPE_THRESHOLD ||
            velocity.x > SWIPE_VELOCITY_THRESHOLD
          ) {
            setSwipeDir('like');
            onSwipe('like');
          } else if (
            offset.x < -SWIPE_THRESHOLD ||
            velocity.x < -SWIPE_VELOCITY_THRESHOLD
          ) {
            setSwipeDir('pass');
            onSwipe('pass');
          } else {
            // Snap back
            dragX.set(0);
          }
        }}
        whileTap={isTop ? { scale: 0.98 } : {}}
      >
        {/* ── Profile photo ── */}
        <div className="relative h-[62%] w-full overflow-hidden">
          <Image
            src={profile.avatar_url}
            alt={`${profile.name}'s photo`}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="object-cover"
            priority={isTop}
            onError={(e) => {
              // Fallback to a colour placeholder
              const target = e.currentTarget as HTMLImageElement;
              target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=FF3B7F&color=fff&size=400`;
            }}
          />
          {/* Bottom gradient overlay */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent" />
        </div>

        {/* ── Info section ── */}
        <div className="flex flex-col gap-1.5 px-4 py-3">
          {/* Name + age */}
          <div className="flex items-baseline gap-2">
            <h2 className="text-xl font-bold leading-tight text-[#111111]">
              {profile.name}
            </h2>
            <span className="text-lg font-semibold text-[#555]">
              {profile.age}
            </span>
          </div>

          {/* College + course + year */}
          <p className="text-sm font-medium text-[#555]">
            {profile.college} &middot; {profile.course}, Year {profile.year}
          </p>

          {/* Bio */}
          {profile.bio && (
            <p className="line-clamp-2 text-sm text-[#444]">{profile.bio}</p>
          )}

          {/* Interests */}
          {interests.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {interests.slice(0, 5).map((tag) => (
                <InterestTag key={tag} label={tag} />
              ))}
            </div>
          )}
        </div>

        {/* ── LIKE stamp ── */}
        {isTop && (
          <motion.div
            className="pointer-events-none absolute left-5 top-10 rotate-[-20deg] rounded-lg border-4 border-[#22c55e] px-3 py-1"
            style={{ opacity: likeOpacity }}
            aria-hidden
          >
            <span className="text-2xl font-black tracking-wider text-[#22c55e]">
              LIKE
            </span>
          </motion.div>
        )}

        {/* ── PASS stamp ── */}
        {isTop && (
          <motion.div
            className="pointer-events-none absolute right-5 top-10 rotate-[20deg] rounded-lg border-4 border-[#ef4444] px-3 py-1"
            style={{ opacity: passOpacity }}
            aria-hidden
          >
            <span className="text-2xl font-black tracking-wider text-[#ef4444]">
              PASS
            </span>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
