import React, { useState } from 'react';
import { 
  Activity, Moon, Clock, Heart, Footprints, Flame, RefreshCw, 
  Upload, CheckCircle, Info, Calendar, Dumbbell, ShieldAlert, FileText 
} from 'lucide-react';
import { GarminData, GarminActivity } from '../types';

interface GarminSyncProps {
  garminHistory: GarminData[];
  onSyncTelemetry: (telemetry: GarminData) => void;
  onImportActivity: (activity: GarminActivity) => void;
}

export default function GarminSync({
  garminHistory,
  onSyncTelemetry,
  onImportActivity
}: GarminSyncProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Sliders state for simulated Garmin customizer
  const todayStr = new Date().toISOString().split('T')[0];
  const currentTodayData = garminHistory.find(g => g.date === todayStr) || {
    date: todayStr,
    sleepHours: 8.0,
    sleepQuality: 80,
    hrv: 65,
    recoveryHours: 8,
    steps: 6500,
    activeCalories: 250,
    restingHeartRate: 58,
    activities: []
  };

  const [sleepHours, setSleepHours] = useState(currentTodayData.sleepHours);
  const [sleepQuality, setSleepQuality] = useState(currentTodayData.sleepQuality);
  const [hrv, setHrv] = useState(currentTodayData.hrv);
  const [recoveryHours, setRecoveryHours] = useState(currentTodayData.recoveryHours);
  const [steps, setSteps] = useState(currentTodayData.steps);
  const [activeCalories, setActiveCalories] = useState(currentTodayData.activeCalories);
  const [restingHeartRate, setRestingHeartRate] = useState(currentTodayData.restingHeartRate);

  // Garmin connect simulation trigger
  const handleConnectSync = () => {
    setIsSyncing(true);
    setSyncSuccess(false);
    setTimeout(() => {
      const syncedTelemetry: GarminData = {
        date: todayStr,
        sleepHours: parseFloat(sleepHours.toFixed(1)),
        sleepQuality: Math.round(sleepQuality),
        hrv: Math.round(hrv),
        recoveryHours: Math.round(recoveryHours),
        steps: Math.round(steps),
        activeCalories: Math.round(activeCalories),
        restingHeartRate: Math.round(restingHeartRate),
        activities: currentTodayData.activities || []
      };
      onSyncTelemetry(syncedTelemetry);
      setIsSyncing(false);
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    }, 1500);
  };

  // Parsing Garmin GPX or TCX file
  const parseGarminFile = (fileText: string, fileName: string) => {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(fileText, "text/xml");
      
      // Check for parsing errors
      if (xmlDoc.getElementsByTagName("parsererror").length > 0) {
        throw new Error("Invalid XML layout.");
      }

      let type: 'Run' | 'Walk' | 'Cycle' | 'Swim' | 'Other' = 'Other';
      let duration = 0; // in seconds
      let distance = 0; // in meters
      let calories = 0;
      let avgHeartRate = undefined;
      let date = new Date().toISOString();

      // 1. Check for TCX format (Training Center XML)
      const tcxActivities = xmlDoc.getElementsByTagName("Activity");
      if (tcxActivities.length > 0) {
        const actNode = tcxActivities[0];
        const sport = actNode.getAttribute("Sport");
        if (sport === "Biking") type = "Cycle";
        else if (sport === "Running") type = "Run";
        else if (sport === "Swimming") type = "Swim";

        // Date
        const idNode = xmlDoc.getElementsByTagName("Id")[0];
        if (idNode) date = idNode.textContent || date;

        // Lap summary
        const laps = xmlDoc.getElementsByTagName("Lap");
        if (laps.length > 0) {
          for (let i = 0; i < laps.length; i++) {
            const lap = laps[i];
            const totalTime = lap.getElementsByTagName("TotalTimeSeconds")[0];
            const dist = lap.getElementsByTagName("DistanceMeters")[0];
            const cal = lap.getElementsByTagName("Calories")[0];
            const hr = lap.getElementsByTagName("AverageHeartRateBpm")[0];

            if (totalTime) duration += parseFloat(totalTime.textContent || "0");
            if (dist) distance += parseFloat(dist.textContent || "0");
            if (cal) calories += parseFloat(cal.textContent || "0");
            if (hr) {
              const val = hr.getElementsByTagName("Value")[0];
              if (val) avgHeartRate = Math.round(parseFloat(val.textContent || "0"));
            }
          }
        }
      } 
      // 2. Check for GPX format (GPS Exchange Format)
      else {
        const trk = xmlDoc.getElementsByTagName("trk");
        if (trk.length > 0) {
          const typeNode = xmlDoc.getElementsByTagName("type")[0];
          if (typeNode) {
            const val = typeNode.textContent?.toLowerCase() || '';
            if (val.includes("run")) type = "Run";
            else if (val.includes("bike") || val.includes("cycling")) type = "Cycle";
            else if (val.includes("swim")) type = "Swim";
          }

          // Count track points to estimate duration/distance
          const trkpts = xmlDoc.getElementsByTagName("trkpt");
          if (trkpts.length > 0) {
            // Get date from first point
            const firstTime = trkpts[0].getElementsByTagName("time")[0];
            if (firstTime) date = firstTime.textContent || date;

            // Simple estimation: 1 pt every 2 seconds
            duration = trkpts.length * 2;
            
            // Default caloric estimate based on type and points
            calories = Math.round(type === "Run" ? duration * 0.15 : duration * 0.1);
          }
        } else {
          throw new Error("Could not identify TCX/GPX track data inside file.");
        }
      }

      // Rounded results
      const importedActivity: GarminActivity = {
        id: `garmin_imp_${Date.now()}`,
        type,
        date,
        duration: Math.round(duration) || 1800, // min 30m fallback
        distance: distance ? Math.round(distance) : undefined,
        calories: calories || 250,
        avgHeartRate
      };

      onImportActivity(importedActivity);
      setImportStatus(`Successfully parsed ${type} activity from ${fileName}! Logged ${Math.round((duration)/60)} mins & ${calories} kcal.`);
      setTimeout(() => setImportStatus(null), 8000);
    } catch (err) {
      console.error(err);
      setImportStatus("Error parsing Garmin file. Please ensure it is a valid, uncorrupted .GPX or .TCX export file.");
    }
  };

  // Drag and drop mechanics
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          parseGarminFile(event.target.result as string, file.name);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          parseGarminFile(event.target.result as string, file.name);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto space-y-6 pb-24">
      {/* Garmin Connect Portal Status */}
      <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-display font-bold uppercase text-slate-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500 animate-pulse" />
              Garmin Connect Integration
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Synchronize resting heart rate, sleep quality, HRV parameters, and recovery cycles.
            </p>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono uppercase">Linked</span>
        </div>

        {/* Informative notice about Garmin Connect OAuth */}
        <div className="p-3 bg-[#050507] rounded-2xl border border-white/5 flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
          <div className="text-[11px] text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-300">Developer Notice:</span> Garmin Connect's Cloud API mandates a $5,000 corporate partner approval fee. To provide a genuine experience, our hub supports <span className="text-blue-400 font-semibold">direct .TCX/.GPX activity file imports</span> and an interactive <span className="text-sky-400 font-semibold">telemetry customizer</span>.
          </div>
        </div>

        {/* Core Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleConnectSync}
            disabled={isSyncing}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-[#050507] text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-2 border border-white/5"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing Connect Cloud...' : 'Sync Garmin Connect'}
          </button>
        </div>

        {syncSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold animate-fade-in">
            <CheckCircle className="h-4 w-4" />
            Garmin Connect synchronized successfully! Readiness metrics updated.
          </div>
        )}
      </div>

      {/* Garmin Physical Activity File Importer */}
      <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 space-y-4">
        <div>
          <h3 className="text-sm font-display font-bold uppercase text-slate-200 flex items-center gap-1.5">
            <Upload className="h-4 w-4 text-blue-500" />
            Import Garmin Device Activity File (.GPX / .TCX)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Export a workout/run from Garmin Connect and drag it here to parse and merge with Hevy calendars.
          </p>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-3xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            dragActive 
              ? 'border-blue-500 bg-blue-500/5' 
              : 'border-white/10 hover:border-white/20 bg-[#050507]'
          }`}
        >
          <input
            type="file"
            id="garmin-file-upload"
            accept=".gpx,.tcx"
            onChange={handleFileSelect}
            className="hidden"
          />
          <label htmlFor="garmin-file-upload" className="cursor-pointer flex flex-col items-center space-y-3">
            <div className="h-11 w-11 rounded-full bg-[#0f0f12] border border-white/5 flex items-center justify-center text-slate-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">Drag & drop Garmin files here</p>
              <p className="text-[10px] text-slate-500 mt-1">or click to browse from local drive (.gpx or .tcx)</p>
            </div>
          </label>
        </div>

        {importStatus && (
          <div className="p-3 bg-[#050507] border border-white/5 rounded-2xl flex items-start gap-2 text-slate-300 text-xs leading-relaxed animate-fade-in">
            <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
            <span>{importStatus}</span>
          </div>
        )}
      </div>

      {/* Interactive Telemetry Tuning Parameters (Sliders) */}
      <div className="bg-[#0f0f12] p-5 rounded-3xl border border-white/5 space-y-5">
        <div>
          <h3 className="text-sm font-display font-bold uppercase text-slate-200 flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-blue-500" />
            Interactive Garmin Telemetry Tuning
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Simulate biometric adaptations to test dynamic readiness score shifts and customized AI Coach advice blocks.
          </p>
        </div>

        <div className="space-y-4">
          {/* Sleep Hours Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Moon className="h-3 w-3 text-indigo-400" /> Sleep Duration</span>
              <span className="font-mono font-bold text-slate-100">{sleepHours.toFixed(1)} hours</span>
            </div>
            <input
              type="range"
              min="4"
              max="11"
              step="0.1"
              value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Sleep Quality Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Moon className="h-3 w-3 text-indigo-400" /> Sleep Quality Score</span>
              <span className="font-mono font-bold text-slate-100">{sleepQuality}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={sleepQuality}
              onChange={(e) => setSleepQuality(parseInt(e.target.value, 10))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* HRV Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Activity className="h-3 w-3 text-emerald-400" /> Heart Rate Variability (HRV)</span>
              <span className="font-mono font-bold text-slate-100">{hrv} ms</span>
            </div>
            <input
              type="range"
              min="20"
              max="110"
              value={hrv}
              onChange={(e) => setHrv(parseInt(e.target.value, 10))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Recovery Hours Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Clock className="h-3 w-3 text-sky-400" /> Garmin Recovery Advisor</span>
              <span className="font-mono font-bold text-slate-100">{recoveryHours} hours remaining</span>
            </div>
            <input
              type="range"
              min="0"
              max="72"
              value={recoveryHours}
              onChange={(e) => setRecoveryHours(parseInt(e.target.value, 10))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Steps Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Footprints className="h-3 w-3 text-purple-400" /> Steps Count</span>
              <span className="font-mono font-bold text-slate-100">{steps.toLocaleString()} steps</span>
            </div>
            <input
              type="range"
              min="1000"
              max="25000"
              step="500"
              value={steps}
              onChange={(e) => setSteps(parseInt(e.target.value, 10))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Active Calories Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Flame className="h-3 w-3 text-blue-400" /> Active Calories Burn</span>
              <span className="font-mono font-bold text-slate-100">{activeCalories} kcal</span>
            </div>
            <input
              type="range"
              min="0"
              max="1500"
              step="20"
              value={activeCalories}
              onChange={(e) => setActiveCalories(parseInt(e.target.value, 10))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Resting Heart Rate Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 flex items-center gap-1"><Heart className="h-3 w-3 text-rose-500" /> Resting Heart Rate</span>
              <span className="font-mono font-bold text-slate-100">{restingHeartRate} bpm</span>
            </div>
            <input
              type="range"
              min="45"
              max="80"
              value={restingHeartRate}
              onChange={(e) => setRestingHeartRate(parseInt(e.target.value, 10))}
              className="w-full accent-blue-500 h-1 bg-[#050507] rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Apply configuration */}
        <button
          onClick={handleConnectSync}
          className="w-full py-2.5 bg-white/5 hover:bg-white/10 hover:text-white border border-white/10 text-slate-300 text-xs font-bold rounded-2xl transition-all active:scale-95"
        >
          Apply Custom Parameters & Refresh Scores
        </button>
      </div>
    </div>
  );
}
