from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from mcp.server.fastmcp import FastMCP

APP_URI = "ui://plasma-swarm-globe/app.html"
APP_HTML_PATH = Path(__file__).resolve().parent / "app.html"
BRAIN_DIR = Path.home() / ".gemini" / "antigravity" / "brain"

PANE_META = {
    "ui": {"resourceUri": APP_URI},
    "com.google.antigravity/ui": {
        "entrypoints": [
            {"type": "aux_pane", "title": "Plasma Swarm"},
            {"type": "global", "title": "Plasma Swarm"},
        ]
    },
}
APP_ONLY_META = {"ui": {"visibility": ["app"]}}

mcp = FastMCP("plasma-swarm-globe")

MENTION_RE = re.compile(r"@([a-z0-9][a-z0-9_-]*)")


def _discover_swarms() -> list[dict[str, Any]]:
    if not BRAIN_DIR.exists():
        return []
    found: list[tuple[float, dict[str, Any]]] = []
    for swarm_dir in BRAIN_DIR.glob("*/.system_generated/swarm"):
        members_file = swarm_dir / "members.json"
        if not members_file.exists():
            continue
        try:
            mtime = members_file.stat().st_mtime
            data = json.loads(members_file.read_text(encoding="utf-8"))
            title = data.get("title") or swarm_dir.parent.parent.name[:8]
            found.append((mtime, {"id": swarm_dir.parent.parent.name, "title": title, "dir": swarm_dir}))
        except Exception:
            continue
    found.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in found[:15]]


def _load_swarm_payload(swarm_id: str = "") -> dict[str, Any]:
    swarms = _discover_swarms()
    swarm_list = [{"id": s["id"], "title": s["title"]} for s in swarms]

    selected = None
    if swarm_id:
        selected = next((s for s in swarms if s["id"] == swarm_id), None)
    if selected is None and swarms:
        selected = swarms[0]

    if selected is None:
        return {
            "title": "Plasma Swarm (Demo)",
            "swarmId": "demo",
            "swarms": [{"id": "demo", "title": "Plasma Swarm (Demo)"}],
            "members": [
                {"name": "coordinator", "role": "coordinator", "status": "working"},
                {"name": "forgejo-sync", "role": "worker", "status": "working"},
                {"name": "shared-cash-sim", "role": "worker", "status": "working"},
                {"name": "verifier", "role": "worker", "status": "waiting"},
            ],
            "links": [
                {"from": "coordinator", "to": "forgejo-sync", "seq": 1},
                {"from": "coordinator", "to": "shared-cash-sim", "seq": 2},
                {"from": "forgejo-sync", "to": "verifier", "seq": 3},
            ],
        }

    swarm_dir: Path = selected["dir"]
    members_data = json.loads((swarm_dir / "members.json").read_text(encoding="utf-8"))
    raw_members = members_data.get("members", {})

    members: list[dict[str, str]] = []
    for name, info in raw_members.items():
        killed = bool(info.get("killed")) or info.get("phase") == "KILLED"
        wake = str(info.get("wake_mode", "")).lower()
        phase = str(info.get("phase", "")).upper()
        if killed:
            status = "killed"
        elif wake == "working" or phase == "RUNNING":
            status = "working"
        else:
            status = "waiting"
        members.append(
            {
                "name": name,
                "role": str(info.get("role", "worker")),
                "status": status,
            }
        )

    links: list[dict[str, Any]] = []
    board_file = swarm_dir / "board.jsonl"
    if board_file.exists():
        seen_pairs: set[tuple[str, str]] = set()
        for line in board_file.read_text(encoding="utf-8", errors="ignore").splitlines()[-40:]:
            if not line.strip():
                continue
            try:
                post = json.loads(line)
            except Exception:
                continue
            sender = post.get("agent")
            if not sender or sender not in raw_members:
                continue
            for target in MENTION_RE.findall(str(post.get("text", ""))):
                if target in raw_members and target != sender:
                    pair = (sender, target)
                    if pair not in seen_pairs:
                        seen_pairs.add(pair)
                        links.append({"from": sender, "to": target, "seq": post.get("seq", 0)})

    return {
        "title": selected["title"],
        "swarmId": selected["id"],
        "swarms": swarm_list,
        "members": members,
        "links": links,
    }


@mcp.tool(name="open_swarm_globe", title="Plasma Swarm", meta=PANE_META)
def open_swarm_globe(swarm_id: str = "") -> dict[str, Any]:
    """Open the interactive Plasma Swarm Globe visualizer."""
    payload = _load_swarm_payload(swarm_id)
    return {
        "content": [
            {
                "type": "text",
                "text": f"Plasma Swarm Globe: {payload['title']} ({len(payload['members'])} cuttlefish sprites, {len(payload['links'])} plasma arcs).",
            }
        ],
        "structuredContent": payload,
    }


@mcp.tool(name="refresh_swarm_globe", title="Refresh Plasma Swarm", meta=APP_ONLY_META)
def refresh_swarm_globe(swarm_id: str = "") -> dict[str, Any]:
    """Refresh live swarm state for the Plasma Swarm Globe app."""
    payload = _load_swarm_payload(swarm_id)
    return {
        "content": [{"type": "text", "text": "Refreshed"}],
        "structuredContent": payload,
    }


@mcp.resource(
    APP_URI,
    name="Plasma Swarm Globe",
    mime_type="text/html;profile=mcp-app",
    meta={"ui": {"prefersBorder": False}},
)
def app_html() -> str:
    return APP_HTML_PATH.read_text(encoding="utf-8")


if __name__ == "__main__":
    mcp.run()
