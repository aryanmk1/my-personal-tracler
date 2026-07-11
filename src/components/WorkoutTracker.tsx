import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, Plus, Trash2, Play, Check, CheckSquare, Square, 
  X, ChevronDown, ChevronUp, Calendar, Dumbbell, Trophy, PlusCircle, RotateCcw
} from 'lucide-react';
import { Workout, RoutineTemplate, WorkoutExercise, WorkoutSet, Exercise, SetType } from '../types';

interface WorkoutTrackerProps {
  workoutHistory: Workout[];
  templates: RoutineTemplate[];
  exercises: Exercise[];
  onSaveWorkout: (workout: Workout) => void;
  onSaveTemplate: (template: RoutineTemplate) => void;
  onDeleteWorkout: (id: string) => void;
  onDeleteTemplate: (id: string) => void;
}

export default function WorkoutTracker({
  workoutHistory,
  templates,
  exercises,
  onSaveWorkout,
  onSaveTemplate,
  onDeleteWorkout,
  onDeleteTemplate
}: WorkoutTrackerProps) {
  // Navigation inside tracker
  const [activeTab, setActiveTab] = useState<'templates' | 'history'>('templates');

  // Active workout state
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [workoutSeconds, setWorkoutSeconds] = useState(0);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const [justCompletedWorkout, setJustCompletedWorkout] = useState<Workout | null>(null);

  // Exercise selector modal inside active workout
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // New template builder state
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [builderName, setBuilderName] = useState('');
  const [builderNotes, setBuilderNotes] = useState('');
  const [builderExercises, setBuilderExercises] = useState<WorkoutExercise[]>([]);

  // Expanded history logs
  const [expandedWorkouts, setExpandedWorkouts] = useState<Record<string, boolean>>({});
  const [addingToTarget, setAddingToTarget] = useState<'active' | 'builder'>('active');

  // Live Timer Interval
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeWorkout) {
      timer = setInterval(() => {
        setWorkoutSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setWorkoutSeconds(0);
    }
    return () => clearInterval(timer);
  }, [activeWorkout]);

  // Format seconds to HH:MM:SS
  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Helper to get exercise by ID
  const getExerciseName = (id: string) => {
    return exercises.find(e => e.id === id)?.name || 'Unknown Exercise';
  };

  const getExerciseCategory = (id: string) => {
    return exercises.find(e => e.id === id)?.category || 'Other';
  };

  // Start a new empty workout
  const handleStartEmptyWorkout = () => {
    const emptyWorkout: Workout = {
      id: `w_active_${Date.now()}`,
      name: 'Empty Workout',
      date: new Date().toISOString(),
      duration: 0,
      exercises: [],
      notes: ''
    };
    setActiveWorkout(emptyWorkout);
    setWorkoutSeconds(0);
  };

  // Start workout from a Template
  const handleStartRoutine = (template: RoutineTemplate) => {
    const newWorkout: Workout = {
      id: `w_active_${Date.now()}`,
      name: template.name,
      date: new Date().toISOString(),
      duration: 0,
      templateId: template.id,
      notes: template.notes,
      exercises: template.exercises.map(ex => ({
        exerciseId: ex.exerciseId,
        sets: ex.sets.map(s => ({
          ...s,
          id: `s_act_${Math.random().toString(36).substr(2, 9)}`,
          completed: false // always reset completed status for new logs
        }))
      }))
    };
    setActiveWorkout(newWorkout);
    setWorkoutSeconds(0);
  };

  // Set-level state updates inside active workout
  const updateSet = (exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
    if (!activeWorkout) return;

    const updatedExercises = activeWorkout.exercises.map(ex => {
      if (ex.exerciseId === exerciseId) {
        return {
          ...ex,
          sets: ex.sets.map(s => s.id === setId ? { ...s, ...updates } : s)
        };
      }
      return ex;
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises
    });
  };

  const addSetToExercise = (exerciseId: string) => {
    if (!activeWorkout) return;

    const exercise = activeWorkout.exercises.find(ex => ex.exerciseId === exerciseId);
    if (!exercise) return;

    const lastSet = exercise.sets[exercise.sets.length - 1];
    const newSet: WorkoutSet = {
      id: `s_act_${Math.random().toString(36).substr(2, 9)}`,
      type: 'normal',
      weight: lastSet ? lastSet.weight : 20,
      reps: lastSet ? lastSet.reps : 10,
      completed: false
    };

    const updatedExercises = activeWorkout.exercises.map(ex => {
      if (ex.exerciseId === exerciseId) {
        return {
          ...ex,
          sets: [...ex.sets, newSet]
        };
      }
      return ex;
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises
    });
  };

  const deleteSetFromExercise = (exerciseId: string, setId: string) => {
    if (!activeWorkout) return;

    const updatedExercises = activeWorkout.exercises.map(ex => {
      if (ex.exerciseId === exerciseId) {
        return {
          ...ex,
          sets: ex.sets.filter(s => s.id !== setId)
        };
      }
      return ex;
    }).filter(ex => ex.sets.length > 0); // remove exercise if all sets deleted

    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises
    });
  };

  // Adding an exercise to active workout or routine template builder
  const handleSelectExercise = (exerciseId: string) => {
    if (addingToTarget === 'active') {
      if (!activeWorkout) return;
      if (activeWorkout.exercises.some(ex => ex.exerciseId === exerciseId)) {
        setIsAddExerciseOpen(false);
        return;
      }

      const defaultSet: WorkoutSet = {
        id: `s_act_${Math.random().toString(36).substr(2, 9)}`,
        type: 'normal',
        weight: 20,
        reps: 10,
        completed: false
      };

      const newExercise: WorkoutExercise = {
        exerciseId,
        sets: [defaultSet]
      };

      setActiveWorkout({
        ...activeWorkout,
        exercises: [...activeWorkout.exercises, newExercise]
      });
    } else {
      if (builderExercises.some(ex => ex.exerciseId === exerciseId)) {
        setIsAddExerciseOpen(false);
        return;
      }

      const newExercise: WorkoutExercise = {
        exerciseId,
        sets: [{ id: `s_act_${Math.random().toString(36).substr(2, 9)}`, type: 'normal', weight: 20, reps: 10, completed: false }]
      };

      setBuilderExercises([...builderExercises, newExercise]);
    }
    setIsAddExerciseOpen(false);
  };

  // Deleting an entire exercise from active workout
  const handleDeleteExercise = (exerciseId: string) => {
    if (!activeWorkout) return;

    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter(ex => ex.exerciseId !== exerciseId)
    });
  };

  // Finish and Save active workout
  const handleFinishWorkout = () => {
    if (!activeWorkout) return;

    // Filter out any sets that are NOT completed to keep logs super tidy
    const cleanedExercises = activeWorkout.exercises.map(ex => ({
      ...ex,
      sets: ex.sets.filter(s => s.completed)
    })).filter(ex => ex.sets.length > 0);

    if (cleanedExercises.length === 0) {
      alert("Please log at least one completed set before finishing!");
      return;
    }

    const finalWorkout: Workout = {
      ...activeWorkout,
      exercises: cleanedExercises,
      duration: workoutSeconds,
      date: new Date().toISOString()
    };

    onSaveWorkout(finalWorkout);
    setJustCompletedWorkout(finalWorkout);
    setIsCelebrationOpen(true);
    setActiveWorkout(null);
  };

  // Save template in builder
  const handleCreateTemplate = () => {
    if (!builderName.trim()) {
      alert("Please enter a routine name!");
      return;
    }
    if (builderExercises.length === 0) {
      alert("Please add at least one exercise to your routine!");
      return;
    }

    const newTemplate: RoutineTemplate = {
      id: `t_cust_${Date.now()}`,
      name: builderName,
      notes: builderNotes,
      exercises: builderExercises
    };

    onSaveTemplate(newTemplate);
    setIsBuilderOpen(false);
    setBuilderName('');
    setBuilderNotes('');
    setBuilderExercises([]);
  };

  // Calculations for Completed Workout Celebration Screen
  const calculateWorkoutStats = (workout: Workout | null) => {
    if (!workout) return { volume: 0, setsCount: 0 };
    let volume = 0;
    let setsCount = 0;
    workout.exercises.forEach(ex => {
      ex.sets.forEach(s => {
        volume += s.weight * s.reps;
        setsCount++;
      });
    });
    return { volume, setsCount };
  };

  const { volume: celVol, setsCount: celSets } = calculateWorkoutStats(justCompletedWorkout);

  // Exercise library filtered list
  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 overflow-y-auto space-y-6 pb-24">
      {/* Dynamic Sub-header Navigation */}
      <div className="flex border-b border-white/5 bg-[#0f0f12] p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab('templates')}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
            activeTab === 'templates' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Routine Templates
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
            activeTab === 'history' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Hevy Workout History
        </button>
      </div>

      {/* ACTIVE WORKOUT PANEL (STICKY ON TOP IF RUNNING) */}
      {activeWorkout && (
        <div className="bg-[#0f0f12] border border-blue-500/40 p-5 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <input
                type="text"
                value={activeWorkout.name}
                onChange={(e) => setActiveWorkout({ ...activeWorkout, name: e.target.value })}
                className="text-lg font-display font-bold text-slate-100 bg-transparent border-b border-transparent hover:border-white/10 focus:border-blue-500 focus:outline-none w-48"
              />
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                <Clock className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
                <span className="font-mono font-semibold">{formatTime(workoutSeconds)}</span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => { if(confirm("Are you sure you want to discard this workout?")) setActiveWorkout(null); }}
                className="bg-white/5 hover:bg-white/10 text-slate-300 p-2 rounded-xl text-xs font-semibold border border-white/5 transition-colors"
                title="Discard workout"
              >
                Discard
              </button>
              <button
                onClick={handleFinishWorkout}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-blue-500/10 transition-colors border border-white/5"
              >
                Finish
              </button>
            </div>
          </div>

          {/* Active Workout Notes */}
          <textarea
            placeholder="Write workout notes or goals here..."
            value={activeWorkout.notes || ''}
            onChange={(e) => setActiveWorkout({ ...activeWorkout, notes: e.target.value })}
            className="w-full bg-[#050507] text-xs text-slate-300 placeholder-slate-600 p-3 rounded-xl border border-white/5 focus:outline-none focus:ring-1 focus:ring-blue-500/30"
            rows={2}
          />

          {/* Active Exercises List */}
          <div className="space-y-4 pt-2">
            {activeWorkout.exercises.map((we, index) => (
              <div key={we.exerciseId} className="bg-[#050507] rounded-2xl border border-white/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 h-5 w-5 rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-200">{getExerciseName(we.exerciseId)}</h3>
                  </div>
                  
                  <button
                    onClick={() => handleDeleteExercise(we.exerciseId)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors border border-transparent"
                    title="Delete exercise"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Sets table */}
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="text-slate-500 font-mono text-[10px] uppercase border-b border-slate-800 pb-1">
                      <th className="py-1">Set</th>
                      <th>Lbs/Kg</th>
                      <th>Reps</th>
                      <th className="text-right">Logged</th>
                    </tr>
                  </thead>
                  <tbody>
                    {we.sets.map((set, setIdx) => (
                      <tr 
                        key={set.id} 
                        className={`transition-all ${
                          set.completed ? 'bg-emerald-500/5 text-emerald-300' : 'text-slate-300'
                        }`}
                      >
                        <td className="py-2.5 font-mono font-bold text-slate-400">
                          {setIdx + 1}
                        </td>
                        <td className="py-1">
                          <input
                            type="number"
                            value={set.weight}
                            onChange={(e) => updateSet(we.exerciseId, set.id, { weight: parseFloat(e.target.value) || 0 })}
                            disabled={set.completed}
                            className="w-16 bg-[#0f0f12] border border-white/5 rounded px-2 py-1 text-center font-mono font-bold focus:outline-none focus:border-blue-500 disabled:opacity-50"
                          />
                        </td>
                        <td className="py-1">
                          <input
                            type="number"
                            value={set.reps}
                            onChange={(e) => updateSet(we.exerciseId, set.id, { reps: parseInt(e.target.value, 10) || 0 })}
                            disabled={set.completed}
                            className="w-12 bg-[#0f0f12] border border-white/5 rounded px-2 py-1 text-center font-mono font-bold focus:outline-none focus:border-blue-500 disabled:opacity-50"
                          />
                        </td>
                        <td className="py-1 text-right">
                          <button
                            onClick={() => updateSet(we.exerciseId, set.id, { completed: !set.completed })}
                            className={`p-1 rounded-lg transition-all ${
                              set.completed 
                                ? 'text-emerald-400 hover:text-emerald-500 bg-emerald-500/10' 
                                : 'text-slate-600 hover:text-blue-400 bg-[#0f0f12] hover:bg-white/5'
                            }`}
                          >
                            {set.completed ? <CheckSquare className="h-4.5 w-4.5" /> : <Square className="h-4.5 w-4.5" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Set management actions */}
                <div className="flex gap-2 justify-end pt-1">
                  <button
                    onClick={() => deleteSetFromExercise(we.exerciseId, we.sets[we.sets.length - 1]?.id)}
                    disabled={we.sets.length <= 1}
                    className="text-[11px] font-mono text-slate-500 hover:text-rose-400 py-1 px-2.5 rounded-lg border border-transparent hover:border-rose-400/20 disabled:opacity-30 transition-all"
                  >
                    - Remove Set
                  </button>
                  <button
                    onClick={() => addSetToExercise(we.exerciseId)}
                    className="text-[11px] font-mono text-blue-400 hover:text-blue-300 py-1 px-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-all"
                  >
                    + Add Set
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              setAddingToTarget('active');
              setIsAddExerciseOpen(true);
            }}
            className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-bold rounded-2xl flex items-center justify-center gap-2 border border-white/5 transition-all active:scale-95"
          >
            <Plus className="h-4 w-4 text-blue-500" />
            Add Exercise
          </button>
        </div>
      )}

      {/* TAB CONTENT: ROUTINE TEMPLATES */}
      {activeTab === 'templates' && !activeWorkout && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Workout Routines</h2>
            <button
              onClick={() => handleStartEmptyWorkout()}
              className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-blue-500/20 transition-all flex items-center gap-1.5"
            >
              <Play className="h-3 w-3 fill-blue-400 animate-pulse" /> Start Empty Session
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {templates.map(tpl => (
              <div key={tpl.id} className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between">
                    <h3 className="text-base font-display font-bold text-slate-100 flex items-center gap-2">
                      <Dumbbell className="h-4 w-4 text-blue-500" />
                      {tpl.name}
                    </h3>
                    <button
                      onClick={() => onDeleteTemplate(tpl.id)}
                      className="text-slate-600 hover:text-rose-400 p-1 rounded-lg transition-colors border border-transparent"
                      title="Delete Template"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {tpl.notes && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{tpl.notes}</p>}
                  
                  {/* Exercises Peek */}
                  <div className="mt-3 space-y-1">
                    {tpl.exercises.map(ex => (
                      <p key={ex.exerciseId} className="text-[11px] text-slate-500 flex items-center gap-1.5 uppercase font-mono">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-700"></span>
                        <span className="font-semibold text-blue-400">{ex.sets.length}x</span> {getExerciseName(ex.exerciseId)}
                      </p>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleStartRoutine(tpl)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-1.5 border border-white/5"
                >
                  <Play className="h-3.5 w-3.5 fill-white" /> Start Routine
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => setIsBuilderOpen(true)}
            className="w-full py-4 border border-dashed border-white/10 hover:border-blue-500/50 bg-[#0f0f12]/30 rounded-3xl text-xs font-bold text-slate-400 hover:text-blue-400 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Custom Routine Template
          </button>
        </div>
      )}

      {/* TAB CONTENT: WORKOUT HISTORY LOGS */}
      {activeTab === 'history' && !activeWorkout && (
        <div className="space-y-4">
          <h2 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Completed Sessions</h2>

          {workoutHistory.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/40 rounded-3xl border border-slate-800/80">
              <Dumbbell className="h-8 w-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs text-slate-400">No workout records logged yet. Go lift heavy!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {workoutHistory.map(log => {
                const isExpanded = expandedWorkouts[log.id] || false;
                const { volume, setsCount } = calculateWorkoutStats(log);
                return (
                  <div key={log.id} className="bg-[#0f0f12] rounded-3xl border border-white/5 overflow-hidden transition-all">
                    {/* Header summary row */}
                    <div 
                      onClick={() => setExpandedWorkouts({ ...expandedWorkouts, [log.id]: !isExpanded })}
                      className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                    >
                      <div className="flex-1">
                        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                          <Check className="h-4 w-4 text-emerald-400" />
                          {log.name}
                        </h3>
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1.5 font-mono uppercase">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-slate-500" />
                            {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span>•</span>
                          <span>{formatTime(log.duration)}</span>
                          <span>•</span>
                          <span>{volume.toLocaleString()} kg</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); onDeleteWorkout(log.id); }}
                          className="text-slate-700 hover:text-rose-400 p-2 rounded-lg hover:bg-white/5 transition-colors border border-transparent"
                          title="Delete record"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                      </div>
                    </div>

                    {/* Detailed exercises expansion */}
                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-white/5 pt-3 bg-black/10 space-y-4">
                        {log.notes && (
                          <div className="p-2.5 bg-[#050507] rounded-xl border border-white/5 text-xs text-slate-400 italic">
                            "{log.notes}"
                          </div>
                        )}

                        <div className="space-y-3">
                          {log.exercises.map(ex => (
                            <div key={ex.exerciseId} className="space-y-1.5">
                              <h4 className="text-xs font-bold text-slate-200">{getExerciseName(ex.exerciseId)}</h4>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {ex.sets.map((set, sIdx) => (
                                  <div key={set.id} className="bg-[#050507] px-2.5 py-1.5 rounded-xl border border-white/5 text-[11px] font-mono flex items-center justify-between">
                                    <span className="text-slate-500 font-bold">{sIdx + 1}</span>
                                    <span className="text-slate-300 font-bold">{set.weight} kg</span>
                                    <span className="text-slate-400">x</span>
                                    <span className="text-blue-400 font-bold">{set.reps} r</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* EXERCISE SELECTOR MODAL */}
      {isAddExerciseOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f0f12] w-full max-w-md rounded-3xl border border-white/10 p-5 max-h-[80vh] flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-display font-bold text-slate-100">Add Exercise</h3>
              <button 
                onClick={() => setIsAddExerciseOpen(false)}
                className="text-slate-400 hover:text-slate-100 bg-white/5 p-1.5 rounded-full transition-colors border border-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Filters */}
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="Search exercise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#050507] text-xs text-slate-100 placeholder-slate-600 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
              />

              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                {['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xl text-[10px] font-semibold uppercase tracking-wider transition-all border ${
                      selectedCategory === cat 
                        ? 'bg-blue-600 text-white border-blue-500/30' 
                        : 'bg-[#050507] text-slate-400 border-white/10 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercises List scroll */}
            <div className="flex-1 overflow-y-auto space-y-2 mt-4 pr-1">
              {filteredExercises.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">No exercises found.</p>
              ) : (
                filteredExercises.map(ex => (
                  <div 
                    key={ex.id}
                    onClick={() => handleSelectExercise(ex.id)}
                    className="p-3 bg-[#050507] hover:bg-blue-500/5 rounded-2xl border border-white/5 hover:border-blue-500/20 cursor-pointer flex justify-between items-center transition-all group"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 group-hover:text-blue-400 transition-colors">{ex.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 uppercase font-mono">{ex.category} • {ex.equipment}</p>
                    </div>
                    <Plus className="h-4 w-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ROUTINE TEMPLATE BUILDER */}
      {isBuilderOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f0f12] w-full max-w-md rounded-3xl border border-white/10 p-5 max-h-[85vh] flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-display font-bold text-slate-100 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-blue-500" />
                Build Custom Routine
              </h3>
              <button 
                onClick={() => setIsBuilderOpen(false)}
                className="text-slate-400 hover:text-slate-100 bg-white/5 p-1.5 rounded-full transition-colors border border-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase">Routine Name</label>
                <input
                  type="text"
                  placeholder="e.g., Pull Day High Volume"
                  value={builderName}
                  onChange={(e) => setBuilderName(e.target.value)}
                  className="w-full bg-[#050507] text-xs text-slate-100 placeholder-slate-600 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase">Description / Notes</label>
                <input
                  type="text"
                  placeholder="e.g., Warmup with light pullups"
                  value={builderNotes}
                  onChange={(e) => setBuilderNotes(e.target.value)}
                  className="w-full bg-[#050507] text-xs text-slate-100 placeholder-slate-600 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                />
              </div>

              {/* Routine Exercises */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-500 uppercase">Exercises ({builderExercises.length})</label>
                
                {builderExercises.length === 0 ? (
                  <div className="p-6 bg-[#050507] rounded-2xl border border-dashed border-white/10 text-center text-xs text-slate-500">
                    Add exercises to include in this routine template.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {builderExercises.map((be, idx) => (
                      <div key={be.exerciseId} className="bg-[#050507] p-3 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-200">{getExerciseName(be.exerciseId)}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 uppercase font-mono">{getExerciseCategory(be.exerciseId)} • {be.sets.length} sets</p>
                        </div>
                        <button
                          onClick={() => setBuilderExercises(builderExercises.filter(item => item.exerciseId !== be.exerciseId))}
                          className="text-slate-600 hover:text-rose-400 p-1.5 rounded-lg transition-colors border border-transparent"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Exercise Selector Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setAddingToTarget('builder');
                    setIsAddExerciseOpen(true);
                  }}
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 rounded-xl flex items-center justify-center gap-1.5 border border-white/5 transition-all"
                >
                  <Plus className="h-3.5 w-3.5 text-blue-500" /> Add Exercise
                </button>
              </div>
            </div>

            {/* Actions */}
            <button
              onClick={handleCreateTemplate}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-500/10 mt-4 transition-all border border-white/5"
            >
              Save Custom Routine
            </button>
          </div>
        </div>
      )}

      {/* WORKOUT COMPLETED CELEBRATION MODAL */}
      {isCelebrationOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0f0f12] w-full max-w-sm rounded-3xl border border-blue-500/30 p-6 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
            {/* Ambient burst background */}
            <div className="absolute h-40 w-40 rounded-full bg-blue-500/10 -top-12 -left-12 filter blur-2xl"></div>
            <div className="absolute h-40 w-40 rounded-full bg-emerald-500/10 -bottom-12 -right-12 filter blur-2xl"></div>

            <div className="h-14 w-14 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Trophy className="h-7 w-7 animate-bounce text-blue-400" />
            </div>

            <div>
              <h3 className="text-xl font-display font-bold tracking-tight text-slate-100">Workout Completed!</h3>
              <p className="text-xs text-slate-400 mt-1">Excellent progressive overload effort logged.</p>
            </div>

            {justCompletedWorkout && (
              <div className="w-full grid grid-cols-3 gap-2.5 bg-[#050507] p-4 rounded-2xl border border-white/5 text-center">
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase">Duration</p>
                  <p className="text-xs font-bold text-slate-200 mt-0.5">{formatTime(justCompletedWorkout.duration)}</p>
                </div>
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase">Sets Done</p>
                  <p className="text-xs font-bold text-slate-200 mt-0.5">{celSets}</p>
                </div>
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase">Tonnage</p>
                  <p className="text-xs font-bold text-blue-400 mt-0.5">{(celVol/1000).toFixed(1)}t</p>
                </div>
              </div>
            )}

            <button
              onClick={() => setIsCelebrationOpen(false)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all border border-white/5"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
