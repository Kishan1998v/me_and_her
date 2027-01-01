/**
 * ============================================================================
 *  KISHAN & DIPTI — 2026 • FOREVER STARTS HERE (LOVE-HEART KEEPSAKE)
 * ============================================================================
 *  Edit this single file to customize names, songs, interleaved personal
 *  questions, timeline chapters, vault quiz notes, 2026 calendar dates,
 *  and the final midnight promise letter.
 *
 *  LOCAL ASSETS:
 *  - Memories (Stage III): drop photos/videos into `public/memories/`.
 *    Run `npm run dev` / `npm run build` / `npm run scan:memories` to
 *    auto-extract dates, times, and update `src/data/memoriesManifest.json`.
 *  - Songs (Stage II): drop MP3s into `public/music/` (`song1.mp3`–`song4.mp3`).
 *  - Story Photos (Stages IV–VI): drop images into `public/photos/` and update
 *    the `image` paths below to `/photos/<filename>`.
 * ============================================================================
 */

export interface YTMusicTrack {
  id: string;
  title: string;
  artist: string;
  /** Romantic note, e.g., "Our Late-Night Drive Song" */
  subtitle: string;
  /** Paste any music.youtube.com, youtube.com, youtu.be link, or 11-char ID */
  ytUrl: string;
  /** Optional: start right at the chorus (in seconds) */
  startTime?: number;
}

export interface PersonalQuestion {
  id: string;
  eyebrow: string;
  question: string;
  mode: 'options' | 'freeText';
  options?: string[];
  /** For 'options', exact option text; for 'freeText', case-insensitive hint keyword or empty to accept any heartfelt answer */
  correctAnswer: string;
  /** Option label that playfully dodges away from the cursor on hover/tap */
  runawayOption?: string;
  placeholder?: string;
  wrongHint: string;
  sweetRevealNote: string;
}

export interface TimelineChapter {
  id: string;
  roman: string;
  dateLabel: string;
  season: string;
  title: string;
  location: string;
  caption: string;
  quote: string;
  signature: string;
  isEngagement?: boolean;
  badgeText?: string;
  image: string;
  /** Optional multiple images to smoothly crossfade/rotate inside the chapter frame */
  images?: string[];
  imageAlt: string;
  aspect: 'portrait' | 'landscape';
}

export interface VaultMemory {
  id: string;
  roman: string;
  teaserTitle: string;
  revealedTitle: string;
  dateLabel: string;
  location: string;
  image: string;
  imageAlt: string;
  question: string;
  options: string[];
  correctIndex: number;
  wrongHint: string;
  personalNote: string;
}

export interface CalendarMilestone {
  date: string;
  title: string;
  location: string;
  shortTag: string;
  story: string;
  isEngagement?: boolean;
  image: string;
  imageAlt: string;
}

export interface StoryData {
  couple: {
    partnerA: string;
    partnerB: string;
    displayNames: string;
    monogram: string;
    hudTitle: string;
    yearLabel: string;
  };
  prologue: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    subtitle: string;
    ctaLabel: string;
    ctaSubtext: string;
    dateStamp: string;
  };
  soundtrack: {
    eyebrow: string;
    heading: string;
    prompt: string;
    continueLabel: string;
  };
  songs: YTMusicTrack[];
  moments: {
    eyebrow: string;
    heading: string;
    subheading: string;
    emptyNotice: string;
  };
  personalQuestions: PersonalQuestion[];
  timeline: {
    eyebrow: string;
    heading: string;
    subheading: string;
    chapters: TimelineChapter[];
  };
  vault: {
    eyebrow: string;
    heading: string;
    subheading: string;
    memories: VaultMemory[];
  };
  calendar: {
    eyebrow: string;
    heading: string;
    subheading: string;
    year: number;
    defaultMonthIndex: number;
    milestones: CalendarMilestone[];
  };
  finale: {
    eyebrow: string;
    heading: string;
    invitation: string;
    sealTextTop: string;
    sealTextBottom: string;
    letterDate: string;
    salutation: string;
    paragraphs: string[];
    closingLine: string;
    signatureLead: string;
    signatureName: string;
    postscript: string;
    wishButtonLabel: string;
  };
}

