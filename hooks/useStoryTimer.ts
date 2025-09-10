import { useState, useEffect, useRef } from 'react';

export function useStoryTimer(duration: number, onComplete: () => void) {
  const [isPaused, setIsPaused] = useState(false);
  const timer = useRef<NodeJS.Timeout>();
  const startTime = useRef<number>();
  const remainingTime = useRef<number>(duration);

  const start = () => {
    setIsPaused(false);
    startTime.current = Date.now();
    timer.current = setTimeout(onComplete, remainingTime.current);
  };

  const pause = () => {
    if (timer.current && startTime.current) {
      clearTimeout(timer.current);
      remainingTime.current -= Date.now() - startTime.current;
      setIsPaused(true);
    }
  };

  const resume = () => {
    if (isPaused) {
      start();
    }
  };

  const reset = () => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    remainingTime.current = duration;
    setIsPaused(false);
  };

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  return {
    isPaused,
    start,
    pause,
    resume,
    reset,
  };
}