import math

class Node:
    """
    Represents a single cell in the disaster grid.
    """
    def __init__(self, r, c):
        self.r = r
        self.c = c
        self.terrain = "normal"  # normal, blocked, flooded, fire, debris
        self.danger_level = 0    # 0 to 10
        self.is_safe_zone = False
        self.has_rescue_team = False
        self.civilian_count = 0  # 0 means no civilians

    @property
    def has_civilian_group(self):
        return self.civilian_count > 0

    def to_dict(self):
        return {
            "r": self.r,
            "c": self.c,
            "terrain": self.terrain,
            "danger_level": self.danger_level,
            "is_safe_zone": self.is_safe_zone,
            "has_rescue_team": self.has_rescue_team,
            "has_civilian_group": self.has_civilian_group,
            "civilian_count": self.civilian_count
        }

class Graph:
    """
    Represents the grid world.
    """
    def __init__(self, rows=20, cols=20):
        self.rows = rows
        self.cols = cols
        self.grid = [[Node(r, c) for c in range(cols)] for r in range(rows)]
        
        self.terrain_penalties = {
            "normal": 0,
            "debris": 2,
            "flooded": float('inf'),
            "fire": float('inf'),
            "blocked": float('inf')
        }

    def get_node(self, r, c):
        if 0 <= r < self.rows and 0 <= c < self.cols:
            return self.grid[r][c]
        return None

    def get_neighbors(self, r, c, directions=4):
        """
        Returns valid neighboring nodes.
        directions: 4 or 8.
        """
        neighbors = []
        if directions == 4:
            dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
        else:
            dirs = [(-1, 0), (1, 0), (0, -1), (0, 1),
                    (-1, -1), (-1, 1), (1, -1), (1, 1)]
            
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            node = self.get_node(nr, nc)
            if node and node.terrain not in ["blocked", "fire", "flooded"]:
                neighbors.append(node)
        return neighbors

    def get_edge_weight(self, u_node, v_node):
        """
        Calculates edge weight based on the user's formula:
        weight(u -> v) = 1 + danger_level(v) * 1.5 + terrain_penalty(v)
        """
        penalty = self.terrain_penalties.get(v_node.terrain, 0)
        if penalty == float('inf'):
            return float('inf')
        return 1 + v_node.danger_level * 1.5 + penalty

    def to_dict(self):
        nodes = []
        for r in range(self.rows):
            for c in range(self.cols):
                nodes.append(self.grid[r][c].to_dict())
        return {
            "rows": self.rows,
            "cols": self.cols,
            "nodes": nodes
        }

    @classmethod
    def from_dict(cls, data):
        rows = data["rows"]
        cols = data["cols"]
        g = cls(rows, cols)
        for node_data in data["nodes"]:
            r = node_data["r"]
            c = node_data["c"]
            n = g.get_node(r, c)
            n.terrain = node_data["terrain"]
            n.danger_level = node_data["danger_level"]
            n.is_safe_zone = node_data["is_safe_zone"]
            n.has_rescue_team = node_data["has_rescue_team"]
            n.civilian_count = node_data.get("civilian_count", 0)
        return g
