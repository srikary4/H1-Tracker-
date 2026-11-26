import { 
  Habit, 
  SprintGoal, 
  CurriculumTopic, 
  WorkspaceSettings, 
  StudySessionLog, 
  DistractionRule, 
  DistractionBlockerState,
  GymDaySchedule,
  StudyPPLDaySchedule
} from '../types';

// Helper to generate recent date keys
export function getPastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export const INITIAL_SETTINGS: WorkspaceSettings = {
  userName: 'Habit Achiever',
  workspaceTitle: 'Personal Habit Tracker OS',
  pageIcon: '📚',
  coverStyle: 'gradient-neural',
  darkMode: false,
  autoArchiveInactiveHabits: false,
  autoArchiveDays: 30,
};

export const INITIAL_GYM_SCHEDULE: GymDaySchedule[] = [
  {
    id: 'gym-mon',
    dayKey: 'Mon',
    dayName: 'Monday',
    title: 'Push Day',
    subtitle: 'Chest, Tricep, Front Delt',
    targetMuscles: ['Chest', 'Triceps', 'Front Delts'],
    isRestDay: false,
    exercises: [
      { id: 'ex-m1', name: 'Incline Dumbbell Bench Press', targetMuscle: 'Upper Chest', sets: 4, reps: '8-10 reps', restSeconds: 90, tips: '45-degree angle, controlled eccentric tempo' },
      { id: 'ex-m2', name: 'Flat Barbell Bench Press', targetMuscle: 'Mid Chest', sets: 3, reps: '8-10 reps', restSeconds: 120, tips: 'Retract scapulae and drive through feet' },
      { id: 'ex-m3', name: 'Dumbbell Overhead Shoulder Press', targetMuscle: 'Front Delt', sets: 3, reps: '10-12 reps', restSeconds: 90, tips: 'Press upward smoothly, no lumbar hyperextension' },
      { id: 'ex-m4', name: 'Cable Chest Flyes', targetMuscle: 'Chest Squeeze', sets: 3, reps: '12-15 reps', restSeconds: 60, tips: 'Peak squeeze at full contraction' },
      { id: 'ex-m5', name: 'Overhead Cable Tricep Extension', targetMuscle: 'Triceps (Long Head)', sets: 4, reps: '12-15 reps', restSeconds: 60, tips: 'Keep elbows tucked and stable' },
      { id: 'ex-m6', name: 'Tricep Rope Pushdowns', targetMuscle: 'Triceps (Lateral Head)', sets: 3, reps: '12-15 reps', restSeconds: 45, tips: 'Flare rope outward at the bottom' },
    ],
    notes: 'Primary heavy chest & shoulder power day. Track progressive overload.'
  },
  {
    id: 'gym-tue',
    dayKey: 'Tue',
    dayName: 'Tuesday',
    title: 'Pull Day',
    subtitle: 'Back, Bicep, Lateral Delt',
    targetMuscles: ['Back', 'Biceps', 'Lateral Delts'],
    isRestDay: false,
    exercises: [
      { id: 'ex-t1', name: 'Conventional Deadlifts', targetMuscle: 'Posterior Chain & Upper Back', sets: 3, reps: '5 reps', restSeconds: 150, tips: 'Tight lats, neutral spine throughout' },
      { id: 'ex-t2', name: 'Wide-Grip Lat Pulldowns / Pull-Ups', targetMuscle: 'Latissimus Dorsi', sets: 4, reps: '8-10 reps', restSeconds: 90, tips: 'Pull down to upper chest, drive elbows down' },
      { id: 'ex-t3', name: 'Chest-Supported Row / Barbell Row', targetMuscle: 'Mid Back & Rhomboids', sets: 3, reps: '10-12 reps', restSeconds: 90, tips: 'Pause 1 sec at peak squeeze' },
      { id: 'ex-t4', name: 'Dumbbell Lateral Raises', targetMuscle: 'Lateral Delt', sets: 4, reps: '15-20 reps', restSeconds: 60, tips: 'Slight forward lean, raise in scapular plane' },
      { id: 'ex-t5', name: 'Incline Dumbbell Bicep Curls', targetMuscle: 'Biceps (Long Head)', sets: 4, reps: '10-12 reps', restSeconds: 60, tips: 'Full stretch at bottom, supinate wrists' },
      { id: 'ex-t6', name: 'Hammer Curls', targetMuscle: 'Brachialis & Forearms', sets: 3, reps: '12-15 reps', restSeconds: 45, tips: 'Strict form to build arm thickness' }
    ],
    notes: 'Focus on lat width, back density, and rounded lateral delts.'
  },
  {
    id: 'gym-wed',
    dayKey: 'Wed',
    dayName: 'Wednesday',
    title: 'Rest & Active Recovery',
    subtitle: 'Mid-Week Rest, Mobility & Light Walk',
    targetMuscles: ['CNS Recovery', 'Joint Mobility', 'Hydration'],
    isRestDay: true,
    exercises: [
      { id: 'ex-w-r1', name: 'Zone 1 Recovery Walk', targetMuscle: 'Aerobic Base & Lymphatic Flow', sets: 1, reps: '25-35 mins', tips: 'Relaxed outdoor walk to promote blood flow without fatigue' },
      { id: 'ex-w-r2', name: 'Thoracic Spine & Hip Mobility Flow', targetMuscle: 'Joint Health & Posture', sets: 1, reps: '15 mins', tips: 'World\'s greatest stretch, cat-cow, 90/90 hip openers' },
      { id: 'ex-w-r3', name: 'Hydration & Muscle Recovery Check', targetMuscle: 'Tissue Repair', sets: 1, reps: '3-4 Liters', tips: 'Adequate electrolytes, clean whole foods and deep sleep' }
    ],
    notes: 'Mid-week rest day to allow muscle tissue repair, CNS decompression, and full power for the rest of the week.'
  },
  {
    id: 'gym-thu',
    dayKey: 'Thu',
    dayName: 'Thursday',
    title: 'Legs Day',
    subtitle: 'Quads, Hamstrings, Glutes, Calves',
    targetMuscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
    isRestDay: false,
    exercises: [
      { id: 'ex-th1', name: 'Barbell Back Squats', targetMuscle: 'Quads & Glutes', sets: 4, reps: '6-8 reps', restSeconds: 150, tips: 'Break at hips and knees, hit parallel or below' },
      { id: 'ex-th2', name: 'Romanian Deadlifts (RDL)', targetMuscle: 'Hamstrings & Glutes', sets: 3, reps: '8-10 reps', restSeconds: 90, tips: 'Push hips back, feel deep hamstring stretch' },
      { id: 'ex-th3', name: 'Leg Press', targetMuscle: 'Quads & Glutes', sets: 3, reps: '10-12 reps', restSeconds: 90, tips: 'Full depth, keep lower back glued to pad' },
      { id: 'ex-th4', name: 'Seated Hamstring Leg Curls', targetMuscle: 'Hamstrings', sets: 3, reps: '12-15 reps', restSeconds: 60, tips: 'Controlled 3-second negative eccentric' },
      { id: 'ex-th5', name: 'Standing Calf Raises', targetMuscle: 'Calves (Gastrocnemius)', sets: 4, reps: '15-20 reps', restSeconds: 45, tips: '2-sec pause at full bottom stretch' }
    ],
    notes: 'Post-Wednesday rest leg blast: fresh energy for maximum squat power and quad drive.'
  },
  {
    id: 'gym-fri',
    dayKey: 'Fri',
    dayName: 'Friday',
    title: 'Upper Body / Push-Pull Hypertrophy',
    subtitle: 'Chest, Back, Arms & Delts',
    targetMuscles: ['Chest', 'Back', 'Delts', 'Arms'],
    isRestDay: false,
    exercises: [
      { id: 'ex-f1', name: 'Flat Dumbbell Bench Press', targetMuscle: 'Mid Chest', sets: 4, reps: '8-10 reps', restSeconds: 90, tips: 'Full stretch at bottom, press in smooth arc' },
      { id: 'ex-f2', name: 'Weighted Pull-Ups / Lat Pulldowns', targetMuscle: 'Lats & Upper Back', sets: 4, reps: '8-10 reps', restSeconds: 90, tips: 'Drive elbows down towards hips' },
      { id: 'ex-f3', name: 'Standing Overhead Barbell Press (OHP)', targetMuscle: 'Front Delts & Core', sets: 3, reps: '8-10 reps', restSeconds: 120, tips: 'Strict form, lock out overhead' },
      { id: 'ex-f4', name: 'Cable Lateral Raises', targetMuscle: 'Lateral Delt', sets: 4, reps: '15 reps', restSeconds: 45, tips: 'Continuous resistance curve for delt cap roundness' },
      { id: 'ex-f5', name: 'Incline Dumbbell Bicep Curls', targetMuscle: 'Biceps Peak', sets: 3, reps: '10-12 reps', restSeconds: 60, tips: 'Full stretch at bottom, strict isolation' },
      { id: 'ex-f6', name: 'Tricep Rope Pushdowns', targetMuscle: 'Triceps', sets: 3, reps: '12-15 reps', restSeconds: 45, tips: 'Flare rope outward at full extension' }
    ],
    notes: 'High-energy Friday upper body pump prior to the weekend rest.'
  },
  {
    id: 'gym-sat',
    dayKey: 'Sat',
    dayName: 'Saturday',
    title: 'Rest & Active Recovery',
    subtitle: 'Weekend Rest, Sunlight & Foam Rolling',
    targetMuscles: ['Full Body Recovery', 'Joint Decompression', 'Mental Recharge'],
    isRestDay: true,
    exercises: [
      { id: 'ex-s-r1', name: 'Morning Sunlight Walk', targetMuscle: 'Circadian Rhythm & Recovery', sets: 1, reps: '30-40 mins', tips: 'Natural sunlight, easy nasal breathing pace' },
      { id: 'ex-s-r2', name: 'Full Body Foam Rolling & Stretching', targetMuscle: 'Fascial Release', sets: 1, reps: '15-20 mins', tips: 'Target quads, glutes, lats, and calves' },
      { id: 'ex-s-r3', name: 'Relaxation, Wholesome Meal & Sleep Recharge', targetMuscle: 'Anabolic Repair', sets: 1, reps: '8 Hours Sleep', tips: 'Replenish glycogen stores and sleep deeply' }
    ],
    notes: 'Saturday rest day to allow complete muscle synthesis, stress relief, and weekend rejuvenation.'
  },
  {
    id: 'gym-sun',
    dayKey: 'Sun',
    dayName: 'Sunday',
    title: 'Rest & Recovery / Prep',
    subtitle: 'Mobility, Hydration, Light Walk',
    targetMuscles: ['CNS Recovery', 'Mobility', 'Joint Health'],
    isRestDay: true,
    exercises: [
      { id: 'ex-su1', name: 'Zone 1 Outdoor Walk', targetMuscle: 'Aerobic Base & Headspace', sets: 1, reps: '30-45 mins', tips: 'Easy stroll in morning natural sunlight' },
      { id: 'ex-su2', name: 'Full Body Mobility & Foam Rolling', targetMuscle: 'Fascia & Joint Range', sets: 1, reps: '15-20 mins', tips: 'Hips, thoracic spine, hamstrings, and shoulders' },
      { id: 'ex-su3', name: 'Hydrate & Electrolyte Refuel', targetMuscle: 'Cellular Hydration', sets: 1, reps: '3-4 Liters', tips: 'Adequate hydration and magnesium before bed' }
    ],
    notes: 'Full recovery protocol to reload glycogen and central nervous system for Monday Push.'
  }
];

