import { Workout, GarminData, RoutineTemplate, UserProfile, NutritionLog } from '../types';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Aryan',
  weight: 78.5,
  height: 180,
  targetCalories: 2600,
  targetProtein: 155,
  targetWater: 3000
};

// Generates dates relative to today
const getDateAgo = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
};

const getDateTimeAgo = (days: number, hours: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
};

export const MOCK_TEMPLATES: RoutineTemplate[] = [
  {
    id: 'push_template',
    name: 'Push Day (Chest/Shoulders/Triceps)',
    notes: 'Focus on progressive overload on the bench press.',
    exercises: [
      {
        exerciseId: 'bench_press',
        sets: [
          { id: 'p1', type: 'normal', weight: 80, reps: 8, completed: false },
          { id: 'p2', type: 'normal', weight: 80, reps: 8, completed: false },
          { id: 'p3', type: 'normal', weight: 80, reps: 7, completed: false }
        ]
      },
      {
        exerciseId: 'overhead_press',
        sets: [
          { id: 'p4', type: 'normal', weight: 45, reps: 8, completed: false },
          { id: 'p5', type: 'normal', weight: 45, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'tricep_pushdown',
        sets: [
          { id: 'p6', type: 'normal', weight: 25, reps: 12, completed: false },
          { id: 'p7', type: 'normal', weight: 30, reps: 10, completed: false }
        ]
      }
    ]
  },
  {
    id: 'pull_template',
    name: 'Pull Day (Back/Biceps)',
    notes: 'Strict form pullups and heavy rows.',
    exercises: [
      {
        exerciseId: 'pullups',
        sets: [
          { id: 'l1', type: 'normal', weight: 0, reps: 10, completed: false },
          { id: 'l2', type: 'normal', weight: 0, reps: 8, completed: false },
          { id: 'l3', type: 'normal', weight: 0, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'barbell_row',
        sets: [
          { id: 'l4', type: 'normal', weight: 65, reps: 10, completed: false },
          { id: 'l5', type: 'normal', weight: 65, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'bicep_curl_db',
        sets: [
          { id: 'l6', type: 'normal', weight: 16, reps: 12, completed: false },
          { id: 'l7', type: 'normal', weight: 16, reps: 10, completed: false }
        ]
      }
    ]
  },
  {
    id: 'leg_template',
    name: 'Leg Day (Quads/Hamstrings/Calves)',
    notes: 'Deep squats and heavy leg press.',
    exercises: [
      {
        exerciseId: 'back_squat',
        sets: [
          { id: 'sq1', type: 'normal', weight: 100, reps: 8, completed: false },
          { id: 'sq2', type: 'normal', weight: 100, reps: 8, completed: false },
          { id: 'sq3', type: 'normal', weight: 105, reps: 6, completed: false }
        ]
      },
      {
        exerciseId: 'leg_curls',
        sets: [
          { id: 'sq4', type: 'normal', weight: 45, reps: 12, completed: false },
          { id: 'sq5', type: 'normal', weight: 45, reps: 10, completed: false }
        ]
      }
    ]
  }
];

export const MOCK_WORKOUT_HISTORY: Workout[] = [
  {
    id: 'w1',
    name: 'Leg Day (Quads/Hamstrings/Calves)',
    date: getDateTimeAgo(4, 18), // 4 days ago at 6 PM
    duration: 3240, // 54 mins
    templateId: 'leg_template',
    notes: 'Felt very powerful. Completed all working squat sets at 100kg.',
    exercises: [
      {
        exerciseId: 'back_squat',
        sets: [
          { id: 's1', type: 'normal', weight: 100, reps: 8, completed: true },
          { id: 's2', type: 'normal', weight: 100, reps: 8, completed: true },
          { id: 's3', type: 'normal', weight: 105, reps: 6, completed: true }
        ]
      },
      {
        exerciseId: 'leg_curls',
        sets: [
          { id: 's4', type: 'normal', weight: 45, reps: 12, completed: true },
          { id: 's5', type: 'normal', weight: 45, reps: 10, completed: true }
        ]
      },
      {
        exerciseId: 'calf_raises',
        sets: [
          { id: 's6', type: 'normal', weight: 60, reps: 15, completed: true },
          { id: 's7', type: 'normal', weight: 60, reps: 15, completed: true }
        ]
      }
    ]
  },
  {
    id: 'w2',
    name: 'Push Day (Chest/Shoulders/Triceps)',
    date: getDateTimeAgo(2, 17), // 2 days ago at 5 PM
    duration: 3420, // 57 mins
    templateId: 'push_template',
    notes: 'Decent performance. Shoulder press felt a bit heavy.',
    exercises: [
      {
        exerciseId: 'bench_press',
        sets: [
          { id: 's8', type: 'normal', weight: 80, reps: 8, completed: true },
          { id: 's9', type: 'normal', weight: 80, reps: 8, completed: true },
          { id: 's10', type: 'normal', weight: 80, reps: 7, completed: true }
        ]
      },
      {
        exerciseId: 'overhead_press',
        sets: [
          { id: 's11', type: 'normal', weight: 45, reps: 8, completed: true },
          { id: 's12', type: 'normal', weight: 45, reps: 7, completed: true }
        ]
      },
      {
        exerciseId: 'tricep_pushdown',
        sets: [
          { id: 's13', type: 'normal', weight: 25, reps: 12, completed: true },
          { id: 's14', type: 'normal', weight: 30, reps: 10, completed: true }
        ]
      }
    ]
  },
  {
    id: 'w3',
    name: 'Pull Day (Back/Biceps)',
    date: getDateTimeAgo(1, 16), // Yesterday at 4 PM
    duration: 2900, // 48 mins
    templateId: 'pull_template',
    notes: 'Did deadlifts for a heavy single. Bicep pump was insane.',
    exercises: [
      {
        exerciseId: 'deadlift',
        sets: [
          { id: 's15', type: 'normal', weight: 140, reps: 5, completed: true },
          { id: 's16', type: 'normal', weight: 150, reps: 3, completed: true },
          { id: 's17', type: 'normal', weight: 160, reps: 1, completed: true }
        ]
      },
      {
        exerciseId: 'pullups',
        sets: [
          { id: 's18', type: 'normal', weight: 0, reps: 10, completed: true },
          { id: 's19', type: 'normal', weight: 0, reps: 9, completed: true },
          { id: 's20', type: 'normal', weight: 0, reps: 8, completed: true }
        ]
      },
      {
        exerciseId: 'bicep_curl_db',
        sets: [
          { id: 's21', type: 'normal', weight: 16, reps: 12, completed: true },
          { id: 's22', type: 'normal', weight: 16, reps: 10, completed: true }
        ]
      }
    ]
  }
];

export const MOCK_GARMIN_HISTORY: GarminData[] = [
  {
    date: getDateAgo(6),
    sleepHours: 7.2,
    sleepQuality: 68,
    hrv: 52,
    recoveryHours: 12,
    steps: 8400,
    activeCalories: 350,
    restingHeartRate: 61,
    activities: []
  },
  {
    date: getDateAgo(5),
    sleepHours: 8.1,
    sleepQuality: 84,
    hrv: 62,
    recoveryHours: 0,
    steps: 12500,
    activeCalories: 600,
    restingHeartRate: 58,
    activities: [
      {
        id: 'garmin_act_1',
        type: 'Run',
        date: getDateTimeAgo(5, 7), // 7 AM
        duration: 2100, // 35 mins
        distance: 5000, // 5k
        calories: 420,
        avgHeartRate: 148,
        maxHeartRate: 165
      }
    ]
  },
  {
    date: getDateAgo(4), // Leg Day
    sleepHours: 6.9,
    sleepQuality: 61,
    hrv: 49,
    recoveryHours: 28, // High recovery after leg day
    steps: 9200,
    activeCalories: 480,
    restingHeartRate: 63,
    activities: []
  },
  {
    date: getDateAgo(3),
    sleepHours: 7.8,
    sleepQuality: 78,
    hrv: 55,
    recoveryHours: 14,
    steps: 6100,
    activeCalories: 200,
    restingHeartRate: 60,
    activities: []
  },
  {
    date: getDateAgo(2), // Push Day
    sleepHours: 7.5,
    sleepQuality: 74,
    hrv: 58,
    recoveryHours: 20,
    steps: 11000,
    activeCalories: 550,
    restingHeartRate: 59,
    activities: [
      {
        id: 'garmin_act_2',
        type: 'Swim',
        date: getDateTimeAgo(2, 8), // 8 AM
        duration: 1800, // 30 mins
        distance: 1000,
        calories: 300,
        avgHeartRate: 135
      }
    ]
  },
  {
    date: getDateAgo(1), // Pull Day
    sleepHours: 8.4,
    sleepQuality: 88,
    hrv: 65,
    recoveryHours: 24,
    steps: 8900,
    activeCalories: 450,
    restingHeartRate: 57,
    activities: []
  },
  {
    date: getDateAgo(0), // TODAY
    sleepHours: 8.2,
    sleepQuality: 85,
    hrv: 68,
    recoveryHours: 8, // Fully recovering
    steps: 4200,
    activeCalories: 150,
    restingHeartRate: 56,
    activities: []
  }
];

export const MOCK_NUTRITION_HISTORY: NutritionLog[] = [
  { date: getDateAgo(2), calories: 2550, protein: 160, water: 2800 },
  { date: getDateAgo(1), calories: 2700, protein: 165, water: 3200 },
  { date: getDateAgo(0), calories: 1200, protein: 85, water: 1500 } // today so far
];
