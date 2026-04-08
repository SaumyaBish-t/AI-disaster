from collections import deque

def run_bfs(graph, start_coords, goal_coords=None):
    sr, sc = start_coords
    start_node = graph.get_node(sr, sc)
    
    if not start_node or start_node.terrain in ["blocked", "fire", "flooded"]:
        return {"reachable": [], "safe_zones_found": [], "traversal_order": [], "path": [], "cost": 0, "error": "Start is in a hazard zone"}
        
    frontier = deque([start_node])
    reached = set()
    reached.add(start_node)
    
    # Store parent for path reconstruction
    came_from = {}
    came_from[start_node] = None
    
    reachable = []
    safe_zones_found = []
    traversal_order = []
    found_safe_node = None

    while frontier:
        current = frontier.popleft()
        reachable.append([current.r, current.c])
        traversal_order.append([current.r, current.c])
        
        # Stop as soon as we hit ANY safe zone
        if current.is_safe_zone:
            safe_zones_found.append([current.r, current.c])
            found_safe_node = current
            break
            
        for next_node in graph.get_neighbors(current.r, current.c, directions=4):
            if next_node not in reached:
                weight = graph.get_edge_weight(current, next_node)
                if weight != float('inf'):
                    reached.add(next_node)
                    came_from[next_node] = current
                    frontier.append(next_node)
    
    # Reconstruct path to the first safe zone found
    path = []
    total_cost = 0
    if found_safe_node:
        temp = found_safe_node
        while temp:
            path.append([temp.r, temp.c])
            parent = came_from[temp]
            if parent:
                total_cost += graph.get_edge_weight(parent, temp)
            temp = parent
        path.reverse()
                    
    return {
        "reachable": reachable,
        "safe_zones_found": safe_zones_found,
        "traversal_order": traversal_order,
        "path": path,
        "cost": total_cost,
        "nodes_explored": len(traversal_order)
    }
