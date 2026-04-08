def run_dfs(graph, start_coords, goal_coords=None):
    sr, sc = start_coords
    start_node = graph.get_node(sr, sc)
    
    if not start_node or start_node.terrain in ["blocked", "fire", "flooded"]:
        return {"reachable": [], "traversal_order": [], "path": [], "cost": 0, "error": "Start is in a hazard zone"}
        
    stack = [start_node]
    reached = set()
    reached.add(start_node)
    
    # Store parent for path reconstruction
    came_from = {}
    came_from[start_node] = None
    
    reachable = []
    traversal_order = []
    found_safe_node = None
    
    while stack:
        current = stack.pop()
        reachable.append([current.r, current.c])
        traversal_order.append([current.r, current.c])
        
        # Stop on the first safe zone found
        if current.is_safe_zone:
            found_safe_node = current
            break
            
        # To make it visually interesting and predictable, we sort neighbors
        neighbors = graph.get_neighbors(current.r, current.c, directions=4)
        
        for next_node in neighbors:
            if next_node not in reached:
                weight = graph.get_edge_weight(current, next_node)
                if weight != float('inf'):
                    reached.add(next_node)
                    came_from[next_node] = current
                    stack.append(next_node)
    
    # Reconstruct path to the safe zone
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
        "traversal_order": traversal_order,
        "path": path,
        "cost": total_cost,
        "nodes_explored": len(traversal_order)
    }
