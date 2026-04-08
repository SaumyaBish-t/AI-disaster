import { useState, useCallback, useEffect } from 'react';
import * as api from '../api/client';

export const useGridState = (initialScenario = 'flood', initialSize = 20) => {
  const [grid, setGrid] = useState(null);
  const [scenario, setScenario] = useState(initialScenario);
  const [size, setSize] = useState(initialSize);
  const [seed, setSeed] = useState(1);
  const [isLoadingGrid, setIsLoadingGrid] = useState(false);
  
  const [startNode, setStartNode] = useState(null);
  const [goalNode, setGoalNode] = useState(null);

  const fetchGrid = useCallback(async () => {
    setIsLoadingGrid(true);
    try {
      const data = await api.generateMap(scenario, size, seed);
      setGrid(data);
      setStartNode(null);
      setGoalNode(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingGrid(false);
    }
  }, [scenario, size, seed]);

  useEffect(() => {
    fetchGrid();
  }, []); // only init once, explicit generation thereafter

  return { 
    grid, 
    isLoadingGrid, 
    fetchGrid, 
    scenario, setScenario, 
    size, setSize, 
    seed, setSeed,
    startNode, setStartNode,
    goalNode, setGoalNode
  };
};
