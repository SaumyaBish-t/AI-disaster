import { useState } from 'react';
import * as api from '../api/client';

export const useAlgorithmRunner = (grid, animationHook) => {
  const [isLoading, setIsLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ cost: 0, explored: 0, time: 0 });

  const addLog = (msg) => {
    setLogs(prev => [...prev, `[T+${new Date().toISOString().substring(11,19)}] ${msg}`]);
  };

  const runSearchAlgo = async (algoType, start, goal, manualStepMode) => {
    if (!grid || !start) return;
    setIsLoading(true);
    animationHook.clearAnimation();
    const startTime = performance.now();
    try {
      let res;
      if (algoType === 'A*') {
        res = await api.runAstar(grid, start, goal);
        animationHook.runAnimation(res.steps, res.path, manualStepMode);
        setStats({ cost: res.cost, explored: res.nodes_explored, time: performance.now() - startTime });
        addLog(`A* finished in ${(performance.now() - startTime).toFixed(2)}ms. Cost: ${res.cost}`);
      } else if (algoType === 'Greedy BFS') {
        res = await api.runGreedyBfs(grid, start, goal);
        animationHook.runAnimation(res.steps, res.path, manualStepMode);
        setStats({ cost: res.cost, explored: res.nodes_explored, time: performance.now() - startTime });
        addLog(`Greedy BFS finished. Explored ${res.nodes_explored} nodes.`);
      } else if (algoType === 'BFS') {
        res = await api.runBfs(grid, start, null);
        animationHook.runAnimation(res.traversal_order || [], res.path || [], manualStepMode);
        const cost = res.cost || 0;
        setStats({ cost, explored: res.nodes_explored || 0, time: performance.now() - startTime });
        if (res.path && res.path.length > 0) {
           addLog(`BFS (Auto-Find) successful. Found safe zone at cost: ${cost.toFixed(1)}`);
        } else {
           addLog(`BFS finished exploration. No reachable safe zone found.`);
        }
      } else if (algoType === 'DFS') {
        res = await api.runDfs(grid, start, null);
        animationHook.runAnimation(res.traversal_order || [], res.path || [], manualStepMode);
        const cost = res.cost || 0;
        setStats({ cost, explored: res.nodes_explored || 0, time: performance.now() - startTime });
        if (res.path && res.path.length > 0) {
           addLog(`DFS (Auto-Find) successful. Found safe zone at cost: ${cost.toFixed(1)}`);
        } else {
           addLog(`DFS finished exploration. No reachable safe zone found.`);
        }
      }
    } catch (e) {
      console.error(e);
      addLog(`Error running algorithm.`);
    } finally {
      setIsLoading(false);
    }
  };



  const deployAll = async (algorithm) => {
      if (!grid) return;
      setIsLoading(true);
      const startTime = performance.now();
      try {
          const rescueTeams = [];
          const targets = [];
          grid.nodes.forEach(n => {
              if (n.has_rescue_team) rescueTeams.push([n.r, n.c]);
              if (n.has_civilian_group) targets.push({ coords: [n.r, n.c], count: n.civilian_count });
          });
          
          if (rescueTeams.length === 0 || targets.length === 0) {
              addLog("Need both teams and civilians on grid.");
              return;
          }
          
          const res = await api.deployRescueTeams(grid, targets, rescueTeams, algorithm.toLowerCase().replace(' ', ''));
          addLog(`Deployment complete. Saving est ${res.total_saved_estimate} civilians.`);
          
          // Draw all paths simultaneously
          let allPaths = [];
          res.assignments.forEach((a, i) => {
              addLog(`Team ${i+1} assigned to [${a.target_civilian_group.join(',')}], ETA ${a.eta}`);
              allPaths = [...allPaths, ...a.path];
          });
          animationHook.setPath(allPaths);
          
      } catch (e) {
          console.error(e);
      } finally {
          setIsLoading(false);
      }
  };

  return { isLoading, logs, stats, runSearchAlgo, deployAll, setStats };
};
