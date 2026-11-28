/**
 * src/lib/seed.ts
 *
 * Seed function for Coy Discover.
 *
 * Creates:
 *   • 1 logged-in user  — Arjun Mehra (the simulated authenticated user)
 *   • 30 discoverable profiles — entirely synthetic Indian college students
 *   • 8 pre-seeded likes ON Arjun from profiles 1,3,5,7,9,11,13,16
 *     (used to test matching without manual swiping in development)
 *
 * All data is fictional. No real personal information is used.
 *
 * Idempotency: uses INSERT OR IGNORE so running seed() multiple times is
 * safe and produces no duplicates.
 *
 * SERVER-SIDE ONLY — never import this from a client component.
 */

import { DatabaseSync } from "./db/sqlite-adapter";

// ── Logged-in user ────────────────────────────────────────────────────────────

/**
 * Fixed UUID for the simulated logged-in user.
 * Lexicographically smallest seed UUID so it is always stored as `user1_id`
 * in the matches table (which enforces user1_id < user2_id).
 *
 * Set LOGGED_IN_USER_ID=00000000-0000-4000-8000-000000000000 in .env
 */
export const LOGGED_IN_USER_ID = "00000000-0000-4000-8000-000000000000";

// ── Helpers ───────────────────────────────────────────────────────────────────

