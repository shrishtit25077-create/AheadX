"""
AHEADX - Vercel Serverless API Service
Lightweight Python HTTP handler for Vercel deployment.
Provides API endpoints for traffic incidents, telemetry, and camera status.
"""

from http.server import BaseHTTPRequestHandler
import json
import os
from urllib.parse import urlparse, parse_qs

DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "output"))


def load_events(filename):
    filepath = os.path.join(DATA_DIR, filename)
    if os.path.exists(filepath):
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return []
    return []


class handler(BaseHTTPRequestHandler):

    def _send_json(self, status_code, data):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(data, indent=2).encode("utf-8"))

    def do_OPTIONS(self):
        self._send_json(200, {"status": "ok"})

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/")
        
        # Strip /api prefix if routed through Vercel
        if path.startswith("/api"):
            subpath = path[4:]
        else:
            subpath = path

        if subpath in ("", "/", "/health"):
            self._send_json(200, {
                "status": "healthy",
                "service": "aheadx-api",
                "version": "v1.4.0-P1",
                "runtime": "python",
                "endpoints": [
                    "/api/health",
                    "/api/incidents",
                    "/api/events",
                    "/api/potholes",
                    "/api/speed-violations",
                    "/api/water-logging"
                ]
            })
        elif subpath == "/incidents":
            potholes = load_events("pothole_events.json")
            wrong_side = load_events("wrong_side_events.json")
            blockages = load_events("blockage_events.json")
            speed = load_events("speed_events.json")
            water = load_events("water_logging_events.json")
            self._send_json(200, {
                "total": len(potholes) + len(wrong_side) + len(blockages) + len(speed) + len(water),
                "potholes": potholes,
                "wrong_side": wrong_side,
                "blockages": blockages,
                "speed_violations": speed,
                "water_logging": water
            })
        elif subpath == "/events":
            all_events = []
            for fname in ["pothole_events.json", "water_logging_events.json", "speed_events.json", "wrong_side_events.json", "blockage_events.json"]:
                all_events.extend(load_events(fname))
            self._send_json(200, {"events": all_events})
        elif subpath == "/potholes":
            self._send_json(200, load_events("pothole_events.json"))
        elif subpath == "/speed-violations":
            self._send_json(200, load_events("speed_events.json"))
        elif subpath == "/water-logging":
            self._send_json(200, load_events("water_logging_events.json"))
        else:
            self._send_json(404, {"error": "Not Found", "path": self.path})
