import React, { useState, useEffect } from 'react';
import { 
  Activity, Dumbbell, RefreshCw, BookOpen, User, X, Check, Save 
} from 'lucide-react';
import { Workout, GarminData, GarminActivity, RoutineTemplate, UserProfile, NutritionLog, Exercise } from './types';
import { INITIAL_EXERCISES } from './data/exercises';
import { 
  DEFAULT_USER_PROFILE, MOCK_TEMPLATES, MOCK_WORKOUT_HISTORY, 
  MOCK_GARMIN_HISTORY, MOCK_NUTRITION_HISTORY 
} from './data/mockData';

import Dashboard from './components/Dashboard';
import WorkoutTracker from './components/WorkoutTracker';
import GarminSync from './components/GarminSync';
import ExerciseLibrary from './components/ExerciseLibrary';

export default function App() {
  const [activeNav, setActiveNav] = useState<'dashboard' | 'workout' | 'garmin' | 'library'>('dashboard');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // --- STATE WITH LOCALSTORAGE PERSISTENCE ---
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('fit_profile');
    return saved ? JSON.parse(saved) : DEFAULT_USER_PROFILE;
  });

  const [workoutHistory, setWorkoutHistory] = useState<Workout[]>(() => {
    const saved = localStorage.getItem('fit_workouts');
    return saved ? JSON.parse(saved) : MOCK_WORKOUT_HISTORY;
  });

  const [templates, setTemplates] = useState<RoutineTemplate[]>(() => {
    const saved = localStorage.getItem('fit_templates');
    return saved ? JSON.parse(saved) : MOCK_TEMPLATES;
  });

  const [garminHistory, setGarminHistory] = useState<GarminData[]>(() => {
    const saved = localStorage.getItem('fit_garmin');
    return saved ? JSON.parse(saved) : MOCK_GARMIN_HISTORY;
  });

  const [nutritionHistory, setNutritionHistory] = useState<NutritionLog[]>(() => {
    const saved = localStorage.getItem('fit_nutrition');
    return saved ? JSON.parse(saved) : MOCK_NUTRITION_HISTORY;
  });

  const [exercises, setExercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem('fit_exercises');
    return saved ? JSON.parse(saved) : INITIAL_EXERCISES;
  });

  // --- LOCALSTORAGE SYNC EFFECT ---
  useEffect(() => {
    localStorage.setItem('fit_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('fit_workouts', JSON.stringify(workoutHistory));
  }, [workoutHistory]);

  useEffect(() => {
    localStorage.setItem('fit_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('fit_garmin', JSON.stringify(garminHistory));
  }, [garminHistory]);

  useEffect(() => {
    localStorage.setItem('fit_nutrition', JSON.stringify(nutritionHistory));
  }, [nutritionHistory]);

  useEffect(() => {
    localStorage.setItem('fit_exercises', JSON.stringify(exercises));
  }, [exercises]);

  // --- PROFILE UPDATE HANDLERS ---
  const [editName, setEditName] = useState(userProfile.name);
  const [editWeight, setEditWeight] = useState(userProfile.weight);
  const [editHeight, setEditHeight] = useState(userProfile.height);
  const [editCal, setEditCal] = useState(userProfile.targetCalories);
  const [editProt, setEditProt] = useState(userProfile.targetProtein);
  const [editWat, setEditWat] = useState(userProfile.targetWater);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      name: editName,
      weight: editWeight,
      height: editHeight,
      targetCalories: editCal,
      targetProtein: editProt,
      targetWater: editWat
    };
    setUserProfile(updated);
    setIsProfileOpen(false);
  };

  // --- NUTRIENT TRACKING MUTATORS ---
  const todayStr = new Date().toISOString().split('T')[0];

  const mutateNutrition = (key: 'calories' | 'protein' | 'water', amount: number) => {
    const updatedHistory = [...nutritionHistory];
    const todayIdx = updatedHistory.findIndex(n => n.date === todayStr);

    if (todayIdx > -1) {
      updatedHistory[todayIdx] = {
        ...updatedHistory[todayIdx],
        [key]: Math.max(0, updatedHistory[todayIdx][key] + amount)
      };
    } else {
      updatedHistory.push({
        date: todayStr,
        calories: key === 'calories' ? amount : 0,
        protein: key === 'protein' ? amount : 0,
        water: key === 'water' ? amount : 0
      });
    }
    setNutritionHistory(updatedHistory);
  };

  // --- STRENGTH / WORKOUT HANDLERS ---
  const handleSaveWorkout = (newWorkout: Workout) => {
    setWorkoutHistory([newWorkout, ...workoutHistory]);
  };

  const handleSaveTemplate = (newTemplate: RoutineTemplate) => {
    setTemplates([newTemplate, ...templates]);
  };

  const handleDeleteWorkout = (id: string) => {
    if (confirm("Are you sure you want to delete this workout log?")) {
      setWorkoutHistory(workoutHistory.filter(w => w.id !== id));
    }
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm("Are you sure you want to delete this routine template?")) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  // --- GARMIN TELEMETRY HANDLERS ---
  const handleSyncTelemetry = (telemetry: GarminData) => {
    const updated = [...garminHistory];
    const idx = updated.findIndex(g => g.date === telemetry.date);
    if (idx > -1) {
      updated[idx] = telemetry;
    } else {
      updated.push(telemetry);
    }
    setGarminHistory(updated);
  };

  const handleImportActivity = (activity: GarminActivity) => {
    // 1. Add to the active activities list for today
    const updated = [...garminHistory];
    const todayData = updated.find(g => g.date === todayStr);

    if (todayData) {
      todayData.activities = [...(todayData.activities || []), activity];
      todayData.activeCalories += activity.calories;
    } else {
      updated.push({
        date: todayStr,
        sleepHours: 8.0,
        sleepQuality: 80,
        hrv: 60,
        recoveryHours: 12,
        steps: 8000,
        activeCalories: activity.calories,
        restingHeartRate: 58,
        activities: [activity]
      });
    }
    setGarminHistory(updated);
  };

  const handleAddCustomExercise = (newEx: Exercise) => {
    setExercises([...exercises, newEx]);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 flex flex-col antialiased">
      {/* Premium iOS Native Web Shell Container */}
      <div className="w-full max-w-md mx-auto bg-[#0a0a0c] min-h-screen flex flex-col relative shadow-[0_0_50px_rgba(0,0,0,0.8)] border-x border-white/5">
        
        {/* iOS Native App Header Bar */}
        <header className="sticky top-0 z-30 bg-[#0a0a0c]/90 backdrop-blur-md border-b border-white/5 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Dumbbell className="h-4.5 w-4.5 text-white transform -rotate-12" />
            </div>
            <div>
              <span className="text-sm font-display font-bold uppercase tracking-wider text-white">Atlas Central <span className="text-blue-500 text-[10px] align-top font-mono tracking-normal ml-0.5">PRO</span></span>
            </div>
          </div>

          <button
            onClick={() => {
              // Open and sync editing profile variables
              setEditName(userProfile.name);
              setEditWeight(userProfile.weight);
              setEditHeight(userProfile.height);
              setEditCal(userProfile.targetCalories);
              setEditProt(userProfile.targetProtein);
              setEditWat(userProfile.targetWater);
              setIsProfileOpen(true);
            }}
            className="flex items-center space-x-1.5 bg-white/5 border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-xl text-slate-300 hover:text-white transition-all text-xs font-semibold"
          >
            <User className="h-3.5 w-3.5 text-blue-400" />
            <span>Profile</span>
          </button>
        </header>

        {/* Dynamic App Body Viewport */}
        <main className="flex-1 flex flex-col px-4 pt-4 overflow-y-auto">
          {activeNav === 'dashboard' && (
            <Dashboard 
              userProfile={userProfile}
              garminHistory={garminHistory}
              workoutHistory={workoutHistory}
              nutritionHistory={nutritionHistory}
              exercises={exercises}
              onAddWater={(val) => mutateNutrition('water', val)}
              onAddProtein={(val) => mutateNutrition('protein', val)}
              onAddCalories={(val) => mutateNutrition('calories', val)}
              onUpdateProfile={setUserProfile}
            />
          )}

          {activeNav === 'workout' && (
            <WorkoutTracker 
              workoutHistory={workoutHistory}
              templates={templates}
              exercises={exercises}
              onSaveWorkout={handleSaveWorkout}
              onSaveTemplate={handleSaveTemplate}
              onDeleteWorkout={handleDeleteWorkout}
              onDeleteTemplate={handleDeleteTemplate}
            />
          )}

          {activeNav === 'garmin' && (
            <GarminSync 
              garminHistory={garminHistory}
              onSyncTelemetry={handleSyncTelemetry}
              onImportActivity={handleImportActivity}
            />
          )}

          {activeNav === 'library' && (
            <ExerciseLibrary 
              exercises={exercises}
              onAddCustomExercise={handleAddCustomExercise}
            />
          )}
        </main>

        {/* iOS Native Feeling Bottom Nav Bar */}
        <nav className="sticky bottom-0 z-30 bg-[#0a0a0c]/95 backdrop-blur-md border-t border-white/5 px-4 py-2.5 flex justify-around items-center">
          {/* Dashboard Tab */}
          <button 
            onClick={() => setActiveNav('dashboard')}
            className={`flex flex-col items-center space-y-1 transition-all ${
              activeNav === 'dashboard' ? 'text-blue-500 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Activity className="h-5 w-5" />
            <span className="text-[10px] font-semibold tracking-tight">Hub</span>
          </button>

          {/* Workout (Hevy) Tab */}
          <button 
            onClick={() => setActiveNav('workout')}
            className={`flex flex-col items-center space-y-1 transition-all ${
              activeNav === 'workout' ? 'text-blue-500 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Dumbbell className="h-5 w-5" />
            <span className="text-[10px] font-semibold tracking-tight">Workout</span>
          </button>

          {/* Garmin Connection Tab */}
          <button 
            onClick={() => setActiveNav('garmin')}
            className={`flex flex-col items-center space-y-1 transition-all ${
              activeNav === 'garmin' ? 'text-blue-500 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <RefreshCw className="h-5 w-5" />
            <span className="text-[10px] font-semibold tracking-tight">Garmin</span>
          </button>

          {/* Movements Library Tab */}
          <button 
            onClick={() => setActiveNav('library')}
            className={`flex flex-col items-center space-y-1 transition-all ${
              activeNav === 'library' ? 'text-blue-500 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-[10px] font-semibold tracking-tight">Exercises</span>
          </button>
        </nav>

        {/* USER PROFILE & TARGETS EDIT MODAL */}
        {isProfileOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0f0f12] w-full max-w-sm rounded-3xl border border-white/10 p-5 flex flex-col justify-between space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-display font-bold text-slate-100 flex items-center gap-1.5">
                  <User className="h-5 w-5 text-blue-500" />
                  Your Athletic Profile
                </h3>
                <button 
                  onClick={() => setIsProfileOpen(false)}
                  className="text-slate-400 hover:text-slate-100 bg-white/5 p-1.5 rounded-full transition-colors border border-white/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Athletic Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-[#050507] text-xs text-slate-100 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Weight */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={editWeight}
                      onChange={(e) => setEditWeight(parseFloat(e.target.value) || 0)}
                      className="w-full bg-[#050507] text-xs text-slate-100 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                    />
                  </div>

                  {/* Height */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Height (cm)</label>
                    <input
                      type="number"
                      value={editHeight}
                      onChange={(e) => setEditHeight(parseInt(e.target.value, 10) || 0)}
                      className="w-full bg-[#050507] text-xs text-slate-100 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                    />
                  </div>
                </div>

                {/* Targets block */}
                <div className="pt-2 border-t border-white/5 space-y-3">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">Fuel Targets</span>
                  
                  <div className="grid grid-cols-3 gap-2">
                    {/* Calories */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Cal (kcal)</label>
                      <input
                        type="number"
                        value={editCal}
                        onChange={(e) => setEditCal(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-[#050507] text-xs text-slate-100 p-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10 text-center font-semibold"
                      />
                    </div>

                    {/* Protein */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Prot (g)</label>
                      <input
                        type="number"
                        value={editProt}
                        onChange={(e) => setEditProt(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-[#050507] text-xs text-slate-100 p-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10 text-center font-semibold"
                      />
                    </div>

                    {/* Water */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Water (ml)</label>
                      <input
                        type="number"
                        value={editWat}
                        onChange={(e) => setEditWat(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-[#050507] text-xs text-slate-100 p-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10 text-center font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-500/15 transition-all flex items-center justify-center gap-1.5"
                >
                  <Save className="h-4 w-4" /> Save Settings
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