function pid(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

function swipeId(n: number): string {
  return `aa000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

// ── Profile definitions ───────────────────────────────────────────────────────

interface SeedProfile {
  id: string;
  name: string;
  age: number;
  college: string;
  course: string;
  year: number;
  bio: string;
  interests: string[];
  avatar_url: string;
}

const LOGGED_IN_USER: SeedProfile = {
  id: LOGGED_IN_USER_ID,
  name: "Arjun Mehra",
  age: 22,
  college: "IIT Bombay",
  course: "BTech Computer Science",
  year: 3,
  bio: "Third-year CS student who builds things that (usually) don't break. Into late-night hackathons, indie music and masala chai runs at 2 am.",
  interests: ["coding", "indie music", "hackathons", "chai", "photography"],
  avatar_url: "https://randomuser.me/api/portraits/men/0.jpg",
};

const SEED_PROFILES: SeedProfile[] = [
  // ── 1 — pre-seeds like on Arjun ──────────────────────────────────────────
  {
    id: pid(1),
    name: "Priya Sharma",
    age: 20,
    college: "Miranda House, Delhi University",
    course: "BA Psychology",
    year: 2,
    bio: "Psychology nerd who can read a room better than most algorithms. Loves kahwa, rainy evenings and debates that go nowhere but everywhere.",
    interests: ["psychology", "kahwa", "debate", "poetry", "yoga"],
    avatar_url: "https://randomuser.me/api/portraits/women/1.jpg",
  },
  // ── 2 ────────────────────────────────────────────────────────────────────
  {
    id: pid(2),
    name: "Rohan Verma",
    age: 21,
    college: "IIT Delhi",
    course: "BTech Computer Science",
    year: 3,
    bio: "Competitive programmer by day, terrible cook by night. If you can explain dynamic programming using food analogies we are definitely going for coffee.",
    interests: ["competitive programming", "chess", "badminton", "cooking fails", "sci-fi"],
    avatar_url: "https://randomuser.me/api/portraits/men/2.jpg",
  },
  // ── 3 — pre-seeds like on Arjun ──────────────────────────────────────────
  {
    id: pid(3),
    name: "Ananya Krishnan",
    age: 22,
    college: "Christ University, Bangalore",
    course: "BBA",
    year: 3,
    bio: "BBA student who actually knows where every startup in Koramangala is. Amateur barista. Will recommend a playlist for every mood.",
    interests: ["startups", "coffee", "playlists", "travel", "marketing"],
    avatar_url: "https://randomuser.me/api/portraits/women/3.jpg",
  },
  // ── 4 ────────────────────────────────────────────────────────────────────
  {
    id: pid(4),
    name: "Aditya Patel",
    age: 23,
    college: "BITS Pilani",
    course: "BTech Chemical Engineering",
    year: 4,
    bio: "Final-year BITSian running on reactor equations and filter coffee. Secretly aspires to open a street-food stall. Talk to me about thermodynamics or tacos.",
    interests: ["chemical engineering", "tacos", "filter coffee", "trekking", "F1"],
    avatar_url: "https://randomuser.me/api/portraits/men/4.jpg",
  },
  // ── 5 — pre-seeds like on Arjun ──────────────────────────────────────────
  {
    id: pid(5),
    name: "Kavya Reddy",
    age: 19,
    college: "IIT Hyderabad",
    course: "BTech Electrical Engineering",
    year: 2,
    bio: "Sophomore EE student who chose the degree for circuits but stayed for the robotics club. Obsessed with Carnatic music and very hot biryani.",
    interests: ["robotics", "Carnatic music", "biryani", "sketching", "badminton"],
    avatar_url: "https://randomuser.me/api/portraits/women/5.jpg",
  },
  // ── 6 ────────────────────────────────────────────────────────────────────
  {
    id: pid(6),
    name: "Vikram Singh",
    age: 24,
    college: "SRCC, Delhi",
    course: "BCom Honours",
    year: 3,
    bio: "Commerce student who reads Buffett for fun and argues that spreadsheets are underrated art. Weekend cricketer. Chai over coffee every single time.",
    interests: ["finance", "cricket", "economics", "chai", "podcasts"],
    avatar_url: "https://randomuser.me/api/portraits/men/6.jpg",
  },
  // ── 7 — pre-seeds like on Arjun ──────────────────────────────────────────
  {
    id: pid(7),
    name: "Meera Nair",
    age: 21,
    college: "Jadavpur University",
    course: "BTech Information Technology",
    year: 3,
    bio: "IT student from Kerala navigating Kolkata winters one sweater at a time. Writes code and sometimes poetry. Firm believer that good Wi-Fi is a human right.",
    interests: ["open source", "poetry", "photography", "rollerblading", "chai"],
    avatar_url: "https://randomuser.me/api/portraits/women/7.jpg",
  },
  // ── 8 ────────────────────────────────────────────────────────────────────
  {
    id: pid(8),
    name: "Arnav Bose",
    age: 22,
    college: "Presidency University, Kolkata",
    course: "BSc Physics",
    year: 3,
    bio: "Physics major who still can't fold a fitted sheet but can solve a Schrödinger equation. Big on adda culture and old Bollywood soundtracks.",
    interests: ["quantum physics", "adda", "old Bollywood", "football", "board games"],
    avatar_url: "https://randomuser.me/api/portraits/men/8.jpg",
  },
  // ── 9 — pre-seeds like on Arjun ──────────────────────────────────────────
  {
    id: pid(9),
    name: "Riya Joshi",
    age: 20,
    college: "Fergusson College, Pune",
    course: "BSc Mathematics",
    year: 2,
    bio: "Maths student who finds beauty in proofs and panic in group projects. Can spot a Fibonacci spiral anywhere. Also an enthusiastic but terrible dancer.",
    interests: ["mathematics", "dance", "puzzles", "street food", "volunteering"],
    avatar_url: "https://randomuser.me/api/portraits/women/9.jpg",
  },
  // ── 10 ───────────────────────────────────────────────────────────────────
  {
    id: pid(10),
    name: "Karan Mehta",
    age: 23,
    college: "VJTI, Mumbai",
    course: "BTech Mechanical Engineering",
    year: 4,
    bio: "Mech-E student who spends Sundays either at a workshop or at the beach — no in-between. Dreams of designing electric motorcycles. Local train commuter turned philosopher.",
    interests: ["mechanical design", "electric vehicles", "beach volleyball", "photography", "local trains"],
    avatar_url: "https://randomuser.me/api/portraits/men/10.jpg",
  },
  // ── 11 — pre-seeds like on Arjun ─────────────────────────────────────────
  {
    id: pid(11),
    name: "Diya Iyer",
    age: 21,
    college: "IIT Madras",
    course: "BTech Aerospace Engineering",
    year: 3,
    bio: "Aerospace student who writes simulation code by day and stares at stars by night. Chennai kid; will convert anyone to filter coffee. Bharatanatyam dancer on weekends.",
    interests: ["aerospace", "Bharatanatyam", "filter coffee", "astronomy", "sci-fi novels"],
    avatar_url: "https://randomuser.me/api/portraits/women/11.jpg",
  },
  // ── 12 ───────────────────────────────────────────────────────────────────
  {
    id: pid(12),
    name: "Aarav Shah",
    age: 22,
    college: "Narsee Monjee, Mumbai",
    course: "BBA Finance",
    year: 3,
    bio: "Finance student interning at a VC firm and already questioning all life choices. Runs a tiny newsletter on personal finance. Weekend long-distance runner.",
    interests: ["venture capital", "running", "newsletter writing", "cricket", "dark roast coffee"],
    avatar_url: "https://randomuser.me/api/portraits/men/12.jpg",
  },
  // ── 13 — pre-seeds like on Arjun ─────────────────────────────────────────
  {
    id: pid(13),
    name: "Trisha Das",
    age: 20,
    college: "Loreto College, Kolkata",
    course: "BA English Literature",
    year: 2,
    bio: "Lit student who annotates her paperbacks in three colours and argues about whether Austen is overrated (she isn't). Amateur playwright. Perpetually cold.",
    interests: ["literature", "playwriting", "chai", "Kolkata adda", "indie films"],
    avatar_url: "https://randomuser.me/api/portraits/women/13.jpg",
  },
  // ── 14 ───────────────────────────────────────────────────────────────────
  {
    id: pid(14),
    name: "Siddharth Rao",
    age: 23,
    college: "PES University, Bangalore",
    course: "BTech Computer Science",
    year: 4,
    bio: "CS grad chasing a startup dream with two co-founders and one shared laptop charger. Obsessed with product design. Swears by Notion and black coffee.",
    interests: ["startups", "product design", "Notion", "table tennis", "philosophy"],
    avatar_url: "https://randomuser.me/api/portraits/men/14.jpg",
  },
  // ── 15 ───────────────────────────────────────────────────────────────────
  {
    id: pid(15),
    name: "Ishaan Gupta",
    age: 21,
    college: "DTU, Delhi",
    course: "BTech Electronics",
    year: 3,
    bio: "Electronics student who finds peace in soldering and chaos in deadlines. Part-time DJ for college fests. Will enthusiastically explain how your phone's antenna works.",
    interests: ["electronics", "DJing", "music production", "gaming", "street photography"],
    avatar_url: "https://randomuser.me/api/portraits/men/15.jpg",
  },
  // ── 16 — pre-seeds like on Arjun ─────────────────────────────────────────
  {
    id: pid(16),
    name: "Nidhi Saxena",
    age: 22,
    college: "Symbiosis Institute, Pune",
    course: "BA Psychology",
    year: 3,
    bio: "Third-year psych student who over-analyses every situation (occupational hazard). Runs a mental-health awareness account. Weekend hiker. Obsessed with matcha.",
    interests: ["mental health advocacy", "hiking", "matcha", "journaling", "yoga"],
    avatar_url: "https://randomuser.me/api/portraits/women/16.jpg",
  },
  // ── 17 ───────────────────────────────────────────────────────────────────
  {
    id: pid(17),
    name: "Rahul Kumar",
    age: 25,
    college: "IIT Bombay",
    course: "MTech Computer Engineering",
    year: 2,
    bio: "MTech student researching distributed systems. Former startup founder who learned more from failure than success. Brews a decent pour-over. Avid cyclist.",
    interests: ["distributed systems", "cycling", "pour-over coffee", "investing", "mentoring"],
    avatar_url: "https://randomuser.me/api/portraits/men/17.jpg",
  },
  // ── 18 ───────────────────────────────────────────────────────────────────
  {
    id: pid(18),
    name: "Pooja Menon",
    age: 21,
    college: "Loyola College, Chennai",
    course: "BA Economics",
    year: 3,
    bio: "Econ student who can pivot any conversation back to game theory. Bharatanatyam trained, currently learning Kuchipudi. Collects vintage economic maps.",
    interests: ["economics", "game theory", "Kuchipudi", "vintage maps", "South Indian food"],
    avatar_url: "https://randomuser.me/api/portraits/women/18.jpg",
  },
  // ── 19 ───────────────────────────────────────────────────────────────────
  {
    id: pid(19),
    name: "Abhay Tiwari",
    age: 22,
    college: "Allahabad University",
    course: "BCom",
    year: 3,
    bio: "Commerce student navigating Prayagraj chaos and competitive exam culture. Quiet reader, loud cricket fan. Makes excellent aloo paratha when motivated.",
    interests: ["cricket", "reading", "aloo paratha", "competitive exams", "street photography"],
    avatar_url: "https://randomuser.me/api/portraits/men/19.jpg",
  },
  // ── 20 ───────────────────────────────────────────────────────────────────
  {
    id: pid(20),
    name: "Sneha Pillai",
    age: 20,
    college: "Manipal Academy of Higher Education",
    course: "BTech Biomedical Engineering",
    year: 2,
    bio: "Biomedical student who is equal parts excited and terrified about the future of healthcare tech. Swimmer. Makes her own candles. Loves Malayalam cinema.",
    interests: ["healthcare tech", "swimming", "candle making", "Malayalam cinema", "volunteering"],
    avatar_url: "https://randomuser.me/api/portraits/women/20.jpg",
  },
  // ── 21 ───────────────────────────────────────────────────────────────────
  {
    id: pid(21),
    name: "Yash Agarwal",
    age: 23,
    college: "IIT Kharagpur",
    course: "BTech Mining Engineering",
    year: 4,
    bio: "Mining-E student with an inexplicable love for urban rooftop gardening. Runs the KGP film society. Can recite Gulzar verses at exactly the right moment.",
    interests: ["film society", "rooftop gardening", "Gulzar", "geology", "table tennis"],
    avatar_url: "https://randomuser.me/api/portraits/men/21.jpg",
  },
  // ── 22 ───────────────────────────────────────────────────────────────────
  {
    id: pid(22),
    name: "Aditi Bhatt",
    age: 21,
    college: "Lady Sri Ram College, Delhi University",
    course: "BA History",
    year: 3,
    bio: "History student convinced that every present problem has a 300-year-old precedent. Museum volunteer on weekends. Chai enthusiast; will debate milk-first vs. tea-first.",
    interests: ["history", "museums", "chai debates", "document restoration", "indie films"],
    avatar_url: "https://randomuser.me/api/portraits/women/22.jpg",
  },
  // ── 23 ───────────────────────────────────────────────────────────────────
  {
    id: pid(23),
    name: "Nikhil Desai",
    age: 22,
    college: "College of Engineering, Pune",
    course: "BE Computer Engineering",
    year: 4,
    bio: "Final-year CE student from Pune who lives on vada pav and GitHub notifications. Open-source contributor. Weekend trekker heading to Sahyadri whenever possible.",
    interests: ["open source", "trekking", "vada pav", "DevOps", "badminton"],
    avatar_url: "https://randomuser.me/api/portraits/men/23.jpg",
  },
  // ── 24 ───────────────────────────────────────────────────────────────────
  {
    id: pid(24),
    name: "Shruti Pandey",
    age: 20,
    college: "Banaras Hindu University",
    course: "BSc Chemistry",
    year: 2,
    bio: "Chemistry student from Varanasi who finds the ghat sunsets scientifically and aesthetically perfect. Writes ghazals in a private notebook. Lab safety enthusiast.",
    interests: ["chemistry", "ghazals", "ghat walks", "classical music", "environmental science"],
    avatar_url: "https://randomuser.me/api/portraits/women/24.jpg",
  },
  // ── 25 ───────────────────────────────────────────────────────────────────
  {
    id: pid(25),
    name: "Arpit Goel",
    age: 23,
    college: "IIT Roorkee",
    course: "BTech Electrical Engineering",
    year: 4,
    bio: "EE student who accidentally became the dorm's resident IT guy. Final-year project is a grid-scale energy storage model. Weekend distance runner. Swears by oat milk.",
    interests: ["energy storage", "running", "oat milk", "electronics tinkering", "strategy games"],
    avatar_url: "https://randomuser.me/api/portraits/men/25.jpg",
  },
  // ── 26 ───────────────────────────────────────────────────────────────────
  {
    id: pid(26),
    name: "Tanvi Malhotra",
    age: 21,
    college: "Chandigarh University",
    course: "BTech Computer Science",
    year: 3,
    bio: "CS student from Chandigarh who built her first app at 17 and has been debugging it since. Butter chicken loyalist. Secretly competitive at Wordle.",
    interests: ["app development", "butter chicken", "Wordle", "UI design", "Punjabi music"],
    avatar_url: "https://randomuser.me/api/portraits/women/26.jpg",
  },
  // ── 27 ───────────────────────────────────────────────────────────────────
  {
    id: pid(27),
    name: "Dev Sharma",
    age: 22,
    college: "SRM Institute, Chennai",
    course: "BTech Electronics and Communication",
    year: 3,
    bio: "ECE student who treats every circuit board like a puzzle to be solved. Moonlights as a photographer at college events. Big on Tamil cinema and filter coffee.",
    interests: ["electronics", "photography", "Tamil cinema", "filter coffee", "robotics"],
    avatar_url: "https://randomuser.me/api/portraits/men/27.jpg",
  },
  // ── 28 ───────────────────────────────────────────────────────────────────
  {
    id: pid(28),
    name: "Roshni Khanna",
    age: 23,
    college: "Ashoka University, Sonipat",
    course: "BA Philosophy",
    year: 4,
    bio: "Philosophy student asking questions nobody asked her to ask. Writes long-form essays, reads longer ones. Herbalist-in-training. Genuinely can't decide if free will exists.",
    interests: ["philosophy", "herbalism", "long-form writing", "yoga", "foreign cinema"],
    avatar_url: "https://randomuser.me/api/portraits/women/28.jpg",
  },
  // ── 29 ───────────────────────────────────────────────────────────────────
  {
    id: pid(29),
    name: "Harsh Pandey",
    age: 21,
    college: "Lucknow University",
    course: "BA Political Science",
    year: 2,
    bio: "Poli-Sci student who reads election data for fun. Aspiring civil servant, current college debate champion. Addicted to Lucknowi biryani and long chai breaks.",
    interests: ["political science", "debate", "biryani", "chai", "current affairs"],
    avatar_url: "https://randomuser.me/api/portraits/men/29.jpg",
  },
  // ── 30 ───────────────────────────────────────────────────────────────────
  {
    id: pid(30),
    name: "Anjali Singh",
    age: 22,
    college: "Delhi Technological University",
    course: "BTech Information Technology",
    year: 3,
    bio: "IT student who designs side projects at midnight and pitches them at hackathons by dawn. Runs a small thrift community in Delhi. Can survive on nimbu pani and ambition.",
    interests: ["hackathons", "thrift fashion", "UI/UX design", "nimbu pani", "volunteering"],
    avatar_url: "https://randomuser.me/api/portraits/women/30.jpg",
  },
];

// ── Profiles that have pre-liked Arjun (by index in SEED_PROFILES array) ─────
// Indices are 0-based; profile 1 → SEED_PROFILES[0], etc.
// Profile IDs: 1, 3, 5, 7, 9, 11, 13, 16 (1-indexed)
const PRE_LIKED_INDICES = [0, 2, 4, 6, 8, 10, 12, 15];

// ── Main seed function ────────────────────────────────────────────────────────

/**
 * Seeds the database with the logged-in user, 30 discoverable profiles and
 * 8 pre-seeded likes directed at the logged-in user.
 *
 * Safe to call multiple times — INSERT OR IGNORE prevents duplicates.
 */
export function seed(db: DatabaseSync): void {
  const insertProfile = db.prepare(`
    INSERT OR IGNORE INTO profiles
      (id, name, age, college, course, year, bio, interests, avatar_url)
    VALUES
      (@id, @name, @age, @college, @course, @year, @bio, @interests, @avatar_url)
  `);

  const insertSwipe = db.prepare(`
    INSERT OR IGNORE INTO swipes
      (id, swiper_id, swiped_id, direction)
    VALUES
      (@id, @swiper_id, @swiped_id, @direction)
  `);

  // Run everything inside a single transaction for atomicity and performance.
  db.exec("BEGIN IMMEDIATE");
  try {
    // 1. Insert logged-in user first (FK target for pre-seeded likes)
    insertProfile.run({
      id: LOGGED_IN_USER.id,
      name: LOGGED_IN_USER.name,
      age: LOGGED_IN_USER.age,
      college: LOGGED_IN_USER.college,
      course: LOGGED_IN_USER.course,
      year: LOGGED_IN_USER.year,
      bio: LOGGED_IN_USER.bio,
      interests: JSON.stringify(LOGGED_IN_USER.interests),
      avatar_url: LOGGED_IN_USER.avatar_url,
    });

    // 2. Insert all discoverable profiles
    for (const profile of SEED_PROFILES) {
      insertProfile.run({
        id: profile.id,
        name: profile.name,
        age: profile.age,
        college: profile.college,
        course: profile.course,
        year: profile.year,
        bio: profile.bio,
        interests: JSON.stringify(profile.interests),
        avatar_url: profile.avatar_url,
      });
    }

    // 3. Insert pre-seeded likes: profile → Arjun
    for (let i = 0; i < PRE_LIKED_INDICES.length; i++) {
      const likerProfile = SEED_PROFILES[PRE_LIKED_INDICES[i]];
      insertSwipe.run({
        id: swipeId(i + 1),
        swiper_id: likerProfile.id,
        swiped_id: LOGGED_IN_USER_ID,
        direction: "like",
      });
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  console.log(
    `[seed] ✓ Seeded ${SEED_PROFILES.length} profiles + logged-in user ` +
      `(${PRE_LIKED_INDICES.length} pre-seeded likes on user)`
  );
}
