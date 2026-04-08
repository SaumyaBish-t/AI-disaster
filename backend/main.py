from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from graph import Graph
from scenario_generator import generate_scenario
from algorithms.astar import run_astar
from algorithms.bfs import run_bfs
from algorithms.dfs import run_dfs
from algorithms.greedy_bfs import run_greedy_bfs
from algorithms.minimax import run_minimax
from algorithms.rescue_deployer import deploy_rescue_teams

import time

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Since frontend runs on 5173
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateMapRequest(BaseModel):
    scenario: str
    size: int
    seed: int

class GraphModel(BaseModel):
    rows: int
    cols: int
    nodes: List[Dict[str, Any]]

class AlgoRequest(BaseModel):
    grid: GraphModel
    start: List[int]
    goal: Optional[List[int]] = None
    heuristic: Optional[str] = "manhattan"

class MinimaxRequest(BaseModel):
    grid: GraphModel
    rescue_positions: List[List[int]]
    disaster_spread_model: Optional[Dict[str, Any]] = None
    depth: int
    alpha_beta: Optional[bool] = False

class DeployRequest(BaseModel):
    grid: GraphModel
    civilian_clusters: List[Dict[str, Any]]
    rescue_teams: List[List[int]]
    algorithm: str

@app.post("/api/generate-map")
def api_generate_map(req: GenerateMapRequest):
    g = generate_scenario(req.scenario, req.size, req.seed)
    return g.to_dict()

@app.post("/api/run-astar")
def api_run_astar(req: AlgoRequest):
    g = Graph.from_dict(req.grid.dict())
    return run_astar(g, req.start, req.goal, req.heuristic)

@app.post("/api/run-bfs")
def api_run_bfs(req: AlgoRequest):
    g = Graph.from_dict(req.dict()["grid"])
    return run_bfs(g, req.start, req.goal)

@app.post("/api/run-dfs")
def api_run_dfs(req: AlgoRequest):
    g = Graph.from_dict(req.dict()["grid"])
    return run_dfs(g, req.start, req.goal)

@app.post("/api/run-greedy-bfs")
def api_run_greedy_bfs(req: AlgoRequest):
    g = Graph.from_dict(req.grid.dict())
    return run_greedy_bfs(g, req.start, req.goal)

@app.post("/api/run-minimax")
def api_run_minimax(req: MinimaxRequest):
    g = Graph.from_dict(req.grid.dict())
    return run_minimax(g, req.rescue_positions, req.depth, alpha_beta=False)

@app.post("/api/run-alphabeta")
def api_run_alphabeta(req: MinimaxRequest):
    g = Graph.from_dict(req.grid.dict())
    return run_minimax(g, req.rescue_positions, req.depth, alpha_beta=True)

@app.post("/api/deploy-rescue-teams")
def api_deploy_rescue_teams(req: DeployRequest):
    g = Graph.from_dict(req.grid.dict())
    return deploy_rescue_teams(g, req.civilian_clusters, req.rescue_teams, req.algorithm)
