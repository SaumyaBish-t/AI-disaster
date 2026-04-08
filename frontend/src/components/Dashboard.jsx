import React, { useState } from 'react';
import { Activity, Clock, Search, Navigation, Zap, AlertTriangle } from 'lucide-react';
import * as api from '../api/client';

const Dashboard = ({ algoState, gridState }) => {
  const { stats, logs } = algoState;
  const { grid, startNode, goalNode } = gridState;
  const [comparisonResults, setComparisonResults] = useState(null);
  const [isComparing, setIsComparing] = useState(false);

  const runComparison = async () => {
    if (!grid || !startNode || !goalNode) return alert("Please set a Start and Goal node on the map to run comparison.");
    setIsComparing(true);
    try {
        const t1 = performance.now();
        const astar = await api.runAstar(grid, startNode, goalNode);
        const astarTime = performance.now() - t1;

        const t2 = performance.now();
        const greedy = await api.runGreedyBfs(grid, startNode, goalNode);
        const greedyTime = performance.now() - t2;

        const t3 = performance.now();
        const bfs = await api.runBfs(grid, startNode);
        const bfsTime = performance.now() - t3;

        setComparisonResults([
            { name: "A*", cost: astar.cost, explored: astar.nodes_explored, time: astarTime.toFixed(2) },
            { name: "Greedy", cost: greedy.cost, explored: greedy.nodes_explored, time: greedyTime.toFixed(2) },
            { name: "BFS", cost: astar.cost, explored: bfs.reachable.length, time: bfsTime.toFixed(2) }
        ]);
    } catch(e) {
        console.error(e);
    } finally {
        setIsComparing(false);
    }
  };

  const StatBox = ({ title, value, icon, colorClass, borderClass }) => (
    <div className={`bg-dark-900/50 p-3 rounded-lg border ${borderClass} flex flex-col justify-between`}>
       <div className={`text-[10px] uppercase tracking-widest font-bold mb-1 flex items-center gap-1.5 ${colorClass}`}>
          {icon} {title}
       </div>
       <div className="text-xl font-display font-medium text-white">{value}</div>
    </div>
  );

  return (
    <div className="glass-panel border-l border-white/5 h-full overflow-y-auto flex flex-col w-80 text-gray-200 z-10">
      <div className="p-5 border-b border-white/10 sticky top-0 bg-dark-800/80 backdrop-blur-xl z-20 flex items-center gap-3">
        <div className="p-2 bg-rose-500/20 rounded-lg relative">
           <div className="absolute inset-0 bg-rose-500/20 rounded-lg animate-ping opacity-50"></div>
           <Activity size={20} className="text-rose-400 relative z-10" />
        </div>
        <div>
           <div className="font-display font-bold text-lg leading-tight uppercase tracking-wide text-white">Intelligence</div>
           <div className="text-xs text-rose-300 font-medium tracking-wide">Live Dashboard</div>
        </div>
      </div>

      <div className="p-5 space-y-6 flex-1 flex flex-col pt-4">
          <div className="grid grid-cols-2 gap-3">
              <StatBox title="Cost Estimate" value={stats.cost === -1 ? 'N/A' : (Math.round(stats.cost * 10) / 10) || 0} icon={<Navigation size={12}/>} colorClass="text-blue-400" borderClass="border-blue-500/30" />
              <StatBox title="Nodes Eval'd" value={stats.explored || 0} icon={<Search size={12}/>} colorClass="text-purple-400" borderClass="border-purple-500/30" />
              <StatBox title="Exec Time" value={`${stats.time ? stats.time.toFixed(1) : 0}ms`} icon={<Clock size={12}/>} colorClass="text-emerald-400" borderClass="border-emerald-500/30" />
              <StatBox title="At Risk" value={grid?.nodes.reduce((acc, n) => acc + (n.civilian_count || 0), 0) || 0} icon={<AlertTriangle size={12}/>} colorClass="text-orange-400" borderClass="border-orange-500/30" />
          </div>

          <div className="bg-dark-900/50 rounded-xl border border-white/5 p-4 shadow-inner">
            <div className="text-xs font-bold uppercase tracking-widest text-indigo-300 mb-3 flex items-center gap-2">
               <Zap size={14} /> Algo Benchmark
            </div>
            <button type="button" 
              onClick={(e) => { e.preventDefault(); runComparison(); }} 
              disabled={isComparing}
              className="w-full bg-white/5 hover:bg-white/10 py-2 rounded-md text-xs font-medium transition-all mb-4 border border-white/10 active:scale-95"
            >
              {isComparing ? 'Running Simulations...' : 'Execute Side-by-Side Compare'}
            </button>
            {comparisonResults && (
              <div className="text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="text-[10px] uppercase tracking-wider text-gray-500">
                    <tr><th className="pb-2 font-medium">Algo</th><th className="pb-2 font-medium">Cost</th><th className="pb-2 font-medium">Exp.</th><th className="pb-2 font-medium text-right">ms</th></tr>
                  </thead>
                  <tbody>
                    {comparisonResults.map(r => (
                      <tr key={r.name} className="border-t border-white/5">
                        <td className="py-2 text-indigo-300 font-medium">{r.name}</td>
                        <td className="py-2 font-mono text-gray-300">{Math.round(r.cost)}</td>
                        <td className="py-2 font-mono text-gray-300">{r.explored}</td>
                        <td className="py-2 font-mono text-emerald-400 text-right">{r.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-dark-900/50 rounded-xl border border-white/5 p-4 flex-1 min-h-[250px] shadow-inner flex flex-col">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Event Log</div>
            <div className="flex-1 overflow-y-auto space-y-1.5 as-scrollbar pr-2">
              {logs.map((log, i) => (
                <div key={i} className={`text-[11px] font-mono leading-tight pl-2 border-l-2 ${log.includes('Error') ? 'border-red-500 text-red-300' : log.includes('finished') ? 'border-emerald-500 text-emerald-300' : 'border-indigo-500/50 text-gray-400'}`}>
                   {log}
                </div>
              ))}
              {logs.length === 0 && <div className="text-xs text-gray-600 italic text-center mt-10">System standing by. No events recorded.</div>}
            </div>
          </div>
      </div>
    </div>
  );
};

export default Dashboard;
