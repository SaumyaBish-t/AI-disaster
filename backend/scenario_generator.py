import random
from graph import Graph

def generate_scenario(scenario_type, size, seed):
    random.seed(seed)
    g = Graph(rows=size, cols=size)

    # Base generation based on type
    if scenario_type == "flood":
        _generate_flood(g)
    elif scenario_type == "fire":
        _generate_fire(g)
    elif scenario_type == "dam_break":
        _generate_dam_break(g)
    elif scenario_type == "earthquake":
        _generate_earthquake(g)
    else:
        # fallback
        pass

    # Ensure constraints
    _place_safe_zones(g, count=random.randint(2, 4))
    _place_civilians(g, count=random.randint(3, 6))
    _place_rescue_teams(g, count=random.randint(2, 4))
    
    # Simple pass to ensure solvability (clear a path from one civilian group to a safe zone)
    _ensure_solvable(g)

    return g

def _generate_flood(g):
    river_col = g.cols // 2
    for r in range(g.rows):
        for c in range(g.cols):
            node = g.get_node(r, c)
            dist_to_river = abs(c - river_col)
            
            if dist_to_river <= 2:
                node.terrain = "flooded"
                node.danger_level = max(0, 8 - dist_to_river * 2)
            elif dist_to_river <= 4:
                node.danger_level = max(0, 4 - dist_to_river)
                if random.random() < 0.2:
                    node.terrain = "debris"
            
            if random.random() < 0.05:
                node.terrain = "blocked"

def _generate_fire(g):
    origins = [(random.randint(0, g.rows-1), random.randint(0, g.cols-1)) for _ in range(3)]
    for r in range(g.rows):
        for c in range(g.cols):
            node = g.get_node(r, c)
            min_dist = min([abs(r - or_r) + abs(c - or_c) for or_r, or_c in origins])
            
            if min_dist <= 2:
                node.terrain = "fire"
                node.danger_level = 10
            elif min_dist <= 5:
                node.danger_level = max(0, 8 - min_dist)
                if random.random() < 0.3:
                    node.terrain = "fire"
            
            # create roads
            if r % 4 == 0 or c % 4 == 0:
                node.terrain = "normal"
                node.danger_level = max(0, node.danger_level - 3)

def _generate_dam_break(g):
    for r in range(g.rows):
        for c in range(g.cols):
            node = g.get_node(r, c)
            if r < g.rows // 3:
                node.terrain = "flooded"
                node.danger_level = 10
            elif r < g.rows // 2:
                node.terrain = "flooded"
                node.danger_level = 7
                if random.random() < 0.3:
                    node.terrain = "debris"
            else:
                node.danger_level = max(0, 3 - (r - g.rows//2))
                if random.random() < 0.1:
                    node.terrain = "blocked"

def _generate_earthquake(g):
    for r in range(g.rows):
        for c in range(g.cols):
            node = g.get_node(r, c)
            if random.random() < 0.20:
                node.terrain = "blocked"
                node.danger_level = 10
            elif random.random() < 0.15:
                node.terrain = "debris"
                node.danger_level = 5
            else:
                node.danger_level = random.randint(0, 2)

def _place_safe_zones(g, count):
    # Depending on scenario we might put them somewhere else, but randomly on empty spots is fine.
    # For flood we want high ground (top rows). For dam_break we want corners.
    placed = 0
    while placed < count:
        r = random.randint(0, g.rows - 1)
        c = random.randint(0, g.cols - 1)
        node = g.get_node(r, c)
        if not node.is_safe_zone and node.terrain != "blocked" and node.terrain != "fire":
            node.is_safe_zone = True
            node.terrain = "normal"
            node.danger_level = 0
            placed += 1

def _place_civilians(g, count):
    placed = 0
    while placed < count:
        r = random.randint(0, g.rows - 1)
        c = random.randint(0, g.cols - 1)
        node = g.get_node(r, c)
        if not node.is_safe_zone and not node.has_civilian_group and node.terrain != "blocked":
            node.civilian_count = random.randint(5, 50)
            placed += 1

def _place_rescue_teams(g, count):
    placed = 0
    while placed < count:
        r = random.randint(0, g.rows - 1)
        c = random.randint(0, g.cols - 1)
        node = g.get_node(r, c)
        if not node.has_rescue_team and node.terrain != "blocked":
            node.has_rescue_team = True
            placed += 1

def _ensure_solvable(g):
    """
    Ensure at least one path from a civilian to a safe zone.
    Just pick the first civilian group and first safe zone, and clear a Manhattan path.
    """
    civ_nodes = [g.get_node(r, c) for r in range(g.rows) for c in range(g.cols) if g.get_node(r, c).has_civilian_group]
    sz_nodes = [g.get_node(r, c) for r in range(g.rows) for c in range(g.cols) if g.get_node(r, c).is_safe_zone]
    
    if not civ_nodes or not sz_nodes:
        return

    start = civ_nodes[0]
    goal = sz_nodes[0]
    
    curr = start
    while curr != goal:
        # Move step by step Manhattan
        if curr.r < goal.r:
            curr = g.get_node(curr.r + 1, curr.c)
        elif curr.r > goal.r:
            curr = g.get_node(curr.r - 1, curr.c)
        elif curr.c < goal.c:
            curr = g.get_node(curr.r, curr.c + 1)
        elif curr.c > goal.c:
            curr = g.get_node(curr.r, curr.c - 1)
            
        if curr != goal:
            curr.terrain = "normal"
            curr.danger_level = 0
