export const terrainColors = {
  normal: '#1e293b',   // dark gray
  blocked: '#0f0f0f',  // near-black
  flooded: '#1d4ed8',  // blue
  fire: '#dc2626',     // red-orange
  debris: '#78350f',   // brownish
};

export const getCellColor = (node) => {
  if (node.is_safe_zone) return '#16a34a'; // green
  return terrainColors[node.terrain] || terrainColors.normal;
};

export const overlayColors = {
  explored: 'rgba(168, 85, 247, 0.4)', // purple tint
  path: '#facc15', // bright yellow
};
