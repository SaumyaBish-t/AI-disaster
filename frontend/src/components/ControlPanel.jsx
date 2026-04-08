import React from 'react';
import { Play, Settings2, RefreshCw, Hand, Target, Layers } from 'lucide-react';

const ControlPanel = ({
  gridState,
  algoState,
  animationHook,
  algo, setAlgo,
  depth, setDepth,
  manualStepMode, setManualStepMode,
  mode, setMode,
  showError
}) => {
  const { scenario, setScenario, size, setSize, seed, setSeed, fetchGrid, startNode, goalNode } = gridState;
  const { runSearchAlgo, runMinimaxAlgo, deployAll, isLoading } = algoState;
  const { speed, setSpeed } = animationHook;

  const algos = ['A*', 'Greedy BFS', 'BFS', 'DFS'];

  return (
    <div className="glass-panel w-80 h-full overflow-y-auto flex flex-col gap-6 p-5 text-gray-200 z-10 border-r border-white/5">
      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
           <Settings2 size={20} className="text-indigo-400" />
        </div>
        <div>
           <div className="font-display font-bold text-lg leading-tight uppercase tracking-wide text-white">Parameters</div>
           <div className="text-xs text-indigo-300 font-medium tracking-wide">Simulation Config</div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-4">
           <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><Layers size={14}/> Terrain Gen</label>
           
           <div className="space-y-1.5">
             <label className="text-xs text-gray-400">Scenario Type</label>
             <select 
               className="w-full bg-dark-900/50 border border-white/10 rounded-md py-2 px-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all appearance-none"
               value={scenario} onChange={(e) => setScenario(e.target.value)}
             >
               <option value="flood">Flood</option>
               <option value="fire">Fire</option>
               <option value="dam_break">Dam Break</option>
               <option value="earthquake">Earthquake</option>
             </select>
           </div>
           
           <div className="space-y-1.5">
             <div className="flex justify-between text-xs text-gray-400">
               <label>Grid Size</label>
               <span className="font-mono text-indigo-300">{size}x{size}</span>
             </div>
             <input 
               type="range" min="10" max="30" step="2"
               value={size} onChange={(e) => setSize(Number(e.target.value))}
               className="w-full accent-indigo-500"
             />
           </div>

           <div className="space-y-1.5">
             <label className="text-xs text-gray-400">Simulation Seed</label>
             <input 
               type="number" 
               value={seed} onChange={(e) => setSeed(Number(e.target.value))}
               className="w-full bg-dark-900/50 border border-white/10 rounded-md py-2 px-3 text-sm focus:border-indigo-500 outline-none transition-all font-mono"
             />
           </div>

           <button type="button" 
             onClick={(e) => { e.preventDefault(); fetchGrid(); }}
             className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium py-2.5 rounded-md flex items-center justify-center gap-2 transition-all active:scale-95"
           >
             <RefreshCw size={14} className="text-indigo-400" /> Regenerate Map
           </button>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full"></div>

        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><Target size={14}/> Algorithm Engine</label>
          <div className="grid grid-cols-2 gap-2">
            {algos.map(a => (
              <button type="button" 
                key={a}
                onClick={(e) => { e.preventDefault(); setAlgo(a); setMode('inspect'); }}
                className={`py-2 text-xs font-medium rounded-md transition-all border ${
                  algo === a 
                  ? 'bg-indigo-500/20 border-indigo-500 text-indigo-100 shadow-[0_0_10px_rgba(99,102,241,0.2)]' 
                  : 'bg-dark-900/30 border-white/5 hover:bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          {['A*', 'Greedy BFS'].includes(algo) && (
            <div className="flex items-center gap-2 p-1.5 bg-dark-900/50 rounded-lg border border-white/5">
              <button type="button" 
                onClick={(e) => { e.preventDefault(); setMode('setStart'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md transition-all ${
                   mode === 'setStart' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'hover:bg-white/5 text-gray-400'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                <span className="text-xs font-medium tracking-wide">Start</span>
              </button>
              <button type="button" 
                onClick={(e) => { e.preventDefault(); setMode('setGoal'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md transition-all ${
                    mode === 'setGoal' ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/50' : 'hover:bg-white/5 text-gray-400'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-fuchsia-500"></div>
                <span className="text-xs font-medium tracking-wide">Goal</span>
              </button>
            </div>
          )}

          {['BFS', 'DFS'].includes(algo) && (
            <div className="flex items-center gap-2 p-1.5 bg-dark-900/50 rounded-lg border border-white/5">
              <button type="button" 
                onClick={(e) => { e.preventDefault(); setMode('setStart'); }}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-md transition-all ${
                   mode === 'setStart' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'hover:bg-white/5 text-gray-400'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                <span className="text-xs font-medium tracking-wide">Set Rescue Origin</span>
              </button>
            </div>
          )}



          <div className="space-y-3 mt-2">
            <button type="button" 
              disabled={isLoading}
              onClick={(e) => {
                  e.preventDefault();
                  if (!startNode) return showError("Select a starting point on the map first!");
                  if (['A*', 'Greedy BFS'].includes(algo) && !goalNode) return showError("Destination goal must be set for this algorithm!");
                  setMode('inspect'); 
                  runSearchAlgo(algo, startNode, goalNode, manualStepMode);
              }}
              className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 bg-[length:200%_100%] hover:bg-[100%_0] transition-all duration-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(99,102,241,0.4)] hover:shadow-[0_6px_25px_rgba(99,102,241,0.6)] disabled:opacity-50 disabled:grayscale active:scale-95 group"
            >
              <Play size={18} className="fill-current group-hover:scale-110 transition-transform" />
              <span>{['BFS', 'DFS'].includes(algo) ? 'Begin Scout Search' : `Execute ${algo} Mission`}</span>
            </button>

            <button type="button" 
               disabled={isLoading}
               onClick={(e) => { e.preventDefault(); deployAll(algo); }}
               className="w-full bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 hover:border-blue-500/50 text-blue-300 font-bold py-2.5 rounded-lg text-[10px] tracking-[0.2em] uppercase transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Hand size={14} className="text-blue-400" />
              Deploy All Squads
            </button>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
                    <span>Playback Dynamics</span>
                  </div>
                  <span className="font-mono text-indigo-400">{(speed/1000).toFixed(1)}s Delay</span>
              </div>
              <input 
                type="range" 
                min="10" max="1000" step="10"
                value={speed} 
                onChange={(e) => setSpeed(Number(e.target.value))} 
                className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
              />
              
              <div className="flex items-center justify-between p-3 bg-dark-900/40 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                 <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Step Protocol</span>
                    <span className="text-xs text-indigo-300/80 font-medium">Manual Validation</span>
                 </div>
                 <button type="button"
                    onClick={(e) => { e.preventDefault(); setManualStepMode(!manualStepMode); }}
                    className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${manualStepMode ? 'bg-indigo-600' : 'bg-dark-700'}`}
                 >
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform duration-300 ${manualStepMode ? 'translate-x-6' : 'translate-x-1'}`}></div>
                 </button>
              </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
