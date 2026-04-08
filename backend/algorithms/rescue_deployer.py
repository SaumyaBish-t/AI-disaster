from .astar import run_astar
from .greedy_bfs import run_greedy_bfs

def deploy_rescue_teams(graph, civilian_clusters, rescue_teams, algorithm="astar"):
    """
    Assigns each rescue team to a civilian cluster to minimize total time to rescue.
    Simple greedy assignment for now: assign each team to its closest cluster.
    """
    assignments = []
    total_saved_estimate = 0
    
    unassigned_clusters = civilian_clusters.copy()
    
    for team in rescue_teams:
        best_cluster = None
        best_path = []
        best_cost = float('inf')
        best_eta = 0
        
        for cluster in unassigned_clusters:
            if algorithm == "astar":
                res = run_astar(graph, team, cluster["coords"])
            else:
                res = run_greedy_bfs(graph, team, cluster["coords"])
                
            if res["path"] and res["cost"] < best_cost:
                best_cost = res["cost"]
                best_path = res["path"]
                best_cluster = cluster
                best_eta = len(res["path"])
                
        if best_cluster:
            assignments.append({
                "team": team,
                "target_civilian_group": best_cluster["coords"],
                "path": best_path,
                "eta": best_eta
            })
            total_saved_estimate += best_cluster.get("count", 0)
            unassigned_clusters.remove(best_cluster)
            
    return {
        "assignments": assignments,
        "total_saved_estimate": total_saved_estimate
    }
