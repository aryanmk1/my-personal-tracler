export interface Exercise {
  id: string;
  name: string;
  category: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Cardio' | 'Full Body';
  equipment: 'Barbell' | 'Dumbbell' | 'Machine' | 'Bodyweight' | 'Cable' | 'None';
  custom?: boolean;
  instructions?: string;
}

export type SetType = 'warmup' | 'normal' | 'drop' | 'failure';

export interface WorkoutSet {
  id: string;
  type: SetType;
  weight: number; // in kg
  reps: number;
  completed: boolean;
  previousWeight?: number;
  previousReps?: number;
}

export interface WorkoutExercise {
  exerciseId: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  name: string;
  date: string; // ISO string
  duration: number; // in seconds
  exercises: WorkoutExercise[];
  templateId?: string;
  notes?: string;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  exercises: WorkoutExercise[];
  notes?: string;
}

export interface GarminActivity {
  id: string;
  type: 'Run' | 'Walk' | 'Cycle' | 'Swim' | 'Other';
  date: string; // ISO string or YYYY-MM-DD
  duration: number; // in seconds
  distance?: number; // in meters
  calories: number;
  avgHeartRate?: number;
  maxHeartRate?: number;
}

export interface GarminData {
  date: string; // YYYY-MM-DD
  sleepHours: number;
  sleepQuality: number; // 0 - 100
  hrv: number; // in ms
  recoveryHours: number; // Garmin recovery advisor hours
  steps: number;
  activeCalories: number;
  restingHeartRate: number;
  activities: GarminActivity[];
}

export interface NutritionLog {
  date: string; // YYYY-MM-DD
  calories: number;
  protein: number; // in grams
  water: number; // in ml
}

export interface UserProfile {
  name: string;
  weight: number; // in kg
  height: number; // in cm
  targetCalories: number;
  targetProtein: number;
  targetWater: number; // in ml
}

export interface AICoachResponse {
  readinessScore: number;
  readinessTitle: string;
  readinessExplanation: string;
  insights: {
    category: 'recovery' | 'strength' | 'cardio' | 'sleep';
    title: string;
    description: string;
    impact: 'positive' | 'negative' | 'neutral';
  }[];
  recommendedWorkout: {
    title: string;
    reason: string;
    suggestedExercises: {
      exerciseName: string;
      sets: number;
      reps: string;
      instructions: string;
    }[];
  };
  progressiveOverloadAdvice: string;
}
