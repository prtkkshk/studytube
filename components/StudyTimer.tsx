'use client';

import { useState, useEffect, useRef } from 'react';

interface StudyTimerProps {
  onSessionEnd?: (duration: number, pausedSeconds: number, pauseCount: number) => void;
}

export function StudyTimer({ onSessionEnd }: StudyTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);
  const [sessionStart, setSessionStart] = useState<Date | null>(null);
  const [pauseStart, setPauseStart] = useState<Date | null>(null);
  const [totalPausedTime, setTotalPausedTime] = useState(0);
  const [pauseCount, setPauseCount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused]);

  const startTimer = () => {
    // Reset timer when starting a new session
    setTime(0);
    setIsRunning(true);
    setIsPaused(false);
    setSessionStart(new Date());
    setPauseStart(null);
    setTotalPausedTime(0);
    setPauseCount(0);
  };

  const pauseTimer = () => {
    setIsPaused(true);
    setPauseStart(new Date());
    setPauseCount(prev => prev + 1);
  };

  const resumeTimer = () => {
    if (pauseStart) {
      const pauseDuration = Math.floor((Date.now() - pauseStart.getTime()) / 1000);
      setTotalPausedTime(prev => prev + pauseDuration);
    }
    setIsPaused(false);
    setPauseStart(null);
  };

  const stopTimer = () => {
    setIsRunning(false);
    setIsPaused(false);
    if (sessionStart && onSessionEnd) {
      const actualDuration = Math.floor((Date.now() - sessionStart.getTime()) / 1000) - totalPausedTime;
      onSessionEnd(actualDuration, totalPausedTime, pauseCount);
    }
  };



  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  };

  return (
    <div className="bg-white dark:bg-[#1a1a1a] rounded-xl p-4 shadow-sm border border-gray-200 dark:border-[#1a1a1a]">
      <div className="text-center">
        <div className="text-3xl font-mono font-bold text-gray-900 dark:text-white mb-4">
          {formatTime(time)}
        </div>
        
        <div className="flex items-center justify-center space-x-3">
          {!isRunning ? (
            <button
              onClick={startTimer}
              className="btn-primary"
            >
              Start Session
            </button>
          ) : (
            <>
              {!isPaused ? (
                <button
                  onClick={pauseTimer}
                  className="btn-secondary"
                >
                  Pause
                </button>
              ) : (
                <button
                  onClick={resumeTimer}
                  className="btn-primary"
                >
                  Resume
                </button>
              )}
              
              <button
                onClick={stopTimer}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Stop
              </button>
            </>
          )}
          

        </div>

        {sessionStart && (
          <div className="mt-3 text-sm text-gray-600 dark:text-[#cccccc]">
            Session started: {sessionStart.toLocaleTimeString()}
          </div>
        )}
        
        {isPaused && (
          <div className="mt-2 text-sm text-orange-600 dark:text-orange-400 font-medium">
            ⏸️ Session Paused
          </div>
        )}
        
        {totalPausedTime > 0 && (
          <div className="mt-1 text-xs text-gray-500 dark:text-[#888888]">
            Total paused time: {formatTime(totalPausedTime)} ({pauseCount} pause{pauseCount !== 1 ? 's' : ''})
          </div>
        )}
      </div>
    </div>
  );
} 