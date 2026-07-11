import { Exercise } from '../types';

export const INITIAL_EXERCISES: Exercise[] = [
  // Chest
  { id: 'bench_press', name: 'Barbell Bench Press', category: 'Chest', equipment: 'Barbell' },
  { id: 'db_bench_press', name: 'Dumbbell Bench Press', category: 'Chest', equipment: 'Dumbbell' },
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', category: 'Chest', equipment: 'Dumbbell' },
  { id: 'chest_fly', name: 'Cable Chest Fly', category: 'Chest', equipment: 'Cable' },
  { id: 'pushups', name: 'Pushups', category: 'Chest', equipment: 'Bodyweight' },
  { id: 'dip_chest', name: 'Chest Dips', category: 'Chest', equipment: 'Bodyweight' },

  // Back
  { id: 'deadlift', name: 'Barbell Deadlift', category: 'Back', equipment: 'Barbell' },
  { id: 'pullups', name: 'Pullups', category: 'Back', equipment: 'Bodyweight' },
  { id: 'lat_pulldown', name: 'Cable Lat Pulldown', category: 'Back', equipment: 'Machine' },
  { id: 'barbell_row', name: 'Barbell Row', category: 'Back', equipment: 'Barbell' },
  { id: 'seated_cable_row', name: 'Seated Cable Row', category: 'Back', equipment: 'Cable' },
  { id: 'face_pulls', name: 'Face Pulls', category: 'Back', equipment: 'Cable' },

  // Legs
  { id: 'back_squat', name: 'Barbell Back Squat', category: 'Legs', equipment: 'Barbell' },
  { id: 'leg_press', name: 'Leg Press', category: 'Legs', equipment: 'Machine' },
  { id: 'leg_extensions', name: 'Leg Extension', category: 'Legs', equipment: 'Machine' },
  { id: 'leg_curls', name: 'Lying Leg Curl', category: 'Legs', equipment: 'Machine' },
  { id: 'calf_raises', name: 'Standing Calf Raise', category: 'Legs', equipment: 'Machine' },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', category: 'Legs', equipment: 'Dumbbell' },

  // Shoulders
  { id: 'overhead_press', name: 'Barbell Overhead Press', category: 'Shoulders', equipment: 'Barbell' },
  { id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', category: 'Shoulders', equipment: 'Dumbbell' },
  { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', category: 'Shoulders', equipment: 'Dumbbell' },
  { id: 'rear_delt_fly', name: 'Dumbbell Rear Delt Fly', category: 'Shoulders', equipment: 'Dumbbell' },

  // Arms
  { id: 'bicep_curl_db', name: 'Dumbbell Bicep Curl', category: 'Arms', equipment: 'Dumbbell' },
  { id: 'bicep_curl_bb', name: 'Barbell Bicep Curl', category: 'Arms', equipment: 'Barbell' },
  { id: 'hammer_curl', name: 'Dumbbell Hammer Curl', category: 'Arms', equipment: 'Dumbbell' },
  { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown', category: 'Arms', equipment: 'Cable' },
  { id: 'overhead_tricep_ext', name: 'Dumbbell Overhead Tricep Extension', category: 'Arms', equipment: 'Dumbbell' },

  // Core
  { id: 'plank', name: 'Plank', category: 'Core', equipment: 'Bodyweight' },
  { id: 'crunches', name: 'Crunches', category: 'Core', equipment: 'Bodyweight' },
  { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', category: 'Core', equipment: 'Bodyweight' },
  { id: 'russian_twist', name: 'Russian Twist', category: 'Core', equipment: 'Bodyweight' },

  // Cardio
  { id: 'running', name: 'Running', category: 'Cardio', equipment: 'None' },
  { id: 'cycling', name: 'Cycling', category: 'Cardio', equipment: 'None' },
  { id: 'swimming', name: 'Swimming', category: 'Cardio', equipment: 'None' },
  { id: 'rowing', name: 'Rowing Machine', category: 'Cardio', equipment: 'Machine' }
];