export const STORY_DATA: StoryData = {
  couple: {
    partnerA: 'Kishan',
    partnerB: 'Dipti',
    displayNames: 'Kishan & Dipti',
    monogram: 'K & D',
    hudTitle: '2026 • Forever Starts Here',
    yearLabel: '2026 — Forever',
  },

  prologue: {
    eyebrow: 'A Love-Heart Keepsake · December 31, 2026',
    headlineLine1: 'Started 2026 with my girlfriend...',
    headlineLine2: 'Ending 2026 as my fiancée.',
    subtitle:
      'Every laugh since 2023, every stolen glance, every photo stamped in time that led to November 29—before midnight welcomes our first year as fiancés, let us relive the year that changed everything.',
    ctaLabel: 'Walk Through Our Year',
    ctaSubtext: 'Choose our soundtrack next',
    dateStamp: '2023 — 11 · 29 · 2026 — 12 · 31 · 2026',
  },

  soundtrack: {
    eyebrow: 'Act II · Our Soundtrack',
    heading: 'Set the Mood for Us',
    prompt: 'Before we relive our 2026... choose our soundtrack.',
    continueLabel: 'Continue Our Story',
  },

  // Paste any YouTube Music / YouTube link (music.youtube.com, youtu.be, youtube.com/watch?v=...)
  // or raw 11-character ID. Cover art loads automatically from YouTube!
  // Add `startTime` (in seconds) to jump straight to your favorite chorus.
  songs: [
    {
      id: 'yt-1',
      title: 'Timi Sangai',
      artist: 'Apurva Tamang',
      subtitle: 'With you, every moment feels like home',
      ytUrl: 'https://youtu.be/Qaj2TceZGGU?si=B-7dMLQtHz-O_t26',
      startTime: 0,
    },
    {
      id: 'yt-2',
      title: 'Sano',
      artist: 'Apurva Tamang',
      subtitle: 'Sweet, quiet magic made just for us',
      ytUrl: 'https://youtu.be/Zw74t0H7szo?si=2cDi1I-ZSjITTMFI',
      startTime: 0,
    },
    {
      id: 'yt-3',
      title: 'Koi Mil Gaya',
      artist: 'Udit Narayan & K.S. Chitra',
      subtitle: 'The feeling of finally finding my person',
      ytUrl: 'https://youtu.be/Foh01tG09Nk?si=0vxeL-jXjXxG3P9c',
      startTime: 0,
    },
    {
      id: 'yt-4',
      title: 'Timro Pratiksa',
      artist: 'Shallum Lama',
      subtitle: 'Every season that led us straight to yes',
      ytUrl: 'https://youtu.be/0_sZlZn8aLY?si=VR--NXpem3U7tvPd',
      startTime: 0,
    },
    {
      id: 'yt-5',
      title: 'Iraaday',
      artist: 'Abdul Hannan & Rovalio',
      subtitle: 'My heart’s favorite promise for forever',
      ytUrl: 'https://youtu.be/Qwm6BSGrOq0?si=WFiuedShiJK1CpVs',
      startTime: 0,
    },
  ],

  moments: {
    eyebrow: 'Act III · Moments in Time',
    heading: 'Every Captured Heartbeat',
    subheading:
      'Every photograph and video sorted chronologically by the exact date and time it happened—with little love-note questions tucked along the way.',
    emptyNotice:
      'Showing curated preview frames right now. Drop your real photos & videos into public/memories/ and run npm run scan:memories to fill this gallery automatically.',
  },

  // Interleaved inside Act III (Moments) after every 3–4 photos/videos.
  // Supports `mode: 'options'` or `mode: 'freeText'`.
  personalQuestions: [
    {
      id: 'pq-1',
      eyebrow: 'A Little Pause · Question I',
      question: 'Be honest, Dipti ji… what made you fall for me the most in 2026?',
      mode: 'options',
      options: [
        'Humorous, silly me 😄',
        'Stupid me 🙈',
        'Dumb me 🤡',
        'Nothing',
      ],
      correctAnswer: '', // Any of the 3 cute versions of Kishan unlocks the note!
      runawayOption: 'Nothing',
      wrongHint: 'Nice try — Kishan permanently disabled that button 😉',
      sweetRevealNote:
        'Haha, thank you for loving all three versions of me — the silly me, the stupid me, and the dumb me. Every laugh in these photos is proof that you’re stuck with this idiot forever, Dipti!',
    },
    {
      id: 'pq-2',
      eyebrow: 'From My Heart · Question II',
      question: 'Write one word for how November 29, 2026 felt to you:',
      mode: 'freeText',
      correctAnswer: '', // Accepts any heartfelt word from her!
      placeholder: 'Magical, unforgettable, forever...',
      wrongHint: 'Any word straight from your heart opens this note.',
      sweetRevealNote:
        'Whatever word you just typed, multiply it by a million and that still only scratches the surface of what I felt hearing you say yes on November 29.',
    },
    {
      id: 'pq-3',
      eyebrow: 'Looking Ahead · Question III',
      question: 'What are you most excited for us to do first in 2027 as fiancés?',
      mode: 'options',
      options: [
        'Dreaming up every detail of our celebration',
        'Taking our favorite trip as engaged partners',
        'Collecting a hundred more silly selfies',
        'All of it, hand in hand',
      ],
      correctAnswer: 'All of it, hand in hand',
      wrongHint: 'Hint: the sweetest answer has both of our hands in it.',
      sweetRevealNote:
        'Here is my promise for 2027: we will savor every big milestone and never stop cherishing the quiet little Tuesdays that brought us here.',
    },
  ],

  timeline: {
    eyebrow: 'Act IV · The 2026 Journey',
    heading: 'Every Step Toward Yes',
    subheading:
      'From our first Nepali restaurant date to the golden promise of November 29—every chapter quietly led us straight to forever.',
    chapters: [
      {
        id: 'chapter-jan',
        roman: 'I',
        dateLabel: 'July 11, 2026',
        season: 'First Nepali Date',
        title: 'Our First Nepali Restaurant',
        location: 'Under Warm Lanterns',
        caption:
          'Glowing paper lanterns overhead, your sweetest smile right beside me, and turning our first Nepali restaurant visit into a memory I will always keep.',
        quote: '“Every new place feels like home the second you sit beside me.”',
        signature: 'Chapter One',
        image: '/photos/timeline-01-nepali-restaurant.jpg',
        imageAlt: 'Kishan and Dipti smiling together at their first Nepali restaurant',
        aspect: 'landscape',
      },
      {
        id: 'chapter-mar',
        roman: 'II',
        dateLabel: 'June 6, 2026',
        season: 'Park Picnic & Sunlight',
        title: 'Soft Light & Flowers',
        location: 'Under the Trees',
        caption:
          'A floral blanket spread under tall green trees, soft afternoon light slipping through the leaves, and your laughter echoing while we forgot the rest of the world existed.',
        quote: '“You bring spring into every moment without even trying.”',
        signature: 'Always blooming',
        image: '/photos/timeline-02-soft-light.jpg',
        imageAlt: 'Kishan and Dipti laughing together on a floral picnic blanket under the trees',
        aspect: 'portrait',
      },
      {
        id: 'chapter-jun',
        roman: 'III',
        dateLabel: 'June 2026',
        season: 'Family & Blessings',
        title: 'First Date With Cuties',
        location: 'By the Water, Together',
        caption:
          'A beautiful moment with you and my two new moms — so deeply glad to have them as a part of my life. They have brought so much warmth and made my life even more beautiful.',
        quote: '“When I fell in love with you, I was lucky enough to gain the sweetest family too.”',
        signature: 'So grateful',
        image: '/photos/timeline-03-cuties.jpg',
        imageAlt: 'Dipti smiling warmly with the two moms by the rushing water',
        aspect: 'landscape',
      },
      {
        id: 'chapter-aug',
        roman: 'IV',
        dateLabel: 'August 2026',
        season: 'Everyday Magic',
        title: 'Candlelit Evenings & Laughter',
        location: 'Dinner for Two',
        caption:
          'Slow dinners that stretched past closing time, inside jokes whispered across flickering candles, and the growing certainty that you are simply my person.',
        quote: '“I fell in love with your heart in the ordinary moments.”',
        signature: 'My favorite company',
        image: '/photos/timeline-04-candlelit.jpg',
        imageAlt: 'Dipti smiling in warm candlelight surrounded by crimson roses',
        aspect: 'landscape',
      },
      {
        id: 'chapter-nov-29',
        roman: 'V',
        dateLabel: 'November 29, 2026',
        season: 'Our Engagement',
        title: 'Forever Begins With You',
        location: 'Where Time Stood Still',
        caption:
          'With a racing heart, a small velvet box, and a lifetime of love behind one simple question—you smiled, teared up, and turned my whole world crimson and gold with a single word: yes.',
        quote: '“Of every moment in 2026, asking you to be mine forever is my favorite.”',
        signature: 'She said yes',
        isEngagement: true,
        badgeText: 'The Day You Said Yes',
        image: '/photos/timeline-05-engagement-1.jpg',
        images: [
          '/photos/timeline-05-engagement-1.jpg',
          '/photos/timeline-05-engagement-2.jpg',
          '/photos/timeline-05-engagement-3.jpg',
        ],
        imageAlt: 'Kishan and Dipti engagement portraits on November 29, 2026',
        aspect: 'landscape',
      },
      {
        id: 'chapter-dec',
        roman: 'VI',
        dateLabel: 'December 2026',
        season: 'Our First Winter Engaged',
        title: 'Entering 2027 as Fiancés',
        location: 'Under the Winter Lights',
        caption:
          'Catching the glint of your ring under warm fairy lights, laughing about our next chapter, and stepping toward midnight grateful beyond words to call you my fiancée.',
        quote: '“This New Year’s Eve feels like the prologue to our whole forever.”',
        signature: 'Kishan & Dipti',
        image: '/photos/timeline-06-fiances.jpg',
        imageAlt: 'Kishan and Dipti close together with her engagement ring shining over his heart',
        aspect: 'landscape',
      },
    ],
  },

  vault: {
    eyebrow: 'Act V · Love Vault',
    heading: 'Six Sealed Keepsakes',
    subheading:
      'Tucked behind blush-silk glass and crimson-gold heart-locks—answer each question only Kishan & Dipti would know to burst open the memory inside.',
    memories: [
      {
        id: 'vault-01',
        roman: 'I',
        teaserTitle: 'Our Rainy Hideout',
        revealedTitle: 'Shelter & Warm Cups',
        dateLabel: 'February 14, 2026',
        location: 'Valentine’s Evening',
        image:
          'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1000&q=85',
        imageAlt: 'Warm sunlit cozy corner cafe and reading spot',
        question: 'When the evening turned cozy on Valentine’s Day, what made us stay hours longer than planned?',
        options: [
          'Running out of things to say (never!)',
          'Warm desserts & endless conversations',
          'Forgetting where we parked the car',
          'Waiting for a midnight movie',
        ],
        correctIndex: 1,
        wrongHint: 'Hint: something sweet on the table and a whole lot of smiling across it.',
        personalNote:
          'Every time I sit across from you, time forgets how to move. That Valentine’s evening was one of a hundred moments I quietly thought: I want this forever, Dipti.',
      },
      {
        id: 'vault-02',
        roman: 'II',
        teaserTitle: 'Sunset Promise',
        revealedTitle: 'By the Golden Coast',
        dateLabel: 'June 18, 2026',
        location: 'Seaside Getaway',
        image:
          'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1000&q=85',
        imageAlt: 'Sun-drenched coastal village overlooking the sea',
        question: 'What is my absolute favorite view from every trip we take together?',
        options: [
          'The balcony overlooking the ocean',
          'The sunrise from the terrace',
          'Watching you light up taking it all in',
          'The quiet cobblestone street at dusk',
        ],
        correctIndex: 2,
        wrongHint: 'It doesn’t matter which country or sunset—I am always looking at you.',
        personalNote:
          'Half the photographs on my phone are supposed to be scenery, yet somehow you are always the reason I pressed the shutter.',
      },
      {
        id: 'vault-03',
        roman: 'III',
        teaserTitle: 'Our Favorite Song',
        revealedTitle: 'Slow Dance for Two',
        dateLabel: 'April 26, 2026',
        location: 'Just Us',
        image:
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=85',
        imageAlt: 'Warm moody music studio and acoustic atmosphere',
        question: 'What happens the second a soft romantic song starts playing when we are together?',
        options: [
          'We immediately start debating the lyrics',
          'We pull each other close and sway',
          'We skip ahead to the next track',
          'We check who sang it first',
        ],
        correctIndex: 1,
        wrongHint: 'No stage needed—just two people smiling in the middle of the room.',
        personalNote:
          'Here is a little preview of our future wedding first dance—no matter how loud the room gets, it always feels like it is just you and me.',
      },
      {
        id: 'vault-04',
        roman: 'IV',
        teaserTitle: 'Golden Hour View',
        revealedTitle: 'Above the Clouds With You',
        dateLabel: 'July 29, 2026',
        location: 'Sunset Overlook',
        image:
          'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1000&q=85',
        imageAlt: 'Sunlight breaking through dramatic mountain peaks at sunset',
        question: 'Before I even thought about the ring, what did you become to me in 2026?',
        options: [
          'My calmest safe place & best friend',
          'My favorite travel partner',
          'My biggest source of laughter',
          'All of the above, effortlessly',
        ],
        correctIndex: 3,
        wrongHint: 'Why pick just one when you are every single one of them?',
        personalNote:
          'Somewhere between our summer drives and late-night talks, my heart stopped asking “what if” and started planning “forever.”',
      },
      {
        id: 'vault-05',
        roman: 'V',
        teaserTitle: 'The Secret Date',
        revealedTitle: 'November 29, 2026',
        dateLabel: 'November 29, 2026',
        location: 'The Proposal',
        image:
          'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1000&q=85',
        imageAlt: 'Two champagne glasses catching golden evening light',
        question: 'What was the single happiest word I heard in all of 2026?',
        options: ['“Maybe”', '“Tomorrow”', '“Yes!”', '“Surprise”'],
        correctIndex: 2,
        wrongHint: 'Three tiny letters that turned my girlfriend into my fiancée.',
        personalNote:
          'My heart has never pounded louder than the second before you answered—and it has never felt fuller than the moment I slipped that ring onto your hand.',
      },
      {
        id: 'vault-06',
        roman: 'VI',
        teaserTitle: 'Our 2027 Promise',
        revealedTitle: 'First New Year Engaged',
        dateLabel: 'December 31, 2026',
        location: 'Right Here, Together',
        image:
          'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=1000&q=85',
        imageAlt: 'Warm festive golden twinkle lights glowing in winter night',
        question: 'As we step from 2026 into 2027 as fiancés, what is our golden rule for forever?',
        options: [
          'Always hold hands in every season',
          'Never stop celebrating the small moments',
          'Keep falling in love deeper each year',
          'Every single one of these, always',
        ],
        correctIndex: 3,
        wrongHint: 'Forever deserves all three promises—without a single exception.',
        personalNote:
          'Thank you for choosing me, Dipti. This is only the sweetest beginning of our story, and I cannot wait to write every year after this beside you.',
      },
    ],
  },

  calendar: {
    eyebrow: 'Act V · 2026 Calendar',
    heading: 'The 2026 Love Almanac',
    subheading:
      'Every month held memories worth framing—with November 29 glowing brightest as the day you said yes.',
    year: 2026,
    defaultMonthIndex: 10,
    milestones: [
      {
        date: '2026-01-04',
        title: 'First Morning Coffee',
        location: 'Our Corner Table',
        shortTag: 'New Beginnings',
        story:
          'The very first coffee date of 2026—quietly making wishes for the year ahead while holding hands beneath the warm window light.',
        image:
          'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Two coffee cups on a warm morning table',
      },
      {
        date: '2026-02-14',
        title: 'Valentine’s Evening',
        location: 'Candlelit Cafe',
        shortTag: 'Valentine’s Day',
        story:
          'Sweet desserts, lingering smiles, and realizing once again how effortlessly you make every ordinary evening feel like a film.',
        image:
          'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Cozy warmly lit cafe corner',
      },
      {
        date: '2026-03-22',
        title: 'Blossoms & Golden Walks',
        location: 'Spring Gardens',
        shortTag: 'First Spring',
        story:
          'Soft spring air, blush petals drifting across the pathway, and catching the quiet joy in your laugh as we walked without a clock.',
        image:
          'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Sunlit spring flowers in soft focus',
      },
      {
        date: '2026-04-26',
        title: 'Slow Dance to Our Song',
        location: 'Just Us',
        shortTag: 'Ordinary Magic',
        story:
          'No occasion, no crowd—just a favorite melody playing softly and spinning you slowly across the floor until we were both laughing.',
        image:
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Warm acoustic evening ambiance',
      },
      {
        date: '2026-06-18',
        title: 'Seaside Sunset',
        location: 'Coastal Getaway',
        shortTag: 'Favorite Trip',
        story:
          'Standing side by side as the water shimmered gold and rose—the kind of sunset you wish you could fold up and keep forever.',
        image:
          'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Coastline bathed in golden dusk',
      },
      {
        date: '2026-06-21',
        title: 'Longest Day of Summer',
        location: 'By the Shore',
        shortTag: 'Solstice',
        story:
          'Barefoot walks, sea breeze, and lingering long after dusk simply because neither of us wanted that summer evening to end.',
        image:
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Warm ocean sunset shoreline',
      },
      {
        date: '2026-07-29',
        title: 'Golden Hour Overlook',
        location: 'Above the Valley',
        shortTag: 'Summer View',
        story:
          'Watching the sun dip behind soft hills together—one of the quiet moments where I knew without a single doubt you were my forever.',
        image:
          'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Golden sunset light across misty ridges',
      },
      {
        date: '2026-08-15',
        title: 'Candlelit Dinner for Two',
        location: 'Warm Evening In',
        shortTag: 'Date Night',
        story:
          'Flickering tapers, shared plates, and the effortless warmth of loving someone who makes every single table feel like home.',
        image:
          'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Warm candlelit dinner setting for two',
      },
      {
        date: '2026-09-19',
        title: 'Autumn Drive & Playlists',
        location: 'Country Road',
        shortTag: 'Early Fall',
        story:
          'Windows down, favorite songs echoing, amber leaves passing by—and a tiny ring plan quietly beginning to take shape in my heart.',
        image:
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Calm sunlit autumn valley reflection',
      },
      {
        date: '2026-10-11',
        title: 'Quiet October Evening',
        location: 'Home Lights',
        shortTag: 'Countdown to Yes',
        story:
          'Sitting beside you knowing that just weeks later, I would finally get down on one knee and ask the most important question of my life.',
        image:
          'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Warm minimalist sunlit room',
      },
      {
        date: '2026-11-29',
        title: 'The Day You Said Yes',
        location: 'Forever Begins Here',
        shortTag: 'Our Engagement',
        isEngagement: true,
        story:
          'November 29, 2026 — the day my heart stood completely still. You looked at me, smiled through happy tears, and turned my girlfriend into my fiancée with a single, unforgettable yes.',
        image: '/photos/timeline-05-engagement.jpg',
        imageAlt: 'Kishan and Dipti smiling into each other’s eyes at their engagement',
      },
      {
        date: '2026-12-19',
        title: 'Winter Lights & Your Ring',
        location: 'Under Twinkle Lights',
        shortTag: 'Engaged Winter',
        story:
          'Still catching myself smiling every single time the warm winter lights catch the sparkle on your left hand.',
        image:
          'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Golden winter twinkle lights at night',
      },
      {
        date: '2026-12-31',
        title: 'Our First Midnight Engaged',
        location: 'Right Beside You',
        shortTag: 'New Year’s Eve',
        story:
          'We entered 2026 as boyfriend and girlfriend, and tonight we step into 2027 as fiancés—hand in hand toward our forever.',
        image: '/photos/timeline-06-fiances.jpg',
        imageAlt: 'Kishan and Dipti stepping into 2027 as fiancés',
      },
    ],
  },

  finale: {
    eyebrow: 'Act VI · Midnight Promise',
    heading: 'To My Fiancée, At Midnight',
    invitation: 'Press the crimson & gold wax seal to open our first New Year’s promise as fiancés.',
    sealTextTop: 'Forever',
    sealTextBottom: '• 2027',
    letterDate: 'December 31, 2026 · 11:59 PM',
    salutation: 'My dearest Dipti,',
    paragraphs: [
      'When we walked into 2026 together, I already knew I loved you deeply. But little did I know that, with every passing season, my heart would find a thousand new reasons to fall in love with you all over again.',
      '**April — The Beginning of Our Beautiful Chapter ❤️**',
      'When we came together in April, it was a time filled with joy, excitement, love, and the beginning of an entirely new chapter of life with you.',
      "But there's something I also want to say sorry for. I'm sorry for all the conflicts and difficult moments we went through because of someone else. My mind just couldn't process it. It hurt me deeply to see someone taking advantage of you under the shadow of your profession. I couldn't stand the way someone spoke to you disrespectfully or called you after getting drunk.",
      'Maybe I couldn\'t handle those situations in the right way, but please understand that it came from a place of immense love and concern for you.',
      "I get protective when it comes to you. I never want anyone to disrespect you, cross your boundaries, or make you feel uncomfortable. I want to stand beside you like a mountain, someone you can always count on. I promise to defend you, support you, and stand with you through every difficult situation. And I hope you'll always stand beside me too.",
      'I love you madly, baby. I want us to belong to each other, not out of possession, but out of the beautiful choice we make every single day to love, respect, and choose one another.',
      '**Our Little World ❤️**',
      'I genuinely had such a wonderful time with you.',
      "From shopping at Zudio and Church Street to our dinners in HSR, pub nights in Koramangala, random shopping trips to DMart, and those lazy Blinkit calls. From playfully slapping each other's butts to random kisses, office kisses to late-night kisses, our personal spa sessions, and kissing your belly and your butt — every little thing became a beautiful memory because I was doing it with you.",
      "All those silly jokes, teasing, laughter, and crazy little moments make our relationship so special. I wouldn't trade any of them for anything.",
      'And those hugs you give me! They send chills through my entire body. The love you shower on me feels like pure ecstasy. Your kisses, your affection, your beautiful neck, your back... baby, I love every little inch of you. Every touch, every embrace, every moment of closeness makes me fall for you even more.',
      'I loved every single month we spent together — April to September, October to November. Every season had its own magic, and every moment gave me another reason to be grateful that I have you.',
      '**November 29, 2026 — The Day Everything Changed Forever 💍**',
      'And then came November 29, 2026 — the most luminous day of my entire life.',
      'The moment you said YES, everything just fell into place. I cannot explain how beautiful that feeling was. Watching our relationship take that beautiful step from boyfriend and girlfriend to husband and wife in the making has been one of the greatest honours and blessings of my life.',
      'You became my fiancée, and I became one step closer to calling you my wife.',
      'I will cherish that day forever.',
      '**Hello, 2027 — Our Forever Begins ❤️**',
      'Tonight, as we step into 2027, we begin another beautiful chapter of our lives — our first New Year together as fiancés.',
      'A year filled with new adventures, countless memories, shared dreams, little arguments, wedding preparations, endless laughter, warm hugs, stolen kisses, and a lifetime of choosing each other.',
      "I don't expect every day to be perfect. There will be difficult days, disagreements, challenges, and unexpected turns. But I promise that I will always want to work through them with you, never against you.",
      'I will be your boyfriend, your husband, your lover, your caretaker, your guardian, your baby, and most importantly, your bestest friend for life.',
      "Whatever difficulties you face in life, I hope you share them all with me. I promise I won't do anything reckless or jump to conclusions. I will listen to you, understand you, help you figure things out, and stand beside you until you get through whatever is troubling you.",
      "You don't have to face everything alone anymore, baby. You can always talk to me, share your worries, your fears, your dreams, and even the things you don't know how to express. Just trust me. I hope you always will. ❤️",
      'Thank you for being my happiness, my peace, my favourite person, and the most beautiful part of my life.',
      'May Mahadev bless you with everything your heart wishes for, and even more than you could ever wish for. May you always have a healthy life, a wealthy husband 😉, endless prosperity, countless achievements, our beautiful new house, and lots and lots of travel and adventures.',
      'May all your dreams come true, and may I always be there beside you, celebrating every little and big achievement.',
      'I want to grow old with you, celebrate every little achievement with you, hold your hand through every storm, and keep falling in love with you in every season of our lives.',
      '**Happy New Year, my love! ❤️**',
      '2026 gave me you, and 2027 brings me closer to forever with you.',
      "**I love you today, I'll love you tomorrow, and I'll keep choosing you in every lifetime.**",
    ],
    closingLine: 'Forever starts with us. ❤️',
    signatureLead: 'Forever yours,',
    signatureName: 'Kishan',
    postscript: 'Click anywhere in the sky to launch another heart firework.',
    wishButtonLabel: 'Toast to Our Forever',
  },
};
