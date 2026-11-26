import React, { useState, useEffect, useRef } from 'react';
import { Habit, StudySessionLog } from '../types';
import { getTodayISO } from '../utils/dates';
import { X, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Check, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  habits: Habit[];
  activeHabitId?: string;
  onLogStudySession: (log: Omit<StudySessionLog, 'id' | 'timestamp'>) => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  habits,
  activeHabitId,
  onLogStudySession,
}) => {
  const [selectedHabitId, setSelectedHabitId] = useState<string>(activeHabitId || (habits[0]?.id ?? ''));
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(45 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionNotes, setSessionNotes] = useState<string>('');
  const [soundMode, setSoundMode] = useState<'off' | 'binaural' | 'whitenoise'>('off');

  // Web Audio Context for pure ambient sound synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodeRef = useRef<any>(null);

  useEffect(() => {
    if (activeHabitId) {
      setSelectedHabitId(activeHabitId);
    }
  }, [activeHabitId]);

  useEffect(() => {
    setTimeLeftSeconds(durationMinutes * 60);
    setIsRunning(false);
  }, [durationMinutes]);

  // Timer Tick
  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeftSeconds === 0) {
      setIsRunning(false);
      handleFinishSession();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeftSeconds]);

  // Synthesize Ambient Sound (Binaural / White Noise) safely with Web Audio
  useEffect(() => {
    if (soundMode === 'off' || !isRunning) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      if (soundMode === 'binaural') {
        // Binaural 40Hz Gamma focus tone (200Hz + 240Hz)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = 0.03; // Gentle volume

        osc1.frequency.value = 216; // 432 / 2 Hz
        osc2.frequency.value = 226; // 10Hz Alpha wave difference

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        soundNodeRef.current = [osc1, osc2];
      } else if (soundMode === 'whitenoise') {
        // Pink / White noise buffer
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02; // Soft brown/pink noise
          lastOut = data[i];
          data[i] *= 0.15;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const gain = ctx.createGain();
        gain.gain.value = 0.04;
        noise.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
        soundNodeRef.current = noise;
      }
    } catch (e) {
      console.warn('Audio context init skipped', e);
    }

    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [soundMode, isRunning]);

  const handleFinishSession = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.6 }
      });
    } catch (e) {}

    const selectedHabit = habits.find((h) => h.id === selectedHabitId);
    if (selectedHabit) {
      onLogStudySession({
        habitId: selectedHabit.id,
        habitTitle: selectedHabit.title,
        durationMinutes: durationMinutes,
        date: getTodayISO(),
        notes: sessionNotes.trim() || `Focus session on ${selectedHabit.title}`
      });
    }
  };

  const handleManualSave = () => {
    const elapsedMinutes = Math.max(1, Math.round((durationMinutes * 60 - timeLeftSeconds) / 60));
    const selectedHabit = habits.find((h) => h.id === selectedHabitId);
    if (selectedHabit) {
      onLogStudySession({
        habitId: selectedHabit.id,
        habitTitle: selectedHabit.title,
        durationMinutes: elapsedMinutes,
        date: getTodayISO(),
        notes: sessionNotes.trim() || `Focus work on ${selectedHabit.title}`
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const selectedHabit = habits.find((h) => h.id === selectedHabitId) || habits[0];
  const progressPercent = ((durationMinutes * 60 - timeLeftSeconds) / (durationMinutes * 60)) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1f1f1f] border border-[#ececeb] dark:border-stone-800 rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#ececeb] dark:border-stone-800 flex items-center justify-between bg-[#f7f7f5] dark:bg-[#191919]">
          <div className="flex items-center gap-2">
            <span className="text-xl">⏱️</span>
            <div>
              <h3 className="font-bold text-sm text-[#37352f] dark:text-stone-100">
                Focus Pomodoro Timer
              </h3>
              <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400">
                Deep work session with habit integration
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#37352f]/40 hover:text-[#37352f] dark:hover:text-stone-200 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 text-center space-y-5">
          {/* Habit Selector */}
          <div className="text-left space-y-1">
            <label className="block text-[11px] font-mono uppercase text-[#37352f]/60 dark:text-stone-400 font-semibold">
              Select Deep Work / Study Habit:
            </label>
            <select
              value={selectedHabitId}
              onChange={(e) => setSelectedHabitId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden focus:ring-1 focus:ring-blue-500"
            >
              {habits.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.icon} {h.title} ({h.priority} Priority)
                </option>
              ))}
            </select>
          </div>

          {/* Timer Display */}
          <div className="relative inline-flex items-center justify-center">
            <div className="text-5xl sm:text-6xl font-bold font-mono tracking-tight text-[#37352f] dark:text-stone-100 py-2">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-[#f7f7f5] dark:bg-stone-800 rounded-full overflow-hidden border border-[#ececeb] dark:border-stone-700">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Interval Presets */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {[25, 45, 60, 120].map((mins) => (
              <button
                key={mins}
                onClick={() => setDurationMinutes(mins)}
                disabled={isRunning}
                className={`px-3 py-1 text-xs rounded font-mono transition-colors ${
                  durationMinutes === mins
                    ? 'bg-blue-600 text-white font-bold'
                    : 'bg-[#f7f7f5] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-400 hover:bg-[#efefed] border border-[#ececeb] dark:border-stone-700'
                }`}
              >
                {mins === 120 ? '2h Deep Work ✈️' : `${mins} min`}
              </button>
            ))}
          </div>

          {/* Controls: Play / Pause / Reset */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-2 px-6 py-2 rounded text-xs font-bold text-white transition-transform active:scale-95 shadow-2xs ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Deep Work</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setIsRunning(false);
                setTimeLeftSeconds(durationMinutes * 60);
              }}
              className="p-2 bg-[#f7f7f5] dark:bg-stone-800 hover:bg-[#efefed] dark:hover:bg-stone-700 text-[#37352f]/70 dark:text-stone-300 rounded border border-[#ececeb] dark:border-stone-700"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Ambient Sound Mode */}
          <div className="flex items-center justify-between p-2 bg-[#f7f7f5] dark:bg-stone-900/60 rounded border border-[#ececeb] dark:border-stone-800 text-xs">
            <span className="text-[#37352f]/70 dark:text-stone-400 flex items-center gap-1.5 font-medium">
              <Volume2 className="w-3.5 h-3.5 text-blue-600" />
              Focus Sound:
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSoundMode('off')}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  soundMode === 'off' ? 'bg-[#ececeb] dark:bg-stone-700 font-bold text-[#37352f]' : 'text-[#37352f]/60'
                }`}
              >
                Mute
              </button>
              <button
                onClick={() => setSoundMode('binaural')}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  soundMode === 'binaural' ? 'bg-blue-600 text-white font-bold' : 'text-[#37352f]/60'
                }`}
              >
                Alpha Waves
              </button>
              <button
                onClick={() => setSoundMode('whitenoise')}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  soundMode === 'whitenoise' ? 'bg-blue-600 text-white font-bold' : 'text-[#37352f]/60'
                }`}
              >
                Pink Noise
              </button>
            </div>
          </div>

          {/* Session Notes input */}
          <div className="text-left space-y-1">
            <label className="block text-[11px] text-[#37352f]/60 dark:text-stone-400">
              Session Takeaways (Auto-saved to habit history):
            </label>
            <input
              type="text"
              placeholder="e.g. Implemented multi-head attention forward pass in PyTorch"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#f7f7f5] dark:bg-[#191919] border-t border-[#ececeb] dark:border-stone-800 flex items-center justify-between text-xs">
          <button
            onClick={onClose}
            className="px-3 py-1 text-[#37352f]/60 hover:text-[#37352f] dark:hover:text-stone-200"
          >
            Close
          </button>
          <button
            onClick={handleManualSave}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded font-medium hover:bg-emerald-700 shadow-2xs"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Log Elapsed Time</span>
          </button>
        </div>
      </div>
    </div>
  );
};
