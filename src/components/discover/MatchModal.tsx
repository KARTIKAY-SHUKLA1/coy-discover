'use client';

/**
 * MatchModal – celebratory mutual-match overlay.
 *
 * Shown when POST /api/swipe returns { matched: true }.
 *
 * Layout:
 *   • Full-screen dark backdrop (semi-transparent)
 *   • Centred card:
 *       – Two overlapping circular profile photos (logged-in user + match)
 *       – "It's a Match!" heading
 *       – Short celebratory sub-copy
 *       – Primary CTA: "Start Chatting" → /chats
 *       – Secondary CTA: "Keep Discovering" → dismisses modal
 *
 * Accessibility:
 *   – role="dialog", aria-modal="true", aria-labelledby
 *   – Focus trapped inside while open; restored on close
 *   – Escape key closes the modal
 *   – No background interaction while modal is open
 *
 * Animations (Framer Motion):
 *   – Backdrop: fade in/out
 *   – Card: spring scale-up from 0.85 → 1
 *   – Photos: staggered pop-in with spring
 *   – Heart burst: simple scale + fade pulse on enter
 */

import { useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import type { MatchResult } from '@/types';

// ─── Logged-in user avatar ────────────────────────────────────────────────────
// Arjun Mehra's avatar — same URL used in seed.ts so it's consistent.
// This is a development-only simulated user; no real personal data.
const LOGGED_IN_USER_AVATAR =
  'https://randomuser.me/api/portraits/men/32.jpg';
const LOGGED_IN_USER_NAME = 'Arjun';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface MatchModalProps {
  match: MatchResult | null;
  isOpen: boolean;
  onClose: () => void;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function MatchPhoto({
  src,
  alt,
  delay,
}: {
  src: string;
  alt: string;
  delay: number;
}) {
  return (
    <motion.div
      className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-white shadow-coy"
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="112px"
        className="object-cover"
        onError={(e) => {
          const target = e.currentTarget as HTMLImageElement;
          target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(alt)}&background=FF3B7F&color=fff&size=200`;
        }}
      />
    </motion.div>
  );
}

function HeartBurst() {
  return (
    <motion.div
      className="absolute left-1/2 top-[160px] -translate-x-1/2 select-none text-3xl"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [0, 1.4, 1], opacity: [0, 1, 1] }}
      transition={{ delay: 0.35, duration: 0.5, ease: 'easeOut' }}
      aria-hidden
    >
      💗
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function MatchModal({ match, isOpen, onClose }: MatchModalProps) {
  const router = useRouter();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // ── Escape key support ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // ── Focus management ────────────────────────────────────────────────────────
  // Move focus into the dialog when it opens; restore on close is handled by
  // React's natural focus flow since the trigger button re-appears.
  useEffect(() => {
    if (isOpen) {
      // Slight delay so AnimatePresence can mount the element
      const raf = requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isOpen]);

  // ── Focus trap ──────────────────────────────────────────────────────────────
  const trapFocus = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  }, []);

  // ── Scroll-lock while open ──────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // ── Navigation ──────────────────────────────────────────────────────────────
  const handleStartChatting = useCallback(() => {
    onClose();
    router.push('/chats');
  }, [onClose, router]);

  const matchedProfile = match?.profile;

  return (
    <AnimatePresence>
      {isOpen && matchedProfile && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* ── Dialog ── */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="match-modal-title"
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-sm -translate-y-1/2 overflow-hidden rounded-3xl border-2 border-[#111111] bg-white shadow-[6px_6px_0px_#111111] focus:outline-none"
            initial={{ scale: 0.85, opacity: 0, y: '-45%' }}
            animate={{ scale: 1, opacity: 1, y: '-50%' }}
            exit={{ scale: 0.85, opacity: 0, y: '-45%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onKeyDown={trapFocus}
            tabIndex={-1}
          >
            {/* ── Pink gradient header ── */}
            <div className="relative flex flex-col items-center bg-gradient-to-b from-[#FF3B7F] to-[#ff6fa1] pb-10 pt-8">
              {/* Celebration sparkles (pure CSS, no extra deps) */}
              <span className="absolute left-6 top-4 text-xl" aria-hidden>✨</span>
              <span className="absolute right-6 top-4 text-xl" aria-hidden>✨</span>

              {/* Overlapping profile photos */}
              <div className="relative flex items-center justify-center">
                {/* Logged-in user photo — left, slight overlap */}
                <div style={{ marginRight: '-20px', zIndex: 1 }}>
                  <MatchPhoto
                    src={LOGGED_IN_USER_AVATAR}
                    alt={LOGGED_IN_USER_NAME}
                    delay={0.1}
                  />
                </div>
                {/* Matched user photo — right */}
                <div style={{ marginLeft: '-20px', zIndex: 2 }}>
                  <MatchPhoto
                    src={matchedProfile.avatar_url}
                    alt={matchedProfile.name}
                    delay={0.22}
                  />
                </div>
              </div>

              {/* Heart burst between photos */}
              <HeartBurst />
            </div>

            {/* ── Body ── */}
            <div className="flex flex-col items-center gap-3 px-6 pb-8 pt-6 text-center">
              {/* Heading */}
              <motion.h2
                id="match-modal-title"
                className="text-3xl font-black tracking-tight text-[#FF3B7F]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                It&apos;s a Match!
              </motion.h2>

              {/* Sub-copy */}
              <motion.p
                className="text-sm leading-relaxed text-[#555]"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.42, duration: 0.4 }}
              >
                You and{' '}
                <span className="font-semibold text-[#111111]">
                  {matchedProfile.name}
                </span>{' '}
                both liked each other.
                <br />
                Say something — the first message goes a long way.
              </motion.p>

              {/* CTAs */}
              <motion.div
                className="mt-2 flex w-full flex-col gap-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.54, duration: 0.4 }}
              >
                {/* Primary: Start Chatting */}
                <button
                  type="button"
                  onClick={handleStartChatting}
                  className="w-full rounded-full border-2 border-[#111111] bg-[#FF3B7F] py-3 text-sm font-bold text-white shadow-coy transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-2"
                >
                  Start Chatting
                </button>

                {/* Secondary: Keep Discovering */}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-full border-2 border-[#111111] bg-white py-3 text-sm font-semibold text-[#111111] shadow-coy transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  Keep Discovering
                </button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
