import React, { useState } from 'react';
import { 
  Search, Plus, Dumbbell, ShieldCheck, Info, X, 
  HelpCircle, PlusCircle, Check 
} from 'lucide-react';
import { Exercise } from '../types';

interface ExerciseLibraryProps {
  exercises: Exercise[];
  onAddCustomExercise: (exercise: Exercise) => void;
}

export default function ExerciseLibrary({
  exercises,
  onAddCustomExercise
}: ExerciseLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('All');

  // Custom exercise builder form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState<Exercise['category']>('Chest');
  const [customEquipment, setCustomEquipment] = useState<Exercise['equipment']>('Barbell');
  const [customInstructions, setCustomInstructions] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Filter lists
  const categories = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];
  const equipments = ['All', 'Barbell', 'Dumbbell', 'Machine', 'Bodyweight', 'Cable', 'None'];

  // Filtered exercises
  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    const matchesEquipment = selectedEquipment === 'All' || ex.equipment === selectedEquipment;
    return matchesSearch && matchesCategory && matchesEquipment;
  });

  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) {
      alert("Please specify an exercise name!");
      return;
    }

    const newExercise: Exercise = {
      id: `ex_cust_${Date.now()}`,
      name: customName,
      category: customCategory,
      equipment: customEquipment,
      custom: true,
      instructions: customInstructions.trim() || undefined
    };

    onAddCustomExercise(newExercise);
    setFormSuccess(true);
    setCustomName('');
    setCustomInstructions('');
    
    setTimeout(() => {
      setFormSuccess(false);
      setIsFormOpen(false);
    }, 1500);
  };

  return (
    <div className="flex-1 overflow-y-auto space-y-6 pb-24">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-display font-bold uppercase text-slate-100 flex items-center gap-1.5">
            <Dumbbell className="h-5 w-5 text-blue-500" />
            Exercise Encyclopedia
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse movement patterns, equipment filters, or add your custom exercises.
          </p>
        </div>
        
        <button
          onClick={() => setIsFormOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-blue-500/10 transition-all active:scale-95 cursor-pointer border border-white/5"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Custom</span>
        </button>
      </div>

      {/* Filter and Search Bar Container */}
      <div className="bg-[#0f0f12] p-4 rounded-3xl border border-white/5 space-y-3">
        {/* Search */}
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search movements (e.g. Bench Press, Squat)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#050507] text-xs text-slate-100 placeholder-slate-600 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
          />
        </div>

        {/* Categories scroll */}
        <div className="space-y-1.5">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Target Muscle Groups</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-xl text-[10px] font-semibold uppercase tracking-wider transition-all border whitespace-nowrap ${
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

        {/* Equipment scroll */}
        <div className="space-y-1.5">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Equipment required</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {equipments.map(eq => (
              <button
                key={eq}
                onClick={() => setSelectedEquipment(eq)}
                className={`px-3 py-1 rounded-xl text-[10px] font-semibold uppercase tracking-wider transition-all border whitespace-nowrap ${
                  selectedEquipment === eq 
                    ? 'bg-blue-600 text-white border-blue-500/30' 
                    : 'bg-[#050507] text-slate-400 border-white/10 hover:text-slate-200'
                }`}
              >
                {eq}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of movements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredExercises.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-[#0f0f12]/40 rounded-3xl border border-white/5">
            <HelpCircle className="h-8 w-8 text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-400">No exercise matching those filters. Try searching for something else or add a custom movement!</p>
          </div>
        ) : (
          filteredExercises.map(ex => (
            <div 
              key={ex.id}
              className="bg-[#0f0f12] p-4 rounded-3xl border border-white/5 flex flex-col justify-between hover:border-blue-500/30 transition-all relative overflow-hidden"
            >
              {ex.custom && (
                <div className="absolute top-2.5 right-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase">
                  Custom
                </div>
              )}
              
              <div>
                <h3 className="text-xs font-bold text-slate-200 leading-tight">{ex.name}</h3>
                <div className="flex gap-2 text-[10px] text-slate-500 font-mono mt-1 uppercase">
                  <span className="text-blue-400 font-semibold">{ex.category}</span>
                  <span>•</span>
                  <span>{ex.equipment}</span>
                </div>

                {ex.instructions && (
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-2 pt-2 border-t border-white/5">
                    {ex.instructions}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ADD CUSTOM MOVEMENT MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f0f12] w-full max-w-sm rounded-3xl border border-white/10 p-5 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-display font-bold text-slate-100 flex items-center gap-1.5">
                <PlusCircle className="h-5 w-5 text-blue-500" />
                Add Custom Exercise
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-100 bg-white/5 p-1.5 rounded-full transition-colors border border-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formSuccess ? (
              <div className="text-center py-8 space-y-3">
                <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto animate-bounce">
                  <Check className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-200">Exercise Created!</p>
                <p className="text-xs text-slate-500">Adding to database catalog...</p>
              </div>
            ) : (
              <form onSubmit={handleAddCustomSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Movement Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Weighted pullups"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full bg-[#050507] text-xs text-slate-100 placeholder-slate-600 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Category</label>
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value as Exercise['category'])}
                      className="w-full bg-[#050507] text-xs text-slate-100 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                    >
                      {categories.slice(1).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Equipment</label>
                    <select
                      value={customEquipment}
                      onChange={(e) => setCustomEquipment(e.target.value as Exercise['equipment'])}
                      className="w-full bg-[#050507] text-xs text-slate-100 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/50 border border-white/10"
                    >
                      {equipments.slice(1).map(eq => (
                        <option key={eq} value={eq}>{eq}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Instructions (Optional)</label>
                  <textarea
                    placeholder="E.g., Hang from bar, pull shoulders back, pull chest to bar..."
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    className="w-full bg-[#050507] text-xs text-slate-300 placeholder-slate-600 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/30 border border-white/10"
                    rows={3}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-500/15 transition-all border border-white/5"
                >
                  Create Exercise
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
