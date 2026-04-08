import math
import heapq

def run_greedy_bfs(graph, start_coords, goal_coords):
    sr, sc = start_coords
    gr, gc = goal_coords
    start_node = graph.get_node(sr, sc)
    goal_node = graph.get_node(gr, gc)
    
    if not start_node or not goal_node:
        return {"path": [], "cost": 0, "nodes_explored": 0, "steps": []}
    
    # Check if start or goal are on impassable terrain
    if start_node.terrain in ["blocked", "fire", "flooded"] or goal_node.terrain in ["blocked", "fire", "flooded"]:
        return {"path": [], "cost": -1, "nodes_explored": 0, "steps": [], "error": "Start or Goal is in a hazard zone"}
        
    def h(node):
        return abs(node.r - goal_node.r) + abs(node.c - goal_node.c)

    frontier = []
    heapq.heappush(frontier, (0, id(start_node), start_node))
    came_from = {}
    came_from[start_node] = None
    
    steps = []
    nodes_explored = 0
    actual_cost = {start_node: 0}
    
    while frontier:
        _, _, current = heapq.heappop(frontier)
        steps.append([current.r, current.c])
        nodes_explored += 1
        
        if current == goal_node:
            break
            
        for next_node in graph.get_neighbors(current.r, current.c, directions=4):
            weight = graph.get_edge_weight(current, next_node)
            if weight == float('inf'):
                continue
                
            if next_node not in came_from:
                actual_cost[next_node] = actual_cost[current] + weight
                priority = h(next_node)
                heapq.heappush(frontier, (priority, id(next_node), next_node))
                came_from[next_node] = current
                
    path = []
    curr = goal_node
    while curr in came_from:
        path.append([curr.r, curr.c])
        curr = came_from[curr]
        if curr is None:
            break
    path.reverse()
    
    if not path or path[0] != [start_node.r, start_node.c]:
        path = []
        
    return {
        "path": path,
        "cost": actual_cost.get(goal_node, -1) if path else -1,
        "nodes_explored": nodes_explored,
        "steps": steps
    }
