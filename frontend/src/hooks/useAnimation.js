import { useState, useCallback, useRef } from 'react';

export const useAnimation = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [exploredNodes, setExploredNodes] = useState([]);
  const [path, setPath] = useState([]);
  const [speed, setSpeed] = useState('medium'); // slow, medium, fast
  
  const timerRef = useRef(null);

  const clearAnimation = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setExploredNodes([]);
    setPath([]);
  }, []);

  const runAnimation = useCallback((stepsArray, pathArray = [], manualStepMode = false) => {
    clearAnimation();
    
    if (manualStepMode) {
      // Manual mode logic - handled by external step functions if needed, but for now we just show everything if manual
      setExploredNodes(Math.max(stepsArray.length - 1, 0));
      return;
    }

    setIsPlaying(true);
    let currentStep = 0;
    
    const getDelay = () => {
      switch(speed) {
        case 'slow': return 100;
        case 'fast': return 10;
        default: return 50;
      }
    };

    if (stepsArray.length === 0) {
       setPath(pathArray);
       setIsPlaying(false);
       return;
    }

    timerRef.current = setInterval(() => {
      if (currentStep < stepsArray.length) {
        // Collect batch of changes to avoid react overhead if fast
        let stepCount = speed === 'fast' ? 5 : 1;
        const newNodes = stepsArray.slice(currentStep, currentStep + stepCount);
        setExploredNodes(prev => [...prev, ...newNodes]);
        currentStep += stepCount;
      } else {
        clearInterval(timerRef.current);
        setPath(pathArray);
        setIsPlaying(false);
      }
    }, getDelay());

  }, [clearAnimation, speed]);

  return { isPlaying, exploredNodes, path, speed, setSpeed, runAnimation, clearAnimation, setExploredNodes, setPath };
};
