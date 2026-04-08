import React, { useRef, useEffect, useState } from 'react';
import { getCellColor, overlayColors } from '../utils/colors';
import { ICONS, drawIcon } from '../utils/icons';

const GridCanvas = ({
  grid,
  startNode,
  goalNode,
  path,
  exploredNodes,
  onNodeClick,
  mode, // 'setStart', 'setGoal', or 'inspect'
}) => {
  const canvasRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!grid || !grid.nodes) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const cols = grid.cols;
    const rows = grid.rows;
    const cellWidth = canvas.width / cols;
    const cellHeight = canvas.height / rows;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const exploredSet = new Set(exploredNodes.map(n => `${n[0]},${n[1]}`));
    const pathSet = new Set((path || []).map(n => `${n[0]},${n[1]}`));

    // Base Draw
    grid.nodes.forEach(node => {
      const x = node.c * cellWidth;
      const y = node.r * cellHeight;
      const cellKey = `${node.r},${node.c}`;

      ctx.fillStyle = getCellColor(node);
      ctx.fillRect(x, y, cellWidth, cellHeight);
      
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeRect(x, y, cellWidth, cellHeight);

      if (exploredSet.has(cellKey) && !pathSet.has(cellKey)) {
        ctx.fillStyle = overlayColors.explored;
        ctx.fillRect(x, y, cellWidth, cellHeight);
      }
      if (pathSet.has(cellKey)) {
        ctx.fillStyle = overlayColors.path;
        ctx.fillRect(x, y, cellWidth, cellHeight);
      }

      if (node.is_safe_zone) {
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.strokeRect(x+2, y+2, cellWidth-4, cellHeight-4);
        ctx.lineWidth = 1;
      }

      // Ghost Pin Hover Effect
      if (hoveredNode && hoveredNode.r === node.r && hoveredNode.c === node.c) {
         ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
         ctx.fillRect(x, y, cellWidth, cellHeight);
         
         if (mode === 'setStart') {
             // Semi-transparent ghost Start icon
             ctx.globalAlpha = 0.5;
             drawIcon(ctx, ICONS.start, x, y, Math.min(cellWidth, cellHeight));
             ctx.globalAlpha = 1.0;
             ctx.strokeStyle = '#22d3ee'; // cyan
             ctx.lineWidth = 3;
             ctx.strokeRect(x+2, y+2, cellWidth-4, cellHeight-4);
         } else if (mode === 'setGoal') {
             // Semi-transparent ghost Goal icon
             ctx.globalAlpha = 0.5;
             drawIcon(ctx, ICONS.goal, x, y, Math.min(cellWidth, cellHeight));
             ctx.globalAlpha = 1.0;
             ctx.strokeStyle = '#d946ef'; // fuchsia
             ctx.lineWidth = 3;
             ctx.strokeRect(x+2, y+2, cellWidth-4, cellHeight-4);
         }
         ctx.lineWidth = 1;
      }

      if (startNode && startNode[0] === node.r && startNode[1] === node.c) {
        drawIcon(ctx, ICONS.start, x, y, Math.min(cellWidth, cellHeight));
      } else if (goalNode && goalNode[0] === node.r && goalNode[1] === node.c) {
        drawIcon(ctx, ICONS.goal, x, y, Math.min(cellWidth, cellHeight));
      } else if (node.has_rescue_team) {
        drawIcon(ctx, ICONS.rescue, x, y, Math.min(cellWidth, cellHeight));
      } else if (node.has_civilian_group) {
        drawIcon(ctx, ICONS.civilian, x, y, Math.min(cellWidth, cellHeight));
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = 'bold 12px Inter, sans-serif';
        // Add tiny drop shadow for readability
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 4;
        ctx.fillText(node.civilian_count, x + cellWidth/2, y + cellHeight - 4);
        ctx.shadowBlur = 0;
      }
    });

  }, [grid, startNode, goalNode, path, exploredNodes, hoveredNode, mode]);

  const getCoordsFromEvent = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || !grid) return null;
    
    const rect = canvas.getBoundingClientRect();
    const xDom = e.clientX - rect.left;
    const yDom = e.clientY - rect.top;
    
    const c = Math.floor((xDom / rect.width) * grid.cols);
    const r = Math.floor((yDom / rect.height) * grid.rows);

    if (r < 0 || r >= grid.rows || c < 0 || c >= grid.cols) return null;
    return { r, c };
  };

  const handleMouseMove = (e) => {
    e.preventDefault();
    if (!grid) return;
    const coords = getCoordsFromEvent(e);
    if (!coords) return;
    const { r, c } = coords;
    
    const node = grid.nodes.find(n => n.r === r && n.c === c);
    if (node) {
      setHoveredNode(node);
      setMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!grid) return;
    const coords = getCoordsFromEvent(e);
    if (coords && onNodeClick) {
        onNodeClick(coords.r, coords.c);
    }
  };

  const handleMouseLeave = () => {
    setHoveredNode(null);
  };

  // Outer border styling depending on mode
  const isTargeting = mode === 'setStart' || mode === 'setGoal';
  
  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-dark-900 rounded-xl overflow-hidden glass-panel transition-all duration-300 ${isTargeting ? 'targeting-mode border-indigo-500' : 'border-white/10'}`}>
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        className={`w-full h-full ${isTargeting ? 'cursor-crosshair' : 'cursor-default'}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      />
      
      {/* Premium Tooltip */}
      {hoveredNode && !isTargeting && (
        <div 
          className="absolute pointer-events-none bg-dark-800/95 backdrop-blur text-gray-200 p-3 rounded-lg text-sm select-none shadow-2xl border border-white/10 z-50 animate-fade-in"
          style={{ 
            top: Math.min(mousePos.y + 15, window.innerHeight - 150), 
            left: Math.min(mousePos.x + 15, window.innerWidth - 200) 
          }}
        >
          <div className="font-display font-bold text-base mb-1 border-b border-white/10 pb-1">Sector: ({hoveredNode.r}, {hoveredNode.c})</div>
          <div className="flex justify-between gap-4 mt-2">
             <span className="text-gray-400">Terrain:</span>
             <span className="capitalize font-medium">{hoveredNode.terrain}</span>
          </div>
          <div className="flex justify-between gap-4">
             <span className="text-gray-400">Danger:</span>
             <span className={`font-bold ${hoveredNode.danger_level > 5 ? 'text-red-400' : 'text-emerald-400'}`}>{hoveredNode.danger_level}/10</span>
          </div>
          
          {(hoveredNode.is_safe_zone || hoveredNode.has_civilian_group) && (
            <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
              {hoveredNode.is_safe_zone && <div className="text-emerald-400 font-semibold flex items-center gap-1">✓ Safe Zone Haven</div>}
              {hoveredNode.has_civilian_group && <div className="text-orange-400 font-semibold flex items-center gap-1">⚠ Civilians: {hoveredNode.civilian_count}</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GridCanvas;
