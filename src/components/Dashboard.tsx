import React, { useState, useEffect } from 'react';
import { 
  Activity, Moon, Footprints, Clock, Flame, Sparkles, 
  Droplet, Utensils, Send, TrendingUp, Info, ChevronRight, Zap
} from 'lucide-react';
import { Workout, GarminData, NutritionLog, UserProfile, AICoachResponse, Exercise } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface DashboardProps {
  userProfile: UserProfile;
  garminHistory: GarminData[];
  workoutHistory: Workout[];
  nutritionHistory: NutritionLog[];
  exercises: Exercise[];
  onAddWater: (amount: number) => void;
  onAddProtein: (amount: number) => void;
  onAddCalories: (amount: number) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

export default function Dashboard({
  userProfile,
  garminHistory,
  workoutHistory,
  nutritionHistory,
  exercises,
  onAddWater,
  onAddProtein,
  onAddCalories,
  onUpdateProfile
}: DashboardProps) {
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<AICoachResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Get current date state
  const todayStr = new Date().toISOString().split('T')[0];
  const garminToday = garminHistory.find(g => g.date === todayStr) || garminHistory[garminHistory.length - 1];
  const nutritionToday = nutritionHistory.find(n => n.date === todayStr) || { calories: 0, protein: 0, water: 0 };

  // 2. Muscle Recovery & Soreness Calculations
  const muscleRecoveryTimes: Record<string, number> = {
    'Chest': 48,
    'Back': 48,
    'Legs': 72,
    'Shoulders': 48,
    'Arms': 36,
    'Core': 24,
    'Cardio': 12,
    'Full Body': 48
  };

  const calculateMuscleRecovery = () => {
    const recovery: Record<string, number> = {
      'Chest': 100,
      'Back': 100,
      'Legs': 100,
      'Shoulders': 100,
      'Arms': 100,
      'Core': 100
    };

    const now = new Date().getTime();

    // Loop from oldest to newest to find the last time each muscle was hit
    const muscleLastHit: Record<string, number> = {};

    workoutHistory.forEach(workout => {
      const workoutTime = new Date(workout.date).getTime();
      workout.exercises.forEach(we => {
        const exercise = exercises.find(e => e.id === we.exerciseId);
        if (exercise) {
          const cat = exercise.category;
          if (recovery[cat] !== undefined) {
            if (!muscleLastHit[cat] || workoutTime > muscleLastHit[cat]) {
              muscleLastHit[cat] = workoutTime;
            }
          }
        }
      });
    });

    Object.keys(recovery).forEach(muscle => {
      const lastHit = muscleLastHit[muscle];
      if (lastHit) {
        const hoursSince = (now - lastHit) / (1000 * 60 * 60);
        const recoveryTimeNeeded = muscleRecoveryTimes[muscle];
        const percent = Math.min(100, Math.max(10, Math.floor((hoursSince / recoveryTimeNeeded) * 100)));
        recovery[muscle] = percent;
      }
    });

    return recovery;
  };

  const muscleFatigue = calculateMuscleRecovery();

  // 3. Dynamic Local Readiness Score Calculation (Fallback when API not yet loaded)
  const calculateLocalReadinessScore = () => {
    if (!garminToday) return 80;
    
    // Garmin values
    const sleepWeight = (garminToday.sleepQuality / 100) * 35; // max 35 pts
    const hrvWeight = Math.min(30, (garminToday.hrv / 70) * 30); // max 30 pts
    const recoveryDeduction = Math.max(0, (garminToday.recoveryHours / 72) * 20); // deduct up to 20 pts
    
    // Muscle fatigue values
    const averageMuscleRecovery = Object.values(muscleFatigue).reduce((a, b) => a + b, 0) / Object.values(muscleFatigue).length;
    const muscleWeight = (averageMuscleRecovery / 100) * 35; // max 35 pts

    const baseScore = Math.floor(sleepWeight + hrvWeight + muscleWeight - recoveryDeduction);
    return Math.min(100, Math.max(20, baseScore));
  };

  const localReadiness = calculateLocalReadinessScore();

  const getReadinessTitle = (score: number) => {
    if (score >= 85) return 'Fully Primed';
    if (score >= 70) return 'Optimal Readiness';
    if (score >= 50) return 'Accumulated Fatigue';
    return 'Overreaching / Rest Required';
  };

  const getReadinessColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
    if (score >= 70) return 'text-sky-400 border-sky-500/30 bg-sky-500/5';
    if (score >= 50) return 'text-amber-400 border-amber-500/30 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/5';
  };

  // 4. Fetch AI Coach Insights
  const fetchAiCoachInsights = async (customMessage?: string) => {
    setIsAiLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          garminData: garminToday,
          workouts: workoutHistory,
          userMessage: customMessage || chatInput,
          userProfile,
          muscleFatigue
        })
      });

      if (!response.ok) {
        let errMsg = 'Failed to reach AI Coach server';
        try {
          const errData = await response.json();
          if (errData && errData.details) {
            errMsg = `AI Coach Error: ${errData.details}`;
          } else if (errData && errData.error) {
            errMsg = `AI Coach Error: ${errData.error}`;
          }
        } catch (_) {
          // ignore parsing error
        }
        throw new Error(errMsg);
      }

      const data = await response.json();
      setAiResponse(data);
      if (customMessage) setChatInput('');
    } catch (error) {
      console.error(error);
      setErrorMsg(error instanceof Error ? error.message : 'AI Coach currently stretching in the locker room. Please try again!');
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch of AI insights on load
    fetchAiCoachInsights("Synthesize my current Garmin data and Hevy workouts to give me my daily training and recovery blueprint.");
  }, [workoutHistory.length, garminHistory.length]);

  // Combined chart data (Garmin Sleep vs. Workout Volume)
  const chartData = garminHistory.slice(-7).map((day, idx) => {
    const sleepQual = day.sleepQuality;
    const hrv = day.hrv;
    
    // Find workouts on that day
    const dayWorkouts = workoutHistory.filter(w => w.date.startsWith(day.date));
    let dailyVolume = 0;
    dayWorkouts.forEach(w => {
      w.exercises.forEach(we => {
        we.sets.forEach(s => {
          if (s.completed) dailyVolume += s.weight * s.reps;
        });
      });
    });

    return {
      name: new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }),
      'Sleep Quality': sleepQual,
      'HRV (ms)': hrv,
      'Lifting Vol (kg)': dailyVolume,
    };
  });

  return (
    <div className="flex-1 overflow-y-auto space-y-6 pb-24">
      {/* Header Profile Section */}
      <div className="flex items-center justify-between bg-[#0f0f12] p-4 rounded-2xl border border-white/5">
        <div>
          <h1 className="text-lg font-display font-bold text-slate-100">Welcome, {userProfile.name}!</h1>
          <p className="text-[11px] font-mono text-slate-400 mt-0.5 uppercase tracking-wider">Centralised Fitness Hub • Sync Status: Online</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Garmin Live</span>
        </div>
      </div>

      {/* Readiness & AI Coach Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Readiness Meter */}
        <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-blue-500" />
              Physiological Readiness
            </h2>
            <span className="text-[9px] font-mono text-slate-500">Hevy + Garmin Unified</span>
          </div>

          <div className="flex items-center gap-6 my-2">
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle 
                  cx="48" 
                  cy="48" 
                  r="40" 
                  className="stroke-white/5" 
                  strokeWidth="8" 
                  fill="transparent" 
                />
                <circle 
                  cx="48" 
                  cy="48" 
                  r="40" 
                  className={`transition-all duration-1000 ${
                    (aiResponse?.readinessScore || localReadiness) >= 85 ? 'stroke-emerald-500' :
                    (aiResponse?.readinessScore || localReadiness) >= 70 ? 'stroke-blue-500' :
                    (aiResponse?.readinessScore || localReadiness) >= 50 ? 'stroke-amber-500' : 'stroke-rose-500'
                  }`}
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray={251.2}
                  strokeDashoffset={251.2 - (251.2 * (aiResponse?.readinessScore || localReadiness)) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-display font-bold tracking-tight text-slate-100">
                  {aiResponse?.readinessScore || localReadiness}%
                </span>
              </div>
            </div>

            <div className="flex-1">
              <div className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border ${getReadinessColor(aiResponse?.readinessScore || localReadiness)}`}>
                {aiResponse?.readinessTitle || getReadinessTitle(localReadiness)}
              </div>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {aiResponse?.readinessExplanation || `Your Garmin sleep quality (${garminToday?.sleepQuality || 80}%) and high HRV (${garminToday?.hrv || 60}ms) suggests strong autonomic nervous system readiness. Your muscles are well recovered; primed for strength overloading.`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/5 text-center">
            <div>
              <p className="text-[9px] text-slate-500 uppercase font-mono">CNS state</p>
              <p className="text-xs font-semibold text-slate-200">
                {garminToday?.hrv && garminToday.hrv > 60 ? 'Parasympathetic' : 'Sympathetic'}
              </p>
            </div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase font-mono">Sleep score</p>
              <p className="text-xs font-semibold text-slate-200">{garminToday?.sleepQuality}/100</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase font-mono">Recov. Adv.</p>
              <p className="text-xs font-semibold text-slate-200">{garminToday?.recoveryHours} hrs</p>
            </div>
          </div>
        </div>

        {/* AI Fitness Coach Panel */}
        <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-blue-400 animate-pulse" />
              Garmin x Hevy AI Coach
            </h2>
            <span className="text-[9px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">Gemini 3.5</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 min-h-[120px] max-h-[140px] pr-1 scrollbar-thin">
            {isAiLoading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-2">
                <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-mono text-slate-400 animate-pulse">Analyzing telemetry & fatigue scores...</p>
              </div>
            ) : errorMsg ? (
              <p className="text-xs text-rose-400 text-center py-4">{errorMsg}</p>
            ) : aiResponse ? (
              <div className="space-y-2.5">
                <div>
                  <h4 className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-wider">Recommended Session:</h4>
                  <p className="text-xs text-slate-200 font-semibold">{aiResponse.recommendedWorkout.title}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{aiResponse.recommendedWorkout.reason}</p>
                </div>
                {aiResponse.progressiveOverloadAdvice && (
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                    <h4 className="text-[9px] font-mono font-bold text-sky-400 uppercase flex items-center gap-1">
                      <Zap className="h-3 w-3" /> Progressive Overload Suggestion
                    </h4>
                    <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">{aiResponse.progressiveOverloadAdvice}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Welcome! Ask our AI Coach to generate a hyper-targeted training blueprint combining your Garmin data and lift histories.</p>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); if (chatInput.trim()) fetchAiCoachInsights(); }} className="flex items-center gap-2 mt-4 pt-3 border-t border-white/5">
            <input 
              type="text" 
              placeholder="Ask AI Coach (e.g., 'What weight should I squat today?')" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isAiLoading}
              className="flex-1 bg-[#050507] text-xs text-slate-100 placeholder-slate-500 px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10 disabled:opacity-50"
            />
            <button 
              type="submit"
              disabled={isAiLoading || !chatInput.trim()}
              className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Anatomical Muscle Soreness Map */}
      <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5">
        <h2 className="text-sm font-display font-bold text-slate-300 flex items-center gap-1.5 mb-4">
          <Activity className="h-4 w-4 text-blue-400" />
          Anatomical Muscle Soreness & Recovery Map
        </h2>
        
        <p className="text-xs text-slate-400 mb-4">
          Recovering states calculated dynamically from heavy lift targets inside Hevy workout logs.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Object.entries(muscleFatigue).map(([muscle, percent]) => (
            <div key={muscle} className="bg-[#050507] p-3 rounded-2xl border border-white/5 relative overflow-hidden">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-medium text-slate-300">{muscle}</span>
                <span className={`text-xs font-mono font-semibold ${
                  percent >= 80 ? 'text-emerald-400' :
                  percent >= 50 ? 'text-blue-400' : 'text-rose-400'
                }`}>
                  {percent}%
                </span>
              </div>
              
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-700 ${
                    percent >= 80 ? 'bg-emerald-500' :
                    percent >= 50 ? 'bg-blue-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                <span>{percent <= 30 ? 'Very Sore' : percent <= 70 ? 'Recovering' : 'Fresh'}</span>
                <span>{muscleRecoveryTimes[muscle]}h recov</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Garmin Telemetry Quick Stats Grid */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Garmin Connect Diagnostics</h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Sleep Stats */}
          <div className="bg-[#0f0f12] p-3.5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-1 text-indigo-400">
              <span className="text-[9px] font-mono text-slate-500 uppercase">Sleep Quality</span>
              <Moon className="h-4 w-4" />
            </div>
            <p className="text-lg font-display font-bold text-slate-100">{garminToday?.sleepHours} hrs</p>
            <div className="flex justify-between items-center text-[10px] font-mono text-indigo-300 mt-1">
              <span>Score: {garminToday?.sleepQuality}/100</span>
              <span className="text-emerald-400">Excellent</span>
            </div>
          </div>

          {/* HRV */}
          <div className="bg-[#0f0f12] p-3.5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-1 text-emerald-400">
              <span className="text-[9px] font-mono text-slate-500 uppercase">HRV Status</span>
              <Activity className="h-4 w-4" />
            </div>
            <p className="text-lg font-display font-bold text-slate-100">{garminToday?.hrv} ms</p>
            <div className="flex justify-between items-center text-[10px] font-mono text-emerald-400 mt-1">
              <span>Balanced</span>
              <span>Baseline 58-75</span>
            </div>
          </div>

          {/* Steps */}
          <div className="bg-[#0f0f12] p-3.5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-1 text-sky-400">
              <span className="text-[9px] font-mono text-slate-500 uppercase">Daily Steps</span>
              <Footprints className="h-4 w-4" />
            </div>
            <p className="text-lg font-display font-bold text-slate-100">{garminToday?.steps.toLocaleString()}</p>
            <div className="flex justify-between items-center text-[10px] font-mono text-sky-400 mt-1">
              <span>Goal: 10,000</span>
              <span>{Math.floor((garminToday?.steps / 10000) * 100)}%</span>
            </div>
          </div>

          {/* Active Calories */}
          <div className="bg-[#0f0f12] p-3.5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-1 text-blue-400">
              <span className="text-[9px] font-mono text-slate-500 uppercase">Active Cal</span>
              <Flame className="h-4 w-4" />
            </div>
            <p className="text-lg font-display font-bold text-slate-100">{garminToday?.activeCalories} kcal</p>
            <div className="flex justify-between items-center text-[10px] font-mono text-blue-400 mt-1">
              <span>Total: 2,240</span>
              <span>RHR: {garminToday?.restingHeartRate} bpm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Centralised Analytics Charts */}
      <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-display font-bold text-slate-300 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-blue-500" />
            Centralised Telemetry Analytics (Last 7 Days)
          </h2>
          <span className="text-[10px] font-mono text-slate-500">Sleep vs Lifting Tonnage</span>
        </div>

        <div className="h-48 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#475569" fontSize={10} />
              <YAxis stroke="#475569" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f0f12', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '16px' }}
                labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="Sleep Quality" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorSleep)" />
              <Area type="monotone" dataKey="Lifting Vol (kg)" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <p className="text-[10px] text-slate-500 text-center mt-2 leading-relaxed">
          The overlay illustrates correlation between Garmin sleep scores and heavy lifting sessions. Notice how neural output capacity drops immediately following high-volume workouts (blue spikes).
        </p>
      </div>

      {/* Fuel & Nutrition Trackers */}
      <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 space-y-4">
        <h2 className="text-sm font-display font-bold text-slate-300 flex items-center gap-1.5">
          <Utensils className="h-4 w-4 text-blue-400" />
          Nutrition, Hydration & Fuel Log
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Water log */}
          <div className="bg-[#050507] p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">Hydration (Water)</span>
                <Droplet className="h-4 w-4 text-sky-400" />
              </div>
              <p className="text-xl font-display font-bold text-slate-100">{nutritionToday.water} ml</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Target: {userProfile.targetWater} ml</p>
            </div>
            
            <div className="mt-4 flex gap-1.5">
              <button 
                onClick={() => onAddWater(250)}
                className="flex-1 py-1.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded-xl text-xs font-semibold hover:bg-sky-500/20 active:scale-95 transition-all"
              >
                +250ml
              </button>
              <button 
                onClick={() => onAddWater(500)}
                className="flex-1 py-1.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded-xl text-xs font-semibold hover:bg-sky-500/20 active:scale-95 transition-all"
              >
                +500ml
              </button>
            </div>
          </div>

          {/* Protein Log */}
          <div className="bg-[#050507] p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">Muscle Synthesis (Protein)</span>
                <Sparkles className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-xl font-display font-bold text-slate-100">{nutritionToday.protein}g</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Target: {userProfile.targetProtein}g</p>
            </div>

            <div className="mt-4 flex gap-1.5">
              <button 
                onClick={() => onAddProtein(15)}
                className="flex-1 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold hover:bg-emerald-500/20 active:scale-95 transition-all"
              >
                +15g snack
              </button>
              <button 
                onClick={() => onAddProtein(35)}
                className="flex-1 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold hover:bg-emerald-500/20 active:scale-95 transition-all"
              >
                +35g meal
              </button>
            </div>
          </div>

          {/* Calories Log */}
          <div className="bg-[#050507] p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">Energy Fuel (Calories)</span>
                <Flame className="h-4 w-4 text-blue-400" />
              </div>
              <p className="text-xl font-display font-bold text-slate-100">{nutritionToday.calories} kcal</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Target: {userProfile.targetCalories} kcal</p>
            </div>

            <div className="mt-4 flex gap-1.5">
              <button 
                onClick={() => onAddCalories(150)}
                className="flex-1 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl text-xs font-semibold hover:bg-blue-500/20 active:scale-95 transition-all"
              >
                +150 kcal
              </button>
              <button 
                onClick={() => onAddCalories(500)}
                className="flex-1 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl text-xs font-semibold hover:bg-blue-500/20 active:scale-95 transition-all"
              >
                +500 kcal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
