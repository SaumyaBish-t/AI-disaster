import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8005/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const generateMap = async (scenario, size, seed) => {
  const response = await apiClient.post('/generate-map', { scenario, size, seed });
  return response.data;
};

export const runAstar = async (grid, start, goal, heuristic = 'manhattan') => {
  const response = await apiClient.post('/run-astar', { grid, start, goal, heuristic });
  return response.data;
};

export const runBfs = async (grid, start) => {
  const response = await apiClient.post('/run-bfs', { grid, start });
  return response.data;
};

export const runDfs = async (grid, start) => {
  const response = await apiClient.post('/run-dfs', { grid, start });
  return response.data;
};

export const runGreedyBfs = async (grid, start, goal) => {
  const response = await apiClient.post('/run-greedy-bfs', { grid, start, goal });
  return response.data;
};

export const runMinimax = async (grid, rescuePositions, depth) => {
  const response = await apiClient.post('/run-minimax', { grid, rescue_positions: rescuePositions, depth });
  return response.data;
};

export const runAlphaBeta = async (grid, rescuePositions, depth) => {
  const response = await apiClient.post('/run-alphabeta', { grid, rescue_positions: rescuePositions, depth, alpha_beta: true });
  return response.data;
};

export const deployRescueTeams = async (grid, civilianClusters, rescueTeams, algorithm = 'astar') => {
  const response = await apiClient.post('/deploy-rescue-teams', { grid, civilian_clusters: civilianClusters, rescue_teams: rescueTeams, algorithm });
  return response.data;
};
