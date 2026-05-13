from typing import List, Dict, Any


DEFAULT_TOOLS = {
    "demolition": [
        {"name": "Sledgehammer", "category": "tools"},
        {"name": "Pry bar", "category": "tools"},
        {"name": "Reciprocating saw", "category": "tools"},
        {"name": "Dust masks", "category": "safety"},
        {"name": "Safety goggles", "category": "safety"},
        {"name": "Work gloves", "category": "safety"},
        {"name": "Trash bags", "category": "materials"},
        {"name": "Drop cloths", "category": "materials"},
    ],
    "construction": [
        {"name": "Hammer", "category": "tools"},
        {"name": "Drill", "category": "tools"},
        {"name": "Level", "category": "tools"},
        {"name": "Tape measure", "category": "tools"},
        {"name": "Square", "category": "tools"},
        {"name": "Saw", "category": "tools"},
        {"name": "Safety glasses", "category": "safety"},
        {"name": "Work gloves", "category": "safety"},
        {"name": "Hard hat", "category": "safety"},
    ],
    "finishing": [
        {"name": "Sandpaper (various grits)", "category": "materials"},
        {"name": "Paint brushes", "category": "tools"},
        {"name": "Rollers", "category": "tools"},
        {"name": "Paint tray", "category": "tools"},
        {"name": "Putty knife", "category": "tools"},
        {"name": "Caulk gun", "category": "tools"},
        {"name": "Drop cloths", "category": "materials"},
        {"name": "Painter's tape", "category": "materials"},
    ],
    "electrical": [
        {"name": "Voltage tester", "category": "tools"},
        {"name": "Wire strippers", "category": "tools"},
        {"name": "Electrical tape", "category": "materials"},
        {"name": "Wire nuts", "category": "materials"},
        {"name": "Flashlight", "category": "tools"},
        {"name": "Insulated screwdrivers", "category": "tools"},
    ],
    "plumbing": [
        {"name": "Pipe wrench", "category": "tools"},
        {"name": "Adjustable wrench", "category": "tools"},
        {"name": "Plumber's tape", "category": "materials"},
        {"name": "Plumber's putty", "category": "materials"},
        {"name": "Bucket", "category": "tools"},
        {"name": "Towels/rags", "category": "materials"},
    ],
    "general": [
        {"name": "Measuring tape", "category": "tools"},
        {"name": "Pencil", "category": "tools"},
        {"name": "Utility knife", "category": "tools"},
        {"name": "Flashlight", "category": "tools"},
        {"name": "First aid kit", "category": "safety"},
        {"name": "Phone charger", "category": "other"},
    ],
}

DEFAULT_MATERIALS = {
    "demolition": [
        {"name": "Trash bags (heavy duty)", "category": "disposal"},
        {"name": "Drop cloths", "category": "protection"},
    ],
    "construction": [
        {"name": "Lumber (as needed)", "category": "building"},
        {"name": "Nails/screws", "category": "fasteners"},
        {"name": "Adhesive", "category": "fasteners"},
    ],
    "finishing": [
        {"name": "Paint/primer", "category": "finishing"},
        {"name": "Caulk", "category": "finishing"},
        {"name": "Spackle", "category": "finishing"},
    ],
    "electrical": [
        {"name": "Wire (correct gauge)", "category": "electrical"},
        {"name": "Outlet covers", "category": "electrical"},
        {"name": "Switch plates", "category": "electrical"},
    ],
    "plumbing": [
        {"name": "Pipe (correct type/size)", "category": "plumbing"},
        {"name": "Fittings", "category": "plumbing"},
        {"name": "Valve", "category": "plumbing"},
    ],
    "general": [
        {"name": "Cleaning supplies", "category": "cleaning"},
        {"name": "Paper towels", "category": "cleaning"},
    ],
}


def generate_tool_checklist(stage: str) -> List[Dict[str, Any]]:
    items = []
    
    for item in DEFAULT_TOOLS.get("general", []):
        items.append({
            "item_name": item["name"],
            "category": item["category"],
            "quantity": 1,
            "is_checked": False
        })
    
    for item in DEFAULT_TOOLS.get(stage, []):
        items.append({
            "item_name": item["name"],
            "category": item["category"],
            "quantity": 1,
            "is_checked": False
        })
    
    return items


def generate_material_checklist(stage: str) -> List[Dict[str, Any]]:
    items = []
    
    for item in DEFAULT_MATERIALS.get("general", []):
        items.append({
            "item_name": item["name"],
            "category": item["category"],
            "quantity": 1,
            "is_checked": False
        })
    
    for item in DEFAULT_MATERIALS.get(stage, []):
        items.append({
            "item_name": item["name"],
            "category": item["category"],
            "quantity": 1,
            "is_checked": False
        })
    
    return items


def generate_departure_checklist(project_stage: str) -> Dict[str, List[Dict[str, Any]]]:
    return {
        "tools": generate_tool_checklist(project_stage),
        "materials": generate_material_checklist(project_stage)
    }
