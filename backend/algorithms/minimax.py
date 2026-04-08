import copy

def run_minimax(graph, rescue_positions, depth, alpha_beta=False):
    """
    Minimax model:
    MAX = Rescue System: tries to minimize total danger exposure, maximize saved civilians.
    MIN = Disaster: tries to maximize danger spread to high-value cells.
    
    rescue_positions is list of [r, c] for each team.
    """
    initial_state = {
        "rescue_positions": rescue_positions,
        "danger_map": {}, # dict of (r,c) -> danger_level
        "turn": "MAX" # MAX or MIN
    }
    
    for r in range(graph.rows):
        for c in range(graph.cols):
            initial_state["danger_map"][(r, c)] = graph.get_node(r, c).danger_level

    # Collect civilians
    civilians = []
    for r in range(graph.rows):
        for c in range(graph.cols):
            node = graph.get_node(r, c)
            if node.has_civilian_group:
                civilians.append({"r": r, "c": c, "count": node.civilian_count})

    tree_summary = {"nodes_pruned": 0, "total_nodes": 0}

    def evaluate(state):
        # High score is good for MAX
        # Score = sum of negative distances from teams to nearest civilians
        # minus the total danger level in the map
        score = 0
        total_danger = sum(state["danger_map"].values())
        
        for rt in state["rescue_positions"]:
            min_dist = float('inf')
            for civ in civilians:
                dist = abs(rt[0] - civ["r"]) + abs(rt[1] - civ["c"])
                if dist < min_dist:
                    min_dist = dist
            if min_dist != float('inf'):
                score -= min_dist * 10
        
        score -= total_danger
        return score

    def max_value(state, current_depth, alpha, beta):
        tree_summary["total_nodes"] += 1
        if current_depth == 0:
            return evaluate(state), None

        v = -float('inf')
        best_move = None
        
        # Valid moves for MAX: Each team can move 1 step to an adjacent non-blocked cell
        moves = get_max_moves(state)
        if not moves:
            return evaluate(state), None

        for idx, move in enumerate(moves):
            new_state = apply_max_move(state, move)
            min_val, _ = min_value(new_state, current_depth - 1, alpha, beta)
            if min_val > v:
                v = min_val
                best_move = move
                
            if alpha_beta:
                if v >= beta:
                    tree_summary["nodes_pruned"] += (len(moves) - 1 - idx)
                    return v, best_move
                alpha = max(alpha, v)

        return v, best_move

    def min_value(state, current_depth, alpha, beta):
        tree_summary["total_nodes"] += 1
        if current_depth == 0:
            return evaluate(state), None

        v = float('inf')
        # Moves for MIN: Increase danger in a cell adjacent to high danger
        moves = get_min_moves(state)
        if not moves:
            return evaluate(state), None
            
        # For performance, only take the top 3 MIN moves
        moves = moves[:3]
            
        for idx, move in enumerate(moves):
            new_state = apply_min_move(state, move)
            max_val, _ = max_value(new_state, current_depth - 1, alpha, beta)
            if max_val < v:
                v = max_val
                
            if alpha_beta:
                if v <= alpha:
                    tree_summary["nodes_pruned"] += (len(moves) - 1 - idx)
                    return v, None
                beta = min(beta, v)

        return v, None

    def get_max_moves(state):
        # We need to return all combinations of moves for all teams.
        # To avoid combinatorial explosion in python, we assume all teams move towards nearest civilian.
        # So there's actually a limited set of moves. We'll simplify: just return 1 heuristic move combo,
        # but let's actually just branch on the first team's move to keep the tree simple.
        team_idx = 0
        moves = []
        if team_idx < len(state["rescue_positions"]):
            r, c = state["rescue_positions"][team_idx]
            for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
                nr, nc = r+dr, c+dc
                if 0 <= nr < graph.rows and 0 <= nc < graph.cols:
                    if graph.get_node(nr, nc).terrain != "blocked":
                        moves.append({team_idx: [nr, nc]})
        return moves if moves else [{team_idx: [r, c]}]

    def apply_max_move(state, move):
        new_state = {
            "rescue_positions": [list(pos) for pos in state["rescue_positions"]],
            "danger_map": state["danger_map"].copy(),
            "turn": "MIN"
        }
        for t_idx, pos in move.items():
            new_state["rescue_positions"][t_idx] = pos
        return new_state

    def get_min_moves(state):
        # Find cells that can increase in danger (adjacent to danger > 5)
        moves = []
        for (r, c), danger in state["danger_map"].items():
            if danger > 5:
                for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
                    nr, nc = r+dr, c+dc
                    if (nr, nc) in state["danger_map"] and state["danger_map"][(nr, nc)] < 10:
                        moves.append((nr, nc))
        # Sort moves by how close they are to civilians (try to hurt civilians)
        moves.sort(key=lambda m: min([abs(m[0]-c["r"]) + abs(m[1]-c["c"]) for c in civilians]) if civilians else 0)
        return moves

    def apply_min_move(state, move):
        new_state = {
            "rescue_positions": [list(pos) for pos in state["rescue_positions"]],
            "danger_map": state["danger_map"].copy(),
            "turn": "MAX"
        }
        # Increase danger on the target cell
        new_state["danger_map"][move] = min(10, new_state["danger_map"][move] + 3)
        return new_state

    # Start Minimax
    best_value, best_move = max_value(initial_state, depth * 2, -float('inf'), float('inf'))
    
    # Extract move for first team
    best_move_coords = best_move[0] if best_move and 0 in best_move else rescue_positions[0]

    result = {
        "best_rescue_move": best_move_coords,
        "minimax_value": best_value,
        "tree_summary": {
            "depth": depth,
            "total_nodes_evaluated": tree_summary["total_nodes"],
            "nodes_pruned": tree_summary["nodes_pruned"] if alpha_beta else 0
        },
        "worst_case_scenario": [] # could be extracted from min_value path
    }
    
    if alpha_beta:
        baseline_nodes = tree_summary["total_nodes"] + tree_summary["nodes_pruned"]
        efficiency = (tree_summary["nodes_pruned"] / max(1, baseline_nodes)) * 100
        result["efficiency_gain"] = f"{efficiency:.1f}%"
        result["nodes_pruned"] = tree_summary["nodes_pruned"]
        
    return result