export const SEVEN_DAY_POSTER_GYM_SCHEDULE: GymDaySchedule[] = [
  {
    id: 'poster-day-1',
    dayKey: 'Mon',
    dayName: 'Monday',
    title: 'Day 1: Chest & Triceps',
    subtitle: 'Chest & Triceps Hypertrophy',
    targetMuscles: ['Chest', 'Triceps'],
    isRestDay: false,
    exercises: [
      { id: 'pos-1-1', name: 'Bench Press', targetMuscle: 'Mid/Overall Chest', sets: 4, reps: '8-10 reps', restSeconds: 90, tips: 'Retract scapulae, controlled eccentric, drive through heels' },
      { id: 'pos-1-2', name: 'Incline Dumbbell Press', targetMuscle: 'Upper Chest (Clavicular Head)', sets: 3, reps: '10 reps', restSeconds: 75, tips: 'Set bench at 30-45 degrees, feel deep stretch at the bottom' },
      { id: 'pos-1-3', name: 'Chest Fly', targetMuscle: 'Chest Adduction & Inner Squeeze', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Keep elbows slightly bent, hug the tree motion' },
      { id: 'pos-1-4', name: 'Push-Ups', targetMuscle: 'Chest & Core Finisher', sets: 3, reps: 'MAX reps', restSeconds: 60, tips: 'Strict full range of motion, touch chest to floor' },
      { id: 'pos-1-5', name: 'Triceps Pushdown', targetMuscle: 'Triceps (Lateral/Medial Heads)', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Pin elbows to ribs, full lockout at bottom' },
      { id: 'pos-1-6', name: 'Overhead Triceps Extension', targetMuscle: 'Triceps (Long Head Stretch)', sets: 3, reps: '10 reps', restSeconds: 60, tips: 'Keep upper arms vertical and close to ears' }
    ],
    notes: 'Day 1 of 7-Day Split. Heavy compound chest pressing paired with tricep isolation.'
  },
  {
    id: 'poster-day-2',
    dayKey: 'Tue',
    dayName: 'Tuesday',
    title: 'Day 2: Back & Biceps',
    subtitle: 'Back & Biceps Power',
    targetMuscles: ['Back', 'Biceps', 'Posterior Chain'],
    isRestDay: false,
    exercises: [
      { id: 'pos-2-1', name: 'Lat Pulldown', targetMuscle: 'Latissimus Dorsi (Width)', sets: 4, reps: '10 reps', restSeconds: 90, tips: 'Drive elbows down and back to upper chest' },
      { id: 'pos-2-2', name: 'Seated Row', targetMuscle: 'Mid-Back & Rhomboids (Thickness)', sets: 3, reps: '10 reps', restSeconds: 75, tips: 'Chest proud, squeeze shoulder blades for 1 second' },
      { id: 'pos-2-3', name: 'Deadlift', targetMuscle: 'Posterior Chain, Glutes & Traps', sets: 3, reps: '8 reps', restSeconds: 120, tips: 'Neutral spine, pull slack out of bar before driving' },
      { id: 'pos-2-4', name: 'Barbell Curl', targetMuscle: 'Biceps Brachii', sets: 3, reps: '10 reps', restSeconds: 60, tips: 'Strict form without swinging hips or shoulders' },
      { id: 'pos-2-5', name: 'Hammer Curl', targetMuscle: 'Brachialis & Forearms', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Neutral grip (thumbs up) for arm thickness' }
    ],
    notes: 'Day 2 of 7-Day Split. Builds back V-taper, erector density, and thick arm mass.'
  },
  {
    id: 'poster-day-3',
    dayKey: 'Wed',
    dayName: 'Wednesday',
    title: 'Day 3: Shoulders',
    subtitle: 'Shoulder 3D Cap & Traps',
    targetMuscles: ['Deltoids', 'Trapezius'],
    isRestDay: false,
    exercises: [
      { id: 'pos-3-1', name: 'Shoulder Press', targetMuscle: 'Anterior/Medial Deltoid', sets: 4, reps: '10 reps', restSeconds: 90, tips: 'Full press overhead without arching lower back' },
      { id: 'pos-3-2', name: 'Lateral Raise', targetMuscle: 'Lateral Deltoid (Width)', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Lead with elbows, pause briefly at parallel' },
      { id: 'pos-3-3', name: 'Front Raise', targetMuscle: 'Anterior Deltoid', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Controlled tempo, lift to eye level' },
      { id: 'pos-3-4', name: 'Rear Delt Fly', targetMuscle: 'Posterior Deltoid', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Hinge forward at 45 degrees, pull wide with elbows' },
      { id: 'pos-3-5', name: 'Shrugs', targetMuscle: 'Upper Trapezius', sets: 3, reps: '15 reps', restSeconds: 60, tips: 'Straight elevation towards ears, hold top squeeze' }
    ],
    notes: 'Day 3 of 7-Day Split. Comprehensive 3D shoulder isolation for round caps and posture.'
  },
  {
    id: 'poster-day-4',
    dayKey: 'Thu',
    dayName: 'Thursday',
    title: 'Day 4: Legs',
    subtitle: 'Quads, Hamstrings & Calves',
    targetMuscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
    isRestDay: false,
    exercises: [
      { id: 'pos-4-1', name: 'Squat', targetMuscle: 'Quads & Glutes', sets: 4, reps: '10 reps', restSeconds: 120, tips: 'Hit parallel depth, brace core firmly throughout' },
      { id: 'pos-4-2', name: 'Leg Press', targetMuscle: 'Quad Hypertrophy & Glutes', sets: 3, reps: '12 reps', restSeconds: 90, tips: 'Feet shoulder-width, never lock knees at the top' },
      { id: 'pos-4-3', name: 'Leg Extension', targetMuscle: 'Quadriceps Isolation', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Squeeze quads for 1 second at full extension' },
      { id: 'pos-4-4', name: 'Hamstring Curl', targetMuscle: 'Hamstring Knee Flexion', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Slow 3-second negative eccentric tempo' },
      { id: 'pos-4-5', name: 'Calf Raise', targetMuscle: 'Gastrocnemius & Soleus', sets: 4, reps: '20 reps', restSeconds: 45, tips: 'Full stretch at bottom, rise high onto balls of feet' }
    ],
    notes: 'Day 4 of 7-Day Split. Heavy foundational lower-body compound work.'
  },
  {
    id: 'poster-day-5',
    dayKey: 'Fri',
    dayName: 'Friday',
    title: 'Day 5: Chest & Back',
    subtitle: 'Antagonist Super-Pump',
    targetMuscles: ['Chest', 'Upper Back', 'Lats'],
    isRestDay: false,
    exercises: [
      { id: 'pos-5-1', name: 'Incline Bench Press', targetMuscle: 'Upper Chest', sets: 3, reps: '10 reps', restSeconds: 90, tips: 'Barbell or dumbbell, prioritize controlled descent' },
      { id: 'pos-5-2', name: 'Pull-Ups', targetMuscle: 'Lats & Rhomboids', sets: 3, reps: 'MAX reps', restSeconds: 90, tips: 'Full dead-hang stretch to chin over bar' },
      { id: 'pos-5-3', name: 'Cable Fly', targetMuscle: 'Mid Chest Cleavage', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Constant tension across entire range of motion' },
      { id: 'pos-5-4', name: 'Barbell Row', targetMuscle: 'Mid-Back & Lat Drive', sets: 3, reps: '10 reps', restSeconds: 75, tips: 'Torso angled forward 45 deg, pull bar to navel' }
    ],
    notes: 'Day 5 of 7-Day Split. Classic Arnold antagonist chest & back density superset.'
  },
  {
    id: 'poster-day-6',
    dayKey: 'Sat',
    dayName: 'Saturday',
    title: 'Day 6: Arms & Abs',
    subtitle: 'Biceps, Triceps & Core Core',
    targetMuscles: ['Biceps', 'Triceps', 'Abdominals'],
    isRestDay: false,
    exercises: [
      { id: 'pos-6-1', name: 'Biceps Curl', targetMuscle: 'Biceps Brachii', sets: 3, reps: '10 reps', restSeconds: 60, tips: 'Standing dumbbell curl with wrist supination' },
      { id: 'pos-6-2', name: 'Triceps Dips', targetMuscle: 'Triceps & Lower Chest', sets: 3, reps: '12 reps', restSeconds: 60, tips: 'Keep torso upright to isolate triceps' },
      { id: 'pos-6-3', name: 'Rope Pushdown', targetMuscle: 'Triceps Lateral Head', sets: 3, reps: '12 reps', restSeconds: 45, tips: 'Spread rope handles wide apart at bottom lockout' },
      { id: 'pos-6-4', name: 'Crunches', targetMuscle: 'Upper Abdominals', sets: 3, reps: '20 reps', restSeconds: 45, tips: 'Exhale fully on contraction, don\'t yank neck' },
      { id: 'pos-6-5', name: 'Leg Raise', targetMuscle: 'Lower Abdominals & Hip Flexors', sets: 3, reps: '15 reps', restSeconds: 45, tips: 'Keep lower back pressed flat into floor or bench' },
      { id: 'pos-6-6', name: 'Plank', targetMuscle: 'Core Isometric Stability', sets: 3, reps: '1 min', restSeconds: 45, tips: 'Squeeze glutes and quads, maintain neutral spine' }
    ],
    notes: 'Day 6 of 7-Day Split. Dedicated direct arm hypertrophy combined with six-pack abdominal training.'
  },
  {
    id: 'poster-day-7',
    dayKey: 'Sun',
    dayName: 'Day 7: Cardio & Abs',
    title: 'Day 7: Cardio & Abs',
    subtitle: 'Fat Burn & Core Endurance',
    targetMuscles: ['Cardiovascular System', 'Full Abdominals', 'Obliques'],
    isRestDay: false,
    exercises: [
      { id: 'pos-7-1', name: 'Treadmill Walk/Run', targetMuscle: 'Aerobic Conditioning & Fat Burn', sets: 1, reps: '25 mins', restSeconds: 0, tips: 'Incline walk (10-12% grade, 3-3.5 mph) or steady jog' },
      { id: 'pos-7-2', name: 'Mountain Climbers', targetMuscle: 'Dynamic Core & Conditioning', sets: 3, reps: '30 sec', restSeconds: 45, tips: 'High plank position, drive knees explosively' },
      { id: 'pos-7-3', name: 'Russian Twist', targetMuscle: 'Obliques & Transverse Abdominis', sets: 3, reps: '20 reps', restSeconds: 45, tips: 'Keep feet elevated or lightly grounded, rotate torso' },
      { id: 'pos-7-4', name: 'Plank', targetMuscle: 'Core Isometric Bracing', sets: 3, reps: '1 min', restSeconds: 45, tips: 'Deep steady nasal breathing, solid straight line' }
    ],
    notes: 'Day 7 of 7-Day Split. Metabolic conditioning and endurance core work to wrap up the week.'
  }
];

export const INITIAL_STUDY_PPL_SCHEDULE: StudyPPLDaySchedule[] = [
  {
    id: 'study-mon',
    dayKey: 'Mon',
    dayName: 'Monday',
    splitType: 'Push',
    title: 'Push Day',
    subtitle: 'Create: Coding, DSA & Project Building',
    focusAreas: ['LeetCode Arrays / Two Pointers', 'Full-Stack Feature', 'Git Commit'],
    isRestDay: false,
    tasks: [
      { id: 'st-m1', name: 'Solve 2 LeetCode Medium DSA Questions', category: 'Push', subjectOrTopic: 'Data Structures (Arrays/Two Pointers)', targetMinutes: 50, actionCues: 'Draw dry run trace before writing code; analyze time & space complexity.' },
      { id: 'st-m2', name: 'Build Core Feature in Personal Project', category: 'Push', subjectOrTopic: 'Full-Stack Web / App Dev', targetMinutes: 60, actionCues: 'Clean modular implementation, test user flows, handle edge errors.' },
      { id: 'st-m3', name: 'Write Edge Case Tests & Debugging', category: 'Push', subjectOrTopic: 'Code Quality & Testing', targetMinutes: 30, actionCues: 'Test null inputs, out-of-bounds cases, and mock API failures.' },
      { id: 'st-m4', name: 'Commit & Push Clean Branch to GitHub', category: 'Push', subjectOrTopic: 'Git Version Control', targetMinutes: 15, actionCues: 'Atomic commits with conventional commit message (feat:, fix:).' }
    ],
    notes: 'Heavy cognitive output day. Zero passive consumption; pure hands-on building.'
  },
  {
    id: 'study-tue',
    dayKey: 'Tue',
    dayName: 'Tuesday',
    splitType: 'Pull',
    title: 'Pull Day',
    subtitle: 'Learn: Deep Reading, System Design & Lectures',
    focusAreas: ['System Design Concepts', 'Tech Book / Official Docs', 'Architecture Notes'],
    isRestDay: false,
    tasks: [
      { id: 'st-t1', name: 'System Design Video Module / Lecture', category: 'Pull', subjectOrTopic: 'Distributed Systems', targetMinutes: 45, actionCues: 'Understand horizontal vs vertical scaling, load balancing, caching tiers.' },
      { id: 'st-t2', name: 'Read 2 Chapters of Core Tech Book or Docs', category: 'Pull', subjectOrTopic: 'Language/Framework Internals', targetMinutes: 45, actionCues: 'Focus on under-the-hood engine mechanics, memory model, and concurrency.' },
      { id: 'st-t3', name: 'Synthesize Architecture Notes in Notion', category: 'Pull', subjectOrTopic: 'Knowledge Base Curation', targetMinutes: 30, actionCues: 'Diagram data flows and write key tradeoffs in your own words.' },
      { id: 'st-t4', name: 'Read 1 Engineering Blog Case Study', category: 'Pull', subjectOrTopic: 'Real-World Production Engineering', targetMinutes: 20, actionCues: 'Learn how companies like Uber, Stripe, or Netflix solve scaling bottlenecks.' }
    ],
    notes: 'High-signal mental ingestion day. Absorb patterns, paradigms, and architectures.'
  },
  {
    id: 'study-wed',
    dayKey: 'Wed',
    dayName: 'Wednesday',
    splitType: 'Legs',
    title: 'Legs Day',
    subtitle: 'Revise: Foundation Subjects (OS & DBMS)',
    focusAreas: ['Operating Systems', 'DBMS & SQL Internals', 'Active Recall Flashcards'],
    isRestDay: false,
    tasks: [
      { id: 'st-w1', name: 'Operating Systems: Process, Threads & Concurrency', category: 'Legs', subjectOrTopic: 'Operating Systems (Core CS)', targetMinutes: 40, actionCues: 'Review CPU scheduling, mutex vs semaphore, context switching, deadlock 4 Coffman conditions.' },
      { id: 'st-w2', name: 'DBMS: ACID, Normalization & Indexing (B+ Trees)', category: 'Legs', subjectOrTopic: 'Database Systems', targetMinutes: 40, actionCues: 'Understand clustered vs non-clustered indexes, transaction isolation levels, write-ahead logs.' },
      { id: 'st-w3', name: 'Spaced Repetition Flashcards (Anki / Notion)', category: 'Legs', subjectOrTopic: 'Active Recall Practice', targetMinutes: 25, actionCues: 'Force active retrieval; speak answers aloud before revealing.' },
      { id: 'st-w4', name: 'Solve 10 Core CS MCQs or GATE PYQs', category: 'Legs', subjectOrTopic: 'Interview / Exam Problems', targetMinutes: 25, actionCues: 'Timed speed drill to expose knowledge gaps.' }
    ],
    notes: 'Heavy foundation day. Like training legs, foundational CS enables everything else.'
  },
  {
    id: 'study-thu',
    dayKey: 'Thu',
    dayName: 'Thursday',
    splitType: 'Push',
    title: 'Push Day',
    subtitle: 'Create: Trees, Graphs & API Integration',
    focusAreas: ['LeetCode Trees & Graphs', 'API Routing & State', 'Unit Tests'],
    isRestDay: false,
    tasks: [
      { id: 'st-th1', name: 'Solve 2 LeetCode Tree / Graph Problems', category: 'Push', subjectOrTopic: 'DSA (Binary Search Trees & DFS)', targetMinutes: 50, actionCues: 'Visualize call stacks for recursion; implement iterative queue for BFS.' },
      { id: 'st-th2', name: 'Implement Backend API Route & Auth Logic', category: 'Push', subjectOrTopic: 'Project Architecture', targetMinutes: 60, actionCues: 'JWT token validation, password hashing, and clean endpoint responses.' },
      { id: 'st-th3', name: 'Refactor Code & Run Automated Linters', category: 'Push', subjectOrTopic: 'Refactoring & Clean Code', targetMinutes: 25, actionCues: 'Extract helper utilities, eliminate code smells and DRY violations.' },
      { id: 'st-th4', name: 'Merge Pull Request & Update Documentation', category: 'Push', subjectOrTopic: 'Git Workflow & README', targetMinutes: 15, actionCues: 'Keep project changelog and API contract docs current.' }
    ],
    notes: 'Advanced problem-solving and software construction block.'
  },
  {
    id: 'study-fri',
    dayKey: 'Fri',
    dayName: 'Friday',
    splitType: 'Pull',
    title: 'Pull Day',
    subtitle: 'Learn: Computer Networks & Library Source Code',
    focusAreas: ['Computer Networks (TCP/IP)', 'Open Source Source Code Walkthrough', 'Pattern Notes'],
    isRestDay: false,
    tasks: [
      { id: 'st-f1', name: 'Computer Networks Deep Dive (TCP/IP & HTTP/3)', category: 'Pull', subjectOrTopic: 'Computer Networks', targetMinutes: 45, actionCues: 'Master TCP 3-way handshake, flow control, window sizing, and TLS 1.3.' },
      { id: 'st-f2', name: 'Read Popular Open Source Library Source Code', category: 'Pull', subjectOrTopic: 'Codebase Literacy', targetMinutes: 40, actionCues: 'Read how production libraries structure modules, abstractions, and plugins.' },
      { id: 'st-f3', name: 'Synthesize Architectural Mental Models', category: 'Pull', subjectOrTopic: 'Notion Knowledge Base', targetMinutes: 30, actionCues: 'Document real-world design patterns (Observer, Factory, Middleware pipeline).' },
      { id: 'st-f4', name: 'Curate Next Week Reading Backlog', category: 'Pull', subjectOrTopic: 'Content Filter', targetMinutes: 15, actionCues: 'Queue high-signal technical articles; delete low-quality fluff.' }
    ],
    notes: 'Ingest elite engineering codebases and understand how senior engineers write code.'
  },
  {
    id: 'study-sat',
    dayKey: 'Sat',
    dayName: 'Saturday',
    splitType: 'Legs',
    title: 'Legs Day',
    subtitle: 'Revise: Redo Failed DSA & Core Foundations',
    focusAreas: ['DSA Error Log Redo', 'Networks & Theory of Computation', 'Mock Interview'],
    isRestDay: false,
    tasks: [
      { id: 'st-s1', name: 'Re-solve 3 Previously Failed LeetCode Problems', category: 'Legs', subjectOrTopic: 'Error Log Mastery', targetMinutes: 45, actionCues: 'Zero-notes redos from scratch to verify permanent retention.' },
      { id: 'st-s2', name: 'Quick-Fire Foundation Formula & Time Complexity Cheat Sheet', category: 'Legs', subjectOrTopic: 'Foundations & Math', targetMinutes: 35, actionCues: 'Master asymptotic bounds, recurrence relations (Master theorem), and graph complexities.' },
      { id: 'st-s3', name: 'Timed Mock Coding Interview or Self-Explanation', category: 'Legs', subjectOrTopic: 'Interview Communication', targetMinutes: 40, actionCues: 'Speak thought process aloud, state assumptions, handle edge cases.' }
    ],
    notes: 'Solidify your core pillars so interview pressure does not shake you.'
  },
  {
    id: 'study-sun',
    dayKey: 'Sun',
    dayName: 'Sunday',
    splitType: 'Review',
    title: 'Review & Recovery',
    subtitle: 'Sprint Review, Portfolio Polish & Week Ahead Setup',
    focusAreas: ['Weekly Metric Audit', 'GitHub Portfolio Polish', 'Next Week Study Split Setup'],
    isRestDay: true,
    tasks: [
      { id: 'st-su1', name: 'Audit Weekly Study Hours & Habit Streaks', category: 'Pull', subjectOrTopic: 'Self-Reflection & Analytics', targetMinutes: 25, actionCues: 'Review completed task count, log hours, celebrate wins.' },
      { id: 'st-su2', name: 'Polish Portfolio & GitHub Repository READMEs', category: 'Push', subjectOrTopic: 'Personal Branding', targetMinutes: 30, actionCues: 'Ensure live demos, screenshots, and setup commands work out of the box.' },
      { id: 'st-su3', name: 'Plan Next Week Push / Pull / Legs Focus Modules', category: 'Legs', subjectOrTopic: 'Weekly Planning', targetMinutes: 20, actionCues: 'Assign specific LeetCode topics and foundation chapters for the upcoming 6 days.' }
    ],
    notes: 'Consolidate the week, clean your workspace, and recharge for Monday Push.'
  }
];

export const SEM5_INDOOR_HABITS: Habit[] = [
  {
    id: 'habit-sem5-deepwork',
    title: '2-Hour Deep Work (Study & Projects)',
    icon: '✈️',
    description: 'Phone outside room or on airplane mode. Daily 2 hours hands-on code / study. Type & test code directly; zero phone interruptions.',
    targetType: 'time',
    targetValue: 120,
    targetUnit: 'min',
    frequency: 'Daily',
    priority: 'High',
    tags: ['Indoor', 'Sem 5', 'Deep Work', 'IoT', 'BTech', 'Study'],
    color: 'blue',
    streak: 5,
    longestStreak: 12,
    createdAt: '2026-08-15',
    notesMarkdown: `# ✈️ 2-Hour Deep Work Protocol (Phone Outside Room)
> *"Phone outside room / airplane mode la potu, daily 2 hours code / theory. Hands-on coding and projects."*

### Rules for the 2 Hours:
1. **Zero Phone Distractions**: Physically leave phone charging in another room or zipped in backpack. Screen on Grayscale.
2. **Hands-on Implementation**: Never just stare at theory or memorize slides. Type code, compile, and debug errors.
3. **IoT / Project Practical**: Run code tests, algorithm scripts, or semester projects with deep focus.

### Hands-on MQTT IoT Script:
\`\`\`python
import paho.mqtt.client as mqtt
import time, json

BROKER = "broker.hivemq.com"
TOPIC = "btech/sem5/sensor-data"

def on_connect(client, userdata, flags, rc):
    print(f"Connected to MQTT broker (code: {rc})")
    client.subscribe(TOPIC)

def on_message(client, userdata, msg):
    print(f"[RECV] {msg.topic}: {msg.payload.decode()}")

client = mqtt.Client(client_id="BTech_Sem5_Tester")
client.on_connect = on_connect
client.on_message = on_message
client.connect(BROKER, 1883, 60)
client.loop_start()

# Publish sample sensor packet
packet = {"node": "ESP32", "temp": 29.4, "humidity": 62, "status": "OK"}
client.publish(TOPIC, json.dumps(packet))
time.sleep(1)
client.loop_stop()
\`\`\``,
    codeSnippet: {
      language: 'python',
      label: 'MQTT Pub-Sub IoT Tester',
      code: `import paho.mqtt.client as mqtt\nimport time, json\n\nBROKER = "broker.hivemq.com"\nTOPIC = "btech/sem5/sensor-data"\n\ndef on_connect(client, userdata, flags, rc):\n    print(f"Connected with result code {rc}")\n    client.subscribe(TOPIC)\n\ndef on_message(client, userdata, msg):\n    print(f"[RECV] {msg.topic}: {msg.payload.decode()}")\n\nclient = mqtt.Client(client_id="Sem5_IoT_Student")\nclient.on_connect = on_connect\nclient.on_message = on_message\n\nclient.connect(BROKER, 1883, 60)\nclient.loop_start()\nclient.publish(TOPIC, json.dumps({"sensor": "DHT11", "value": 28.5}))\ntime.sleep(1)\nclient.loop_stop()`
    },
    resources: [
      { id: 'r-mqtt-1', title: 'Eclipse Mosquitto & MQTT Essentials', url: 'https://mqtt.org', type: 'Doc' },
      { id: 'r-mqtt-2', title: 'HiveMQ Public Broker WebSocket Client', url: 'http://www.hivemq.com/demos/websocket-client/', type: 'Article' }
    ],
    history: {
      [getPastDate(0)]: { completed: true, value: 120, notes: 'Ran local MQTT broker test + OS process scheduling code' },
      [getPastDate(1)]: { completed: true, value: 120, notes: '2h deep work on IoT sensor payload formatting' },
      [getPastDate(2)]: { completed: true, value: 110 },
      [getPastDate(3)]: { completed: true, value: 120 },
      [getPastDate(4)]: { completed: true, value: 90 },
    }
  },
  {
    id: 'habit-sem5-placement-dsa',
    title: 'Daily 1 Placement Problem (DSA / LeetCode)',
    icon: '⚡',
    description: 'Solve 1 LeetCode Medium / Placement problem daily. Think for 25 mins before looking at any hint.',
    targetType: 'count',
    targetValue: 1,
    targetUnit: 'problem',
    frequency: 'Daily',
    priority: 'High',
    tags: ['Indoor', 'Sem 5', 'DSA', 'Placements', 'Coding'],
    color: 'purple',
    streak: 6,
    longestStreak: 14,
    createdAt: '2026-08-15',
    notesMarkdown: `# ⚡ Daily 1 Placement Problem Routine
> Sem 5 is the foundation for on-campus & off-campus placement tests. 1 quality problem daily beats 100 crammed problems before interviews.

### Strategy:
1. **First 25 Minutes**: Pen & paper only. Write down edge cases, constraints, and brute-force complexity.
2. **Next 15 Minutes**: Implement optimal approach (Two Pointers, Hash Map, Sliding Window, BFS/DFS).
3. **Analyze**: Time complexity $O(N)$ and auxiliary space complexity.`,
    resources: [
      { id: 'r-dsa-1', title: 'NeetCode 150 Blind Placement Sheet', url: 'https://neetcode.io', type: 'Article' },
      { id: 'r-dsa-2', title: 'Striver SDE Sheet for Placements', type: 'Doc' }
    ],
    history: {
      [getPastDate(0)]: { completed: true, value: 1, notes: 'Solved 3Sum using Two Pointers O(N^2)' },
      [getPastDate(1)]: { completed: true, value: 1, notes: 'Solved Longest Substring Without Repeating Characters' },
      [getPastDate(2)]: { completed: true, value: 1, notes: 'Binary Tree Level Order Traversal' },
      [getPastDate(3)]: { completed: true, value: 1 },
      [getPastDate(4)]: { completed: true, value: 1 },
      [getPastDate(5)]: { completed: true, value: 1 },
    }
  }
];

export const SEM5_OUTDOOR_HABITS: Habit[] = [
  {
    id: 'habit-sem5-morning-walk',
    title: 'Morning Walk / Jog (20 min @ 6:30 AM)',
    icon: '🌅',
    description: 'Hostel boys ellam late thoonkuvanga, nee 6:30 ku ezhunthu velila nadantha - full day energy vera level la irukkum.',
    targetType: 'time',
    targetValue: 20,
    targetUnit: 'min',
    frequency: 'Daily',
    priority: 'High',
    tags: ['Outdoor', 'Sem 5', 'Morning', 'Cardio', 'Health'],
    color: 'amber',
    streak: 6,
    longestStreak: 12,
    createdAt: '2026-08-15',
    notesMarkdown: `# 🌅 6:30 AM Morning Walk / Jog
> *"Hostel boys ellam late thoonkuvanga, nee 6:30 ku ezhunthu velila nadantha - full day energy vera level la irukkum."*

### Why Morning Outdoor Movement Works:
- **Circadian Reset**: Natural early light through retinal ganglion cells halts melatonin and starts cortisol waking rhythm.
- **Oxygen to Brain**: 20 minutes brisk walking increases brain-derived neurotrophic factor (BDNF) for faster algorithm comprehension in class.
- **Mental Clarity**: 0 notifications, quiet campus, peaceful start.`,
    history: {
      [getPastDate(0)]: { completed: true, value: 25, notes: '25 mins brisk walk around college track at 6:35 AM' },
      [getPastDate(1)]: { completed: true, value: 20 },
      [getPastDate(2)]: { completed: true, value: 20 },
      [getPastDate(3)]: { completed: true, value: 25 },
      [getPastDate(4)]: { completed: true, value: 20 },
    }
  }
];

export const INITIAL_HABITS: Habit[] = [
  ...SEM5_INDOOR_HABITS,
  ...SEM5_OUTDOOR_HABITS,
  {
    id: 'habit-gym-ppl',
    title: 'Gym & Workout (Push/Pull/Legs)',
    icon: '🏋️',
    description: 'Resistance training schedule: Mon Push, Tue Pull, Wed Rest, Thu Legs, Fri Upper Pump, Sat & Sun Rest.',
    targetType: 'time',
    targetValue: 60,
    targetUnit: 'min',
    frequency: '4x/Week',
    priority: 'High',
    tags: ['Gym', 'PPL Split', 'Strength', 'Hypertrophy'],
    color: 'orange',
    streak: 6,
    longestStreak: 16,
    createdAt: '2026-08-01',
    notesMarkdown: `# 🏋️ Gym Schedule (Wed & Sat Rest)
- **Mon: Push** (Chest, Triceps, Front Delt)
- **Tue: Pull** (Back, Biceps, Lateral Delt)
- **Wed: Rest & Active Recovery** (Light walk, mobility, CNS recharge)
- **Thu: Legs** (Squats, RDLs, Quads, Hamstrings & Calves)
- **Fri: Upper Body Hypertrophy** (Chest, Back, Arms & Delts pump)
- **Sat & Sun: Rest & Active Recovery** (Sunlight walk, foam rolling, tissue repair)

### Training Principles:
1. High intensity on training days; full recovery on Wed & Sat/Sun.
2. Progressive overload on compound lifts.
3. Controlled eccentric tempo (2-3 seconds down).
4. Full range of motion with peak squeeze.`,
    resources: [
      { id: 'r4', title: 'PPL Hypertrophy Training Split Guide', type: 'Doc' },
      { id: 'r5', title: 'Dynamic Warmup & Mobility Protocol', type: 'Video' },
      { id: 'r6', title: 'Progressive Overload Tracking Guidelines', type: 'Article' }
    ],
    history: {
      [getPastDate(0)]: { completed: true, value: 65, notes: 'Push Day: Hit 4 sets incline DB press + overhead triceps' },
      [getPastDate(1)]: { completed: true, value: 60, notes: 'Pull Day: Deadlifts, lat pulldowns, lateral raises' },
      [getPastDate(2)]: { completed: true, value: 70, notes: 'Leg Day: Back squats, RDLs, standing calf raises' },
      [getPastDate(3)]: { completed: true, value: 60, notes: 'Push Day B: Flat DB press and shoulder OHP' },
      [getPastDate(4)]: { completed: true, value: 55, notes: 'Pull Day B: Pull-ups, cable lateral raises, hammer curls' },
      [getPastDate(5)]: { completed: true, value: 65, notes: 'Leg Day B: Bulgarian split squats and leg curls' },
      [getPastDate(7)]: { completed: true, value: 60 },
      [getPastDate(8)]: { completed: true, value: 75 },
    }
  },
  {
    id: 'habit-water',
    title: 'Water First & Hydrate (Flush Toxins)',
    icon: '💧',
    description: 'Drink 500ml water upon waking, reaching 3,000ml throughout the day.',
    targetType: 'count',
    targetValue: 3000,
    targetUnit: 'ml',
    frequency: 'Daily',
    priority: 'Medium',
    tags: ['Health', 'Hydration', 'Morning'],
    color: 'teal',
    streak: 12,
    longestStreak: 21,
    createdAt: '2026-08-01',
    history: {
      [getPastDate(0)]: { completed: true, value: 3200 },
      [getPastDate(1)]: { completed: true, value: 3000 },
      [getPastDate(2)]: { completed: true, value: 3100 },
      [getPastDate(3)]: { completed: true, value: 3000 },
      [getPastDate(4)]: { completed: true, value: 2900 },
      [getPastDate(5)]: { completed: true, value: 3000 },
    }
  },
  {
    id: 'habit-phone-boundaries',
    title: 'Phone-Free Mornings & Nights',
    icon: '📵',
    description: 'No phone during first 1 hour AM and last 1 hour before sleep. Charge phone outside bedroom overnight.',
    targetType: 'boolean',
    targetValue: 1,
    targetUnit: 'check',
    frequency: 'Daily',
    priority: 'High',
    tags: ['Digital Detox', 'Sleep', 'Morning', 'Focus'],
    color: 'purple',
    streak: 6,
    longestStreak: 12,
    createdAt: '2026-08-01',
    notesMarkdown: `# 📵 Phone-Free Morning & Night Protocol
- **Morning (First 1 Hour)**: Wake up, brush, drink 500ml water, and prepare top 3 priorities before touching device.
- **Night (Last 1 Hour)**: Turn on bedtime mode at 10 PM. Charge phone outside the bedroom to guarantee restful sleep and melatonin production.
- **Bonus Friction**: Keep screen color filter on Grayscale to eliminate dopamine triggers.`,
    history: {
      [getPastDate(0)]: { completed: true, value: 1, notes: 'Protected morning routine and left phone outside bedroom overnight' },
      [getPastDate(1)]: { completed: true, value: 1 },
      [getPastDate(2)]: { completed: true, value: 1 },
      [getPastDate(3)]: { completed: true, value: 1 },
      [getPastDate(4)]: { completed: true, value: 1 },
      [getPastDate(5)]: { completed: true, value: 1 },
    }
  }
];


export const INITIAL_SPRINT_GOALS: SprintGoal[] = [
  {
    id: 'sprint-sem5',
    title: 'BTech Sem 5 Placement & IoT Milestone',
    category: 'Study PPL',
    targetDate: '2026-10-15',
    progressPercent: 70,
    status: 'In Progress',
    deliverable: 'Master 2-hour daily deep work, MQTT hands-on IoT telemetry, solve 30 placement DSA problems, and sustain 6:30 AM morning walks.',
    checklist: [
      { id: 'c-s5-1', text: '10 Days 2-Hour Deep Work Streak (Phone Outside Room)', done: true },
      { id: 'c-s5-2', text: 'Daily 1 Placement Problem (15 problems solved)', done: true },
      { id: 'c-s5-3', text: 'Run live MQTT sensor test & publish IoT payload', done: true },
      { id: 'c-s5-4', text: 'Maintain 6:30 AM morning walk streak for full energy', done: true }
    ]
  },
  {
    id: 'sprint-digital-detox',
    title: 'Phone-Free Mornings & Nights 14-Day Reset',
    category: 'General',
    targetDate: '2026-09-30',
    progressPercent: 60,
    status: 'In Progress',
    deliverable: 'Zero phone usage first 60 minutes AM and last 60 minutes before sleep to lock in circadian rhythm.',
    checklist: [
      { id: 'c-p1', text: 'Week 1: Charge phone outside bedroom overnight (7/7 days)', done: true },
      { id: 'c-p2', text: 'First 1 hour AM: Hydrate 500ml + morning sunlight walk before screen', done: true },
      { id: 'c-p3', text: 'Night bedtime mode at 10 PM with zero late-night reels', done: false },
      { id: 'c-p4', text: 'Turn accessibility screen filter to Grayscale mode', done: true }
    ]
  },
  {
    id: 'sprint-2',
    title: '20-Session Monthly Gym Consistency Challenge',
    category: 'Gym',
    targetDate: '2026-09-30',
    progressPercent: 80,
    status: 'In Progress',
    deliverable: 'Hit at least 20 focused gym sessions with progressive overload logged.',
    checklist: [
      { id: 'c5', text: 'Week 1: 5 workout sessions completed', done: true },
      { id: 'c6', text: 'Week 2: 5 workout sessions completed', done: true },
      { id: 'c7', text: 'Week 3: 5 workout sessions completed', done: true },
      { id: 'c8', text: 'Week 4: 5 workout sessions + PR testing', done: false }
    ]
  }
];

export const INITIAL_CURRICULUM_TOPICS: CurriculumTopic[] = [
  {
    id: 'curr-1',
    title: 'Placement DSA & Problem Solving',
    level: 'Foundations',
    skills: ['Two Pointers', 'Sliding Window', 'Binary Search', 'Trees & Graphs'],
    recommendedHabit: 'Daily 1 Placement Problem (DSA / LeetCode)',
    status: 'Mastered',
    keyAlgorithmsOrTools: ['LeetCode', 'NeetCode', 'Striver SDE Sheet', 'VS Code']
  },
  {
    id: 'curr-2',
    title: 'Hypertrophy & Strength Foundations',
    level: 'Foundations',
    skills: ['Compound Movements', 'Progressive Overload', 'Form & Mechanics', 'Recovery'],
    recommendedHabit: 'Gym & Workout (Push/Pull/Legs)',
    status: 'Mastered',
    keyAlgorithmsOrTools: ['Barbells', 'Dumbbells', 'Cables', 'Logbook']
  }
];

export const INITIAL_STUDY_LOGS: StudySessionLog[] = [
  {
    id: 'log-1',
    habitId: 'habit-sem5-deepwork',
    habitTitle: '2-Hour Deep Work',
    durationMinutes: 120,
    date: getPastDate(0),
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    notes: 'Hands-on MQTT IoT subscriber code & process scheduling implementation.'
  },
  {
    id: 'log-2',
    habitId: 'habit-gym-ppl',
    habitTitle: 'Gym & Workout (Push/Pull/Legs)',
    durationMinutes: 65,
    date: getPastDate(0),
    timestamp: Date.now() - 1000 * 60 * 60 * 5,
    notes: 'Push Day session: hit 4 sets of incline bench and shoulder press.'
  },
  {
    id: 'log-3',
    habitId: 'habit-sem5-placement-dsa',
    habitTitle: 'Daily 1 Placement Problem',
    durationMinutes: 45,
    date: getPastDate(1),
    timestamp: Date.now() - 1000 * 60 * 60 * 26,
    notes: 'Solved 3Sum problem with Two Pointers and analyzed time complexity.'
  },
  {
    id: 'log-4',
    habitId: 'habit-gym-ppl',
    habitTitle: 'Gym & Workout (Push/Pull/Legs)',
    durationMinutes: 60,
    date: getPastDate(1),
    timestamp: Date.now() - 1000 * 60 * 60 * 29,
    notes: 'Pull Day: heavy deadlifts and lat pull downs.'
  }
];

export const INITIAL_DISTRACTION_RULES: DistractionRule[] = [
  {
    id: 'rule-youtube',
    name: 'YouTube (YT)',
    category: 'youtube',
    domains: ['youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com', 'music.youtube.com'],
    icon: '🔴',
    enabled: true,
    blockedCount: 14,
    description: 'Disables YouTube video feeds, algorithmic shorts, and recommended rabbit holes during study.'
  },
  {
    id: 'rule-games',
    name: 'Gaming & Platforms',
    category: 'games',
    domains: [
      'steampowered.com',
      'steamcommunity.com',
      'discord.com',
      'twitch.tv',
      'roblox.com',
      'poki.com',
      'epicgames.com',
      'crazygames.com',
      'chess.com',
      'ign.com',
      'battle.net'
    ],
    icon: '🎮',
    enabled: true,
    blockedCount: 9,
    description: 'Disables PC/browser games, Steam community, Twitch game streams, Discord servers, and web game portals.'
  },
  {
    id: 'rule-instagram',
    name: 'Instagram (IG)',
    category: 'instagram',
    domains: ['instagram.com', 'threads.net', 'ig.me'],
    icon: '📸',
    enabled: true,
    blockedCount: 21,
    description: 'Disables Instagram endless feed scroll, reels, stories, direct messages, and Threads.'
  }
];

export const INITIAL_BLOCKER_STATE: DistractionBlockerState = {
  isActive: true,
  autoBlockDuringTimer: true,
  strictMode: false,
  tabSwitchGuardian: true,
  totalInterceptions: 44,
  tabSwitchesDetected: 8,
  rules: INITIAL_DISTRACTION_RULES
};

