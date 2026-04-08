// Simple SVG path or character mappings for canvas
export const ICONS = {
    civilian: '🧑',
    rescue: '🔵',
    start: '📍',
    goal: '🎯'
};

export function drawIcon(ctx, icon, x, y, size) {
    ctx.font = `${size * 0.6}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, x + size / 2, y + size / 2);
}
