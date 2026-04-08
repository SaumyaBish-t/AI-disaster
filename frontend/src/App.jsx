import React, { useState } from 'react';
import ControlPanel from './components/ControlPanel';
import GridCanvas from './components/GridCanvas';
import Dashboard from './components/Dashboard';

import { useGridState } from './hooks/useGridState';
import { useAnimation } from './hooks/useAnimation';
import { useAlgorithmRunner } from './hooks/useAlgorithmRunner';
import { Database, ShieldAlert, Map as MapIcon, Info, Target } from 'lucide-react';

function App() {
  const gridState = useGridState('flood', 20);
  const animationHook = useAnimation();
  const algoState = useAlgorithmRunner(gridState.grid, animationHook);
  
  const [algo, setAlgo] = useState('A*');
  const [depth, setDepth] = useState(3);
  const [manualStepMode, setManualStepMode] = useState(false);
  const [mode, setMode] = useState('inspect');
  const [errorMsg, setErrorMsg] = useState(null);

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 4000);
  };

  const handleNodeClick = (r, c) => {
    const node = gridState.grid?.nodes.find(n => n.r === r && n.c === c);
    
    if (mode === 'setStart' || mode === 'setGoal') {
      if (node && (node.terrain === 'blocked' || node.terrain === 'fire' || node.terrain === 'flooded')) {
        showError(`Safety Violation: Cannot set ${mode === 'setStart' ? 'origin' : 'destination'} in a ${node.terrain} zone!`);
        return;
      }
    }

    if (mode === 'setStart') {
      gridState.setStartNode([r, c]);
      setMode('inspect');
    } else if (mode === 'setGoal') {
      gridState.setGoalNode([r, c]);
      setMode('inspect');
    }
  };

  const getToastMessage = () => {
    if (errorMsg) return { type: 'error', title: 'System Warning', desc: errorMsg };
    if (mode === 'setStart') return { type: 'cyan', title: 'Targeting Start Node', desc: 'Click any reachable cell on the canvas to set the starting position.' };
    if (mode === 'setGoal') return { type: 'fuchsia', title: 'Targeting Goal Node', desc: 'Click any reachable cell on the canvas to set your destination.' };
    return null;
  };

  const toast = getToastMessage();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden text-gray-200 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-dark-800 via-dark-900 to-black font-sans">
      {/* Top Navbar */}
      <nav className="h-14 border-b border-white/5 bg-dark-900/80 backdrop-blur-md flex items-center justify-between px-6 z-20 shrink-0">
         <div className="flex items-center gap-3">
             <div className="bg-indigo-600 p-1.5 rounded-md shadow-[0_0_15px_rgba(79,70,229,0.5)]">
                 <ShieldAlert size={18} className="text-white" />
             </div>
             <div className="font-display font-black text-xl italic tracking-tight text-white">
                 AIDER<span className="text-indigo-500">.OS</span>
             </div>
         </div>
         <div className="flex items-center gap-6 text-xs font-bold tracking-widest text-gray-400 uppercase">
             <div className="flex items-center gap-2">
                <Database size={14} className={algoState.isLoading ? 'text-indigo-400 animate-pulse' : ''} />
                <span>Backend Port: 8005</span>
             </div>
             <div className="flex items-center gap-2 text-emerald-400">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                System Online
             </div>
         </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
          <ControlPanel 
             gridState={gridState}
             algoState={algoState}
             animationHook={animationHook}
             algo={algo} setAlgo={setAlgo}
             depth={depth} setDepth={setDepth}
             manualStepMode={manualStepMode} setManualStepMode={setManualStepMode}
             mode={mode} setMode={setMode}
             showError={showError}
          />
          
          <main className="flex-1 p-6 relative flex flex-col items-center justify-center">
             
             {/* Dynamic Toast Banner */}
              <div className={`absolute top-6 left-1/2 -translate-x-1/2 transition-all duration-300 z-30 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
                {toast && (
                  <div className={`bg-dark-800/90 backdrop-blur-md border px-5 py-3 rounded-xl shadow-2xl flex items-center gap-4 ${
                    toast.type === 'error' ? 'border-red-500/50 shadow-red-500/10' :
                    toast.type === 'cyan' ? 'border-cyan-500/50 shadow-cyan-500/10' : 'border-fuchsia-500/50 shadow-fuchsia-500/10'
                  }`}>
                    <div className={`p-2 rounded-full ${
                      toast.type === 'error' ? 'bg-red-500/20 text-red-400' :
                      toast.type === 'cyan' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-fuchsia-500/20 text-fuchsia-400'
                    }`}>
                      {toast.type === 'error' ? <ShieldAlert size={20} /> : <Target size={20} className="animate-pulse" />}
                    </div>
                    <div>
                      <div className={`font-display font-bold text-sm ${
                        toast.type === 'error' ? 'text-red-400' :
                        toast.type === 'cyan' ? 'text-cyan-400' : 'text-fuchsia-400'
                      }`}>{toast.title}</div>
                      <div className="text-xs text-gray-400 font-medium">{toast.desc}</div>
                    </div>
                    <button 
                      type="button"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMode('inspect'); setErrorMsg(null); }} 
                      className="ml-4 text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded border border-white/5 transition-colors"
                    >
                      {toast.type === 'error' ? 'Dismiss' : 'Cancel'}
                    </button>
                  </div>
                )}
             </div>

             {gridState.isLoadingGrid ? (
                <div className="flex flex-col items-center justify-center text-indigo-400 animate-pulse mt-20">
                    <MapIcon size={48} className="animate-bounce mb-4 text-indigo-500/50" />
                    <div className="w-48 h-1 bg-dark-800 rounded-full overflow-hidden mt-2 relative">
                        <div className="absolute top-0 left-0 h-full bg-indigo-500 w-full animate-[progress_1s_ease-in-out_infinite] origin-left"></div>
                    </div>
                    <div className="font-display font-bold tracking-widest uppercase mt-4 text-sm text-indigo-300">Rendering Grid Topology</div>
                </div>
             ) : (
                 <div className="w-full max-w-[850px] aspect-square animate-fade-in relative">
                     <GridCanvas 
                        grid={gridState.grid}
                        startNode={gridState.startNode}
                        goalNode={gridState.goalNode}
                        path={animationHook.path}
                        exploredNodes={animationHook.exploredNodes}
                        onNodeClick={handleNodeClick}
                        mode={mode}
                     />
                 </div>
             )}
             
             {/* Elegant Footer Legend */}
             {!gridState.isLoadingGrid && (
               <div className="absolute bottom-6 flex gap-6 px-6 py-3 bg-dark-900/60 backdrop-blur border border-white/10 rounded-2xl text-[11px] font-medium tracking-wide text-gray-400 shadow-xl items-center">
                  <div className="flex items-center gap-1.5 text-gray-300"><Info size={14} className="text-indigo-400"/> Map Legend</div>
                  <div className="w-px h-4 bg-white/10 mx-1"></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-[#1e293b] border border-white/10"></div> Normal</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-[#0f0f0f] border border-white/10"></div> Blocked</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-[#1d4ed8] shadow-[0_0_8px_rgba(29,78,216,0.5)]"></div> Flooded</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-[#dc2626] shadow-[0_0_8px_rgba(220,38,38,0.5)]"></div> Fire</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-transparent border-2 border-[#22c55e]"></div> Safe Zone</div>
               </div>
             )}
          </main>

          <Dashboard 
             algoState={algoState}
             gridState={gridState}
          />
      </div>
{/* Added progress animation specifically for the loading bar */}
<style dangerouslySetInnerHTML={{__html:`
  @keyframes progress {
     0% { transform: scaleX(0); transform-origin: left; }
     50% { transform: scaleX(1); transform-origin: left; }
     50.1% { transform: scaleX(1); transform-origin: right; }
     100% { transform: scaleX(0); transform-origin: right; }
  }
`}} />
    </div>
  );
}

export default App;
