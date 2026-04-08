import math
import heapq

def run_astar(graph, start_coords, goal_coords, heuristic="manhattan"):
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
        if heuristic == "euclidean":
            return math.hypot(node.r - goal_node.r, node.c - goal_node.c)
        else: # manhattan
            return abs(node.r - goal_node.r) + abs(node.c - goal_node.c)

    frontier = []
    heapq.heappush(frontier, (0, id(start_node), start_node))
    came_from = {}
    cost_so_far = {}
    came_from[start_node] = None
    cost_so_far[start_node] = 0
    
    steps = []
    nodes_explored = 0
    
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
            new_cost = cost_so_far[current] + weight
            if next_node not in cost_so_far or new_cost < cost_so_far[next_node]:
                cost_so_far[next_node] = new_cost
                priority = new_cost + h(next_node)
                heapq.heappush(frontier, (priority, id(next_node), next_node))
                came_from[next_node] = current
                
    # Reconstruct path
    path = []
    curr = goal_node
    while curr in came_from:
        path.append([curr.r, curr.c])
        curr = came_from[curr]
        if curr is None:
            break
    path.reverse()
    
    if not path or path[0] != [start_node.r, start_node.c]:
        path = [] # no path found
        
    return {
        "path": path,
        "cost": cost_so_far.get(goal_node, -1),
        "nodes_explored": nodes_explored,
        "steps": steps
    }
