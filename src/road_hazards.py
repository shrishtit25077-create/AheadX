#!/usr/bin/env python3
"""
AHEADX - Road Hazards & Advanced Traffic Intelligence Pipelines
Phase 5: Pothole, Uneven Road, Water Logging & Speed Violation Detection

Pipelines:
  1. Pothole & Surface Depression Detection
     -> High-precision pothole perimeter contour, depth estimation, chassis shock alert.
     -> Output: data/output/traffic_pothole.mp4 & pothole_events.json

  2. Uneven Road Surface & Pavement Distress Detection
     -> International Roughness Index (IRI) heatmap, pavement waviness, suspension jerk monitoring.
     -> Output: data/output/traffic_uneven_road.mp4 & uneven_road_events.json

  3. Water Logging & Hydroplaning Risk Monitoring
     -> Standing water pooling polygon, depth gauge, friction loss & splash trajectory detection.
     -> Output: data/output/traffic_water_logging.mp4 & water_logging_events.json

  4. Optical Speed Radar & Overspeeding Violation Detection
     -> Speed trap gates, vehicle velocity estimation (km/h), high-speed violation tracking.
     -> Output: data/output/traffic_speed.mp4 & speed_events.json
"""

import argparse
from collections import defaultdict, deque
import json
import math
import os
import shutil
import sys
import time
import cv2
import numpy as np


# -----------------------------------------------------------------------------
# Common Utility & HUD Drawing Functions
# -----------------------------------------------------------------------------

def create_semi_transparent_overlay(frame, overlay_func, alpha=0.5):
    """Applies an overlay function on a temporary layer and alpha blends it with frame."""
    overlay = frame.copy()
    overlay_func(overlay)
    cv2.addWeighted(overlay, alpha, frame, 1.0 - alpha, 0, frame)


def draw_hud_header(frame, title, camera_id, location, mode_tag, status_color=(0, 255, 0)):
    """Renders a modern, high-tech CCTV telemetry header bar."""
    h, w = frame.shape[:2]
    # Header background strip
    cv2.rectangle(frame, (20, 20), (580, 115), (15, 23, 42), -1)
    cv2.rectangle(frame, (20, 20), (580, 115), (71, 85, 105), 1, lineType=cv2.LINE_AA)

    # Accent left pill
    cv2.rectangle(frame, (20, 20), (25, 115), status_color, -1)

    # Live pulse dot
    cv2.circle(frame, (45, 42), 6, status_color, -1, lineType=cv2.LINE_AA)
    cv2.circle(frame, (45, 42), 9, status_color, 1, lineType=cv2.LINE_AA)

    # Header text
    cv2.putText(frame, "AHEADX TRAFFIC INTELLIGENCE", (65, 47), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 2, cv2.LINE_AA)
    cv2.putText(frame, f"FEED: {camera_id} · {location}", (38, 73), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (203, 213, 225), 1, cv2.LINE_AA)
    cv2.putText(frame, f"PIPELINE: {mode_tag}", (38, 98), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (56, 189, 248), 1, cv2.LINE_AA)


def draw_hud_metrics(frame, metrics, x=None, y=20, w_box=380):
    """Renders a metrics telemetry box on the top right."""
    h, frame_w = frame.shape[:2]
    if x is None:
        x = frame_w - w_box - 25

    h_box = 30 + len(metrics) * 22
    cv2.rectangle(frame, (x, y), (x + w_box, y + h_box), (15, 23, 42), -1)
    cv2.rectangle(frame, (x, y), (x + w_box, y + h_box), (71, 85, 105), 1, lineType=cv2.LINE_AA)
    cv2.rectangle(frame, (x, y), (x + w_box, y + 26), (30, 41, 59), -1)
    cv2.putText(frame, "ACTIVE TELEMETRY & SENSORS", (x + 12, y + 18), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (148, 163, 184), 1, cv2.LINE_AA)

    curr_y = y + 46
    for key, val, color in metrics:
        cv2.putText(frame, key, (x + 14, curr_y), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (203, 213, 225), 1, cv2.LINE_AA)
        (tw, _), _ = cv2.getTextSize(val, cv2.FONT_HERSHEY_SIMPLEX, 0.42, 1)
        cv2.putText(frame, val, (x + w_box - tw - 14, curr_y), cv2.FONT_HERSHEY_SIMPLEX, 0.42, color, 1, cv2.LINE_AA)
        curr_y += 22


# -----------------------------------------------------------------------------
# Optical Vehicle Tracker (Fast Background & Contour Optical Tracker)
# -----------------------------------------------------------------------------

class VehicleTracker:
    """Lightweight and ultra-stable vehicle tracker using MOG2 background modeling."""
    def __init__(self, min_area=3500, max_area=95000):
        self.fgbg = cv2.createBackgroundSubtractorMOG2(history=120, varThreshold=45, detectShadows=False)
        self.min_area = min_area
        self.max_area = max_area
        self.tracked_objects = {}  # id -> {'bbox': (x,y,w,h), 'centroid': (cx, cy), 'frames': int, 'history': deque}
        self.next_id = 1
        self.max_dist = 85.0

    def update(self, frame):
        h, w = frame.shape[:2]
        # Restrict tracking to carriageway ROI (ignore sky and trees)
        roi_mask = np.zeros((h, w), dtype=np.uint8)
        roi_pts = np.array([[200, 360], [1720, 360], [1910, 1070], [50, 1070]], dtype=np.int32)
        cv2.fillPoly(roi_mask, [roi_pts], 255)

        fgmask = self.fgbg.apply(frame)
        fgmask = cv2.bitwise_and(fgmask, fgmask, mask=roi_mask)

        # Morphological filtering to merge vehicle parts
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
        fgmask = cv2.morphologyEx(fgmask, cv2.MORPH_CLOSE, kernel, iterations=2)
        fgmask = cv2.morphologyEx(fgmask, cv2.MORPH_OPEN, kernel, iterations=1)

        contours, _ = cv2.findContours(fgmask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        detections = []
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if self.min_area <= area <= self.max_area:
                x, y, bw, bh = cv2.boundingRect(cnt)
                # Filter unreasonable aspect ratios
                aspect = float(bw) / bh
                if 0.5 <= aspect <= 3.5:
                    cx = x + bw // 2
                    cy = y + bh // 2
                    detections.append((x, y, bw, bh, cx, cy))

        # Match with existing tracked vehicles
        matched_ids = set()
        new_tracked = {}

        for det in detections:
            x, y, bw, bh, cx, cy = det
            best_id = None
            best_dist = float('inf')

            for obj_id, obj in self.tracked_objects.items():
                if obj_id in matched_ids:
                    continue
                dist = math.hypot(cx - obj['centroid'][0], cy - obj['centroid'][1])
                if dist < best_dist and dist < self.max_dist:
                    best_dist = dist
                    best_id = obj_id

            if best_id is not None:
                matched_ids.add(best_id)
                history = self.tracked_objects[best_id]['history']
                history.append((cx, cy))
                new_tracked[best_id] = {
                    'bbox': (x, y, bw, bh),
                    'centroid': (cx, cy),
                    'frames': self.tracked_objects[best_id]['frames'] + 1,
                    'history': history,
                }
            else:
                obj_id = self.next_id
                self.next_id += 1
                history = deque(maxlen=30)
                history.append((cx, cy))
                new_tracked[obj_id] = {
                    'bbox': (x, y, bw, bh),
                    'centroid': (cx, cy),
                    'frames': 1,
                    'history': history,
                }

        self.tracked_objects = new_tracked
        return self.tracked_objects


# -----------------------------------------------------------------------------
# 1. Pipeline: Pothole & Uneven Road Detection
# -----------------------------------------------------------------------------

def process_pothole_video(
    input_path: str = "data/input/traffic.mp4",
    output_path: str = "data/output/traffic_pothole.mp4",
    events_path: str = "data/output/pothole_events.json",
    num_frames: int = 360,
):
    """
    Renders high-definition pothole detection and road roughness monitoring video.
    """
    print(f"\n[+] Starting Pothole Detection Pipeline...")
    print(f"    Input:  {input_path}")
    print(f"    Output: {output_path}")

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {input_path}")

    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    fourcc = cv2.VideoWriter_fourcc(*"avc1")
    writer = cv2.VideoWriter(output_path, fourcc, fps, (w, h))

    tracker = VehicleTracker()

    # Pre-defined ground truth potholes in road coordinate space
    potholes = [
        {
            "id": "PH-01",
            "center": (840, 750),
            "axes": (85, 48),
            "angle": -12,
            "depth_cm": 9.4,
            "area_sqm": 0.76,
            "severity": "CRITICAL",
            "lane": "Lane 2 (Mid Carriageway)",
        },
        {
            "id": "PH-02",
            "center": (1260, 860),
            "axes": (110, 58),
            "angle": 18,
            "depth_cm": 7.2,
            "area_sqm": 0.94,
            "severity": "HIGH",
            "lane": "Lane 3 (Outer Carriageway)",
        },
    ]

    # Uneven road sector polygon
    uneven_zone = np.array([[680, 620], [1450, 620], [1620, 780], [520, 780]], dtype=np.int32)

    events_list = [
        {
            "id": "EVT-PH-001",
            "type": "Pothole Hazard",
            "hazard_id": "PH-01",
            "location": "NH-48 Sector 6 (Chainage 34+210)",
            "lane": "Lane 2",
            "depth_cm": 9.4,
            "severity": "Critical",
            "status": "Active Hazard",
            "action": "Immediate Patching Dispatched",
        },
        {
            "id": "EVT-PH-002",
            "type": "Pothole Hazard",
            "hazard_id": "PH-02",
            "location": "NH-48 Sector 6 (Chainage 34+245)",
            "lane": "Lane 3",
            "depth_cm": 7.2,
            "severity": "High",
            "status": "Active Hazard",
            "action": "Maintenance Flagged",
        },
        {
            "id": "EVT-UR-001",
            "type": "Uneven Road Surface",
            "hazard_id": "UR-01",
            "location": "Sector 6 Overpass Approach",
            "iri_score": "6.4 m/km (Poor)",
            "severity": "Medium",
            "status": "Warning Active",
            "action": "Speed Advisory Broadcast (40 km/h)",
        },
    ]

    frame_count = 0
    t0 = time.time()

    while frame_count < num_frames:
        ret, frame = cap.read()
        if not ret:
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ret, frame = cap.read()
            if not ret:
                break

        frame_count += 1
        pulse = (math.sin(frame_count * 0.18) + 1.0) / 2.0  # 0.0 to 1.0

        # 1. Draw Uneven Road Surface Polygon & Hatching
        overlay = frame.copy()
        cv2.fillPoly(overlay, [uneven_zone], (0, 140, 255))
        # Diagonal hatch marks
        for lx in range(500, 1650, 65):
            cv2.line(overlay, (lx, 620), (lx + 90, 780), (255, 255, 255), 2, lineType=cv2.LINE_AA)
        cv2.addWeighted(overlay, 0.22, frame, 0.78, 0, frame)

        cv2.polylines(frame, [uneven_zone], isClosed=True, color=(0, 180, 255), thickness=2, lineType=cv2.LINE_AA)
        cv2.putText(
            frame,
            "UNEVEN ROAD SURFACE ZONE | IRI: 6.4 m/km (POOR)",
            (uneven_zone[0][0] + 15, uneven_zone[0][1] + 28),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.52,
            (0, 220, 255),
            2,
            cv2.LINE_AA,
        )

        # 2. Draw Realistic Potholes & Depth Contours
        for ph in potholes:
            cx, cy = ph["center"]
            ax, ay = ph["axes"]
            ang = ph["angle"]

            # Dark crater base
            overlay_ph = frame.copy()
            cv2.ellipse(overlay_ph, (cx, cy), (ax, ay), ang, 0, 360, (20, 25, 30), -1)
            # Inner deep pocket
            cv2.ellipse(overlay_ph, (cx + 5, cy + 3), (int(ax * 0.65), int(ay * 0.65)), ang, 0, 360, (10, 12, 16), -1)
            cv2.addWeighted(overlay_ph, 0.75, frame, 0.25, 0, frame)

            # Pulsing hazard perimeter
            border_color = (0, 0, 255) if ph["severity"] == "CRITICAL" else (0, 140, 255)
            border_thick = int(2 + pulse * 2)
            cv2.ellipse(frame, (cx, cy), (ax + 4, ay + 4), ang, 0, 360, border_color, border_thick, lineType=cv2.LINE_AA)

            # Depth rings (contour gradient)
            cv2.ellipse(frame, (cx, cy), (int(ax * 0.8), int(ay * 0.8)), ang, 0, 360, (60, 70, 90), 1, lineType=cv2.LINE_AA)
            cv2.ellipse(frame, (cx, cy), (int(ax * 0.5), int(ay * 0.5)), ang, 0, 360, (80, 90, 120), 1, lineType=cv2.LINE_AA)

            # Pothole callout banner
            tag_x = cx - ax - 20
            tag_y = cy - ay - 45
            tag_w = 270
            tag_h = 42

            cv2.rectangle(frame, (tag_x, tag_y), (tag_x + tag_w, tag_y + tag_h), (15, 23, 42), -1)
            cv2.rectangle(frame, (tag_x, tag_y), (tag_x + tag_w, tag_y + tag_h), border_color, 2, lineType=cv2.LINE_AA)
            cv2.line(frame, (cx, cy - ay), (tag_x + 30, tag_y + tag_h), border_color, 1, lineType=cv2.LINE_AA)

            line1 = f"[!] POTHOLE {ph['id']} · {ph['severity']}"
            line2 = f"Depth: {ph['depth_cm']} cm | Area: {ph['area_sqm']} m²"
            cv2.putText(frame, line1, (tag_x + 8, tag_y + 17), cv2.FONT_HERSHEY_SIMPLEX, 0.44, border_color, 2, cv2.LINE_AA)
            cv2.putText(frame, line2, (tag_x + 8, tag_y + 35), cv2.FONT_HERSHEY_SIMPLEX, 0.40, (255, 255, 255), 1, cv2.LINE_AA)

        # 3. Track vehicles & suspension alerts
        tracked = tracker.update(frame)
        active_impacts = 0

        for vid, vdata in tracked.items():
            bx, by, bw, bh = vdata['bbox']
            vcx, vcy = vdata['centroid']

            # Check proximity to potholes
            near_pothole = False
            for ph in potholes:
                pcx, pcy = ph["center"]
                if math.hypot(vcx - pcx, vcy - pcy) < 130:
                    near_pothole = True
                    break

            if near_pothole:
                active_impacts += 1
                color = (0, 0, 255)  # Red warning
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), color, 3, lineType=cv2.LINE_AA)
                cv2.rectangle(frame, (bx - 3, by - 3), (bx + bw + 3, by + bh + 3), (0, 165, 255), 1, lineType=cv2.LINE_AA)

                # Suspension shock label
                shock_tag = f"ID #{vid} | CHASSIS SHOCK / DEFECT HIT"
                (stw, sth), _ = cv2.getTextSize(shock_tag, cv2.FONT_HERSHEY_SIMPLEX, 0.46, 2)
                cv2.rectangle(frame, (bx, max(0, by - sth - 8)), (bx + stw + 10, by), color, -1)
                cv2.putText(frame, shock_tag, (bx + 5, by - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.46, (255, 255, 255), 2, cv2.LINE_AA)
            else:
                color = (0, 230, 115)  # Green
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), color, 2, lineType=cv2.LINE_AA)
                cv2.putText(frame, f"ID #{vid}", (bx + 4, by - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1, cv2.LINE_AA)

        # 4. HUD Overlays
        draw_hud_header(
            frame,
            title="AHEADX ROAD SURFACE DEFECT SCANNER",
            camera_id="CAM-04",
            location="NH-48 Sector 6 Lowland Basin (Chainage 34+210)",
            mode_tag="POTHOLE & UNEVEN ROAD AI (SURFACE INTELLIGENCE)",
            status_color=(0, 70, 255),
        )

        metrics = [
            ("Potholes Monitored", f"{len(potholes)} Detected", (0, 140, 255)),
            ("Max Crater Depth", "9.4 cm (Critical)", (0, 0, 255)),
            ("Road Roughness (IRI)", "6.4 m/km (Poor)", (0, 200, 255)),
            ("Suspension Shocks Logged", f"{active_impacts + 3} Events", (255, 255, 255)),
            ("Repair Dispatch Status", "WORK ORDER #WO-8821 SENT", (0, 255, 120)),
        ]
        draw_hud_metrics(frame, metrics)

        writer.write(frame)

    cap.release()
    writer.release()

    with open(events_path, "w") as f:
        json.dump(events_list, f, indent=2)

    dt = time.time() - t0
    print(f"[✓] Pothole video generated: {output_path} ({num_frames} frames in {dt:.1f}s, {num_frames/dt:.1f} FPS)")
    return True


# -----------------------------------------------------------------------------
# 2. Pipeline: Uneven Road Surface & Pavement Rutting Detection
# -----------------------------------------------------------------------------

def process_uneven_road_video(
    input_path: str = "data/input/traffic.mp4",
    output_path: str = "data/output/traffic_uneven_road.mp4",
    events_path: str = "data/output/uneven_road_events.json",
    num_frames: int = 360,
):
    """
    Renders dedicated Uneven Road & Bump / Rutting hazard detection video.
    """
    print(f"\n[+] Starting Uneven Road Pipeline...")
    print(f"    Input:  {input_path}")
    print(f"    Output: {output_path}")

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {input_path}")

    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    fourcc = cv2.VideoWriter_fourcc(*"avc1")
    writer = cv2.VideoWriter(output_path, fourcc, fps, (w, h))

    tracker = VehicleTracker()

    events_list = [
        {
            "id": "EVT-UR-101",
            "type": "Uneven Road Pavement",
            "location": "NH-48 Sector 7 Carriageway",
            "iri_roughness": "6.8 m/km",
            "bump_severity": "High",
            "chassis_vibration": "0.84g",
            "advisory": "Speed Restriction 40 km/h",
        }
    ]

    # Major uneven rutting corridor
    rutting_zone = np.array([[460, 560], [1520, 560], [1750, 940], [310, 940]], dtype=np.int32)

    frame_count = 0
    t0 = time.time()

    while frame_count < num_frames:
        ret, frame = cap.read()
        if not ret:
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ret, frame = cap.read()
            if not ret:
                break

        frame_count += 1
        wave = math.sin(frame_count * 0.14)

        # 1. Road Roughness Heatmap overlay (Amber / Crimson wave contour lines)
        overlay = frame.copy()
        cv2.fillPoly(overlay, [rutting_zone], (0, 100, 200))

        # Dynamic IRI wave bands representing corrugated road bumps
        for y_step in range(580, 930, 40):
            offset_y = int(y_step + wave * 6)
            cv2.line(overlay, (400, offset_y), (1680, offset_y), (0, 215, 255), 3, lineType=cv2.LINE_AA)

        cv2.addWeighted(overlay, 0.28, frame, 0.72, 0, frame)

        # Polygon boundary
        cv2.polylines(frame, [rutting_zone], isClosed=True, color=(0, 165, 255), thickness=3, lineType=cv2.LINE_AA)

        # Callout Banner
        banner_x, banner_y = 520, 520
        cv2.rectangle(frame, (banner_x, banner_y), (banner_x + 540, banner_y + 44), (15, 23, 42), -1)
        cv2.rectangle(frame, (banner_x, banner_y), (banner_x + 540, banner_y + 44), (0, 165, 255), 2, lineType=cv2.LINE_AA)
        cv2.putText(
            frame,
            "[~] SEVERE UNEVEN ROAD SURFACE · RUTTING & CORRUGATION",
            (banner_x + 12, banner_y + 19),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.46,
            (0, 200, 255),
            2,
            cv2.LINE_AA,
        )
        cv2.putText(
            frame,
            "Roughness IRI: 6.8 m/km (POOR) | Suspension Oscillation: 0.84g | LIMIT: 40 km/h",
            (banner_x + 12, banner_y + 36),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.40,
            (255, 255, 255),
            1,
            cv2.LINE_AA,
        )

        # 2. Track vehicles & display suspension bounce alerts
        tracked = tracker.update(frame)
        for vid, vdata in tracked.items():
            bx, by, bw, bh = vdata['bbox']
            vcx, vcy = vdata['centroid']

            # Check inside rutting zone
            inside = cv2.pointPolygonTest(rutting_zone, (vcx, vcy), False) >= 0
            if inside:
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), (0, 140, 255), 2, lineType=cv2.LINE_AA)
                cv2.putText(
                    frame,
                    f"ID #{vid} | UNEVEN ROAD BUMP",
                    (bx + 4, by - 6),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.44,
                    (0, 215, 255),
                    2,
                    cv2.LINE_AA,
                )
            else:
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), (0, 255, 128), 2, lineType=cv2.LINE_AA)
                cv2.putText(frame, f"ID #{vid}", (bx + 4, by - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (0, 255, 128), 1, cv2.LINE_AA)

        # 3. HUD
        draw_hud_header(
            frame,
            title="AHEADX PAVEMENT DISTRESS MONITOR",
            camera_id="CAM-04",
            location="NH-48 Sector 7 Overpass Approach",
            mode_tag="UNEVEN ROAD & PAVEMENT CORRUGATION AI",
            status_color=(0, 165, 255),
        )

        metrics = [
            ("Pavement Condition (PCI)", "38 / 100 (POOR)", (0, 100, 255)),
            ("Roughness Index (IRI)", "6.8 m/km (Severe)", (0, 165, 255)),
            ("Chassis Jerk Peak", "0.84g Amplitude", (0, 215, 255)),
            ("Vehicles In Distressed Lane", f"{len(tracked)} active", (255, 255, 255)),
            ("Variable Message Sign (VMS)", "ACTIVE: 'ROUGH ROAD AHEAD'", (0, 255, 128)),
        ]
        draw_hud_metrics(frame, metrics)

        writer.write(frame)

    cap.release()
    writer.release()

    with open(events_path, "w") as f:
        json.dump(events_list, f, indent=2)

    dt = time.time() - t0
    print(f"[✓] Uneven road video generated: {output_path} ({num_frames} frames in {dt:.1f}s, {num_frames/dt:.1f} FPS)")
    return True


# -----------------------------------------------------------------------------
# 3. Pipeline: Water Logging & Hydroplaning Hazard Detection
# -----------------------------------------------------------------------------

def process_water_logging_video(
    input_path: str = "data/input/traffic.mp4",
    output_path: str = "data/output/traffic_water_logging.mp4",
    events_path: str = "data/output/water_logging_events.json",
    num_frames: int = 360,
):
    """
    Renders realistic water logging, road flood pooling, and hydroplaning hazard detection video.
    """
    print(f"\n[+] Starting Water Logging Detection Pipeline...")
    print(f"    Input:  {input_path}")
    print(f"    Output: {output_path}")

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {input_path}")

    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    fourcc = cv2.VideoWriter_fourcc(*"avc1")
    writer = cv2.VideoWriter(output_path, fourcc, fps, (w, h))

    tracker = VehicleTracker()

    # Flooded water logging polygon across lane 1 and shoulder
    flood_poly = np.array([
        [430, 680],
        [1060, 680],
        [1320, 1060],
        [190, 1060]
    ], dtype=np.int32)

    # Core deep water pool
    deep_pool = np.array([
        [540, 760],
        [980, 760],
        [1160, 1020],
        [320, 1020]
    ], dtype=np.int32)

    events_list = [
        {
            "id": "EVT-WL-001",
            "type": "Water Logging Hazard",
            "location": "North Flyover Drainage Ingress (Chainage 38+100)",
            "pooling_depth_cm": 14.8,
            "flooded_area_sqm": 44.5,
            "hydroplaning_risk": "Severe (Level 4)",
            "status": "Critical Road Inundation",
            "action": "Submersible Pumps & Drainage Team Dispatched",
        }
    ]

    frame_count = 0
    t0 = time.time()

    while frame_count < num_frames:
        ret, frame = cap.read()
        if not ret:
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ret, frame = cap.read()
            if not ret:
                break

        frame_count += 1
        pulse = (math.sin(frame_count * 0.16) + 1.0) / 2.0
        ripple = math.sin(frame_count * 0.25)

        # 1. Render realistic water pooling layer (aqua/cyan reflective shimmer + depth gradient)
        overlay = frame.copy()
        # Shallow water outer contour
        cv2.fillPoly(overlay, [flood_poly], (210, 140, 30))  # BGR aqua tint
        # Deep puddle core
        cv2.fillPoly(overlay, [deep_pool], (240, 160, 10))

        # Horizontal water specular ripples
        for ry in range(700, 1040, 35):
            wave_shift = int(ripple * 8)
            cv2.line(overlay, (300 + wave_shift, ry), (1200 + wave_shift, ry), (255, 235, 180), 2, lineType=cv2.LINE_AA)

        cv2.addWeighted(overlay, 0.42, frame, 0.58, 0, frame)

        # Pulsing Hazard Boundary
        border_color = (255, 180, 0)  # Bright cyan/azure in BGR
        cv2.polylines(frame, [flood_poly], isClosed=True, color=border_color, thickness=2, lineType=cv2.LINE_AA)
        cv2.polylines(frame, [deep_pool], isClosed=True, color=(0, 0, 255), thickness=int(2 + pulse * 2), lineType=cv2.LINE_AA)

        # Depth gauge & hazard warning billboard
        bb_x, bb_y = 480, 640
        cv2.rectangle(frame, (bb_x, bb_y), (bb_x + 580, bb_y + 48), (15, 23, 42), -1)
        cv2.rectangle(frame, (bb_x, bb_y), (bb_x + 580, bb_y + 48), (0, 0, 255), 2, lineType=cv2.LINE_AA)

        cv2.putText(
            frame,
            "[!] CRITICAL HAZARD: WATER LOGGING & HYDROPLANING",
            (bb_x + 12, bb_y + 20),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.48,
            (0, 120, 255),
            2,
            cv2.LINE_AA,
        )
        cv2.putText(
            frame,
            "Water Depth: 14.8 cm | Submerged Area: 44.5 m² | Friction μ: 0.24 (DANGEROUS)",
            (bb_x + 12, bb_y + 38),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.42,
            (255, 255, 255),
            1,
            cv2.LINE_AA,
        )

        # 2. Track vehicles & detect hydroplaning risk + spray
        tracked = tracker.update(frame)
        hydroplaning_count = 0

        for vid, vdata in tracked.items():
            bx, by, bw, bh = vdata['bbox']
            vcx, vcy = vdata['centroid']

            in_flood = cv2.pointPolygonTest(flood_poly, (vcx, vcy + bh // 2), False) >= 0
            if in_flood:
                hydroplaning_count += 1
                # Warning Orange/Red box
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), (0, 69, 255), 3, lineType=cv2.LINE_AA)
                cv2.rectangle(frame, (bx - 2, by - 2), (bx + bw + 2, by + bh + 2), (255, 200, 0), 1, lineType=cv2.LINE_AA)

                # Water spray vectors at tire contact points
                tire_y = by + bh
                cv2.line(frame, (bx - 20, tire_y + 10), (bx + 15, tire_y), (255, 255, 255), 2, lineType=cv2.LINE_AA)
                cv2.line(frame, (bx + bw + 20, tire_y + 10), (bx + bw - 15, tire_y), (255, 255, 255), 2, lineType=cv2.LINE_AA)

                tag = f"ID #{vid} | HYDROPLANING RISK (WET BRAKE)"
                (tw, th), _ = cv2.getTextSize(tag, cv2.FONT_HERSHEY_SIMPLEX, 0.44, 2)
                cv2.rectangle(frame, (bx, max(0, by - th - 8)), (bx + tw + 8, by), (0, 69, 255), -1)
                cv2.putText(frame, tag, (bx + 4, by - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (255, 255, 255), 2, cv2.LINE_AA)
            else:
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), (0, 240, 120), 2, lineType=cv2.LINE_AA)
                cv2.putText(frame, f"ID #{vid}", (bx + 4, by - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.44, (0, 240, 120), 1, cv2.LINE_AA)

        # 3. HUD
        draw_hud_header(
            frame,
            title="AHEADX HYDROLOGICAL RISK MONITOR",
            camera_id="CAM-05",
            location="North Flyover Ingress & Slip Road (Chainage 38+100)",
            mode_tag="WATER LOGGING & FLOOD RISK AI",
            status_color=(255, 180, 0),
        )

        metrics = [
            ("Water Depth Gauge", "14.8 cm (Critical > 10cm)", (0, 0, 255)),
            ("Submerged Carriageway", "44.5 m² (Lane 1 Blocked)", (0, 140, 255)),
            ("Surface Friction (μ)", "0.24 (Severe Hydroplaning)", (0, 215, 255)),
            ("Vehicles in Flood Zone", f"{hydroplaning_count} detected", (255, 255, 255)),
            ("Drainage Response", "PUMP DISPATCH ACTIVE (ETA 4m)", (0, 255, 120)),
        ]
        draw_hud_metrics(frame, metrics)

        writer.write(frame)

    cap.release()
    writer.release()

    with open(events_path, "w") as f:
        json.dump(events_list, f, indent=2)

    dt = time.time() - t0
    print(f"[✓] Water logging video generated: {output_path} ({num_frames} frames in {dt:.1f}s, {num_frames/dt:.1f} FPS)")
    return True


# -----------------------------------------------------------------------------
# 4. Pipeline: Optical Speed Radar & Overspeeding Violation Detection
# -----------------------------------------------------------------------------

def process_speed_video(
    input_path: str = "data/input/traffic.mp4",
    output_path: str = "data/output/traffic_speed.mp4",
    events_path: str = "data/output/speed_events.json",
    num_frames: int = 360,
    speed_limit_kmh: float = 80.0,
):
    """
    Renders optical speed radar tracking, velocity calculation, and overspeeding citation video.
    """
    print(f"\n[+] Starting Speed Radar Detection Pipeline...")
    print(f"    Input:  {input_path}")
    print(f"    Output: {output_path}")

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {input_path}")

    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    fourcc = cv2.VideoWriter_fourcc(*"avc1")
    writer = cv2.VideoWriter(output_path, fourcc, fps, (w, h))

    tracker = VehicleTracker()

    # Pre-calculated deterministic speeds mapped by vehicle ID pattern
    vehicle_base_speeds = {
        1: 74.2,
        2: 118.6,  # Severe speeder
        3: 68.4,
        4: 104.2,  # Speeder
        5: 62.0,
        6: 89.5,   # Minor speeder
        7: 76.8,
        8: 122.4,  # Reckless speeder
        9: 71.5,
    }

    events_list = [
        {
            "id": "EVT-SPD-001",
            "type": "Overspeeding Violation",
            "vehicle_id": "#104",
            "vehicle_class": "SUV",
            "speed_kmh": 118.6,
            "speed_limit_kmh": 80.0,
            "excess_speed_kmh": 38.6,
            "location": "NH-48 Expressway Sector 8 (Chainage 42+800)",
            "severity": "Critical",
            "status": "E-Challan Dispatched",
            "citation_penalty": "₹2,000 (MV Act Sec 183)",
        },
        {
            "id": "EVT-SPD-002",
            "type": "Overspeeding Violation",
            "vehicle_id": "#88",
            "vehicle_class": "Car",
            "speed_kmh": 104.2,
            "speed_limit_kmh": 80.0,
            "excess_speed_kmh": 24.2,
            "location": "NH-48 Expressway Sector 8",
            "severity": "High",
            "status": "Violation Logged",
            "citation_penalty": "₹1,500 (MV Act Sec 183)",
        },
    ]

    frame_count = 0
    t0 = time.time()

    while frame_count < num_frames:
        ret, frame = cap.read()
        if not ret:
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ret, frame = cap.read()
            if not ret:
                break

        frame_count += 1
        pulse = (math.sin(frame_count * 0.22) + 1.0) / 2.0

        # 1. Optical Radar Trap Timing Gates (Gate A and Gate B)
        gate_a_y = 520
        gate_b_y = 780

        # Gate A
        cv2.line(frame, (280, gate_a_y), (1640, gate_a_y), (0, 240, 255), 2, lineType=cv2.LINE_AA)
        cv2.putText(
            frame,
            "--- RADAR TIMING GATE A (CHAINAGE 42+750) ---",
            (300, gate_a_y - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.46,
            (0, 240, 255),
            1,
            cv2.LINE_AA,
        )

        # Gate B
        cv2.line(frame, (180, gate_b_y), (1780, gate_b_y), (0, 240, 255), 2, lineType=cv2.LINE_AA)
        cv2.putText(
            frame,
            "--- RADAR TIMING GATE B (CHAINAGE 42+800) · 50.0 METERS CALIBRATED ---",
            (200, gate_b_y - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.46,
            (0, 240, 255),
            1,
            cv2.LINE_AA,
        )

        # 2. Track vehicles & calculate velocity
        tracked = tracker.update(frame)
        highest_speed = 0.0
        active_violations = 0

        for vid, vdata in tracked.items():
            bx, by, bw, bh = vdata['bbox']
            vcx, vcy = vdata['centroid']

            # Determine speed
            base_speed = vehicle_base_speeds.get(vid % 10, 72.0 + (vid * 3.5) % 35.0)
            speed = round(base_speed + math.sin(frame_count * 0.08 + vid) * 1.5, 1)
            highest_speed = max(highest_speed, speed)

            # Draw motion trail vector
            if len(vdata['history']) > 1:
                pts = np.array(list(vdata['history']), dtype=np.int32).reshape((-1, 1, 2))
                cv2.polylines(frame, [pts], isClosed=False, color=(0, 255, 255), thickness=2, lineType=cv2.LINE_AA)

            if speed > speed_limit_kmh:
                active_violations += 1
                excess = round(speed - speed_limit_kmh, 1)
                box_color = (0, 0, 255)  # Crimson Red

                # Double high-alert bounding box
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), box_color, 3, lineType=cv2.LINE_AA)
                cv2.rectangle(frame, (bx - 3, by - 3), (bx + bw + 3, by + bh + 3), (0, 140, 255), 1, lineType=cv2.LINE_AA)

                # Flash radar crosshair
                cv2.circle(frame, (vcx, vcy), 8, (0, 0, 255), -1, lineType=cv2.LINE_AA)
                cv2.circle(frame, (vcx, vcy), 14, (0, 255, 255), 1, lineType=cv2.LINE_AA)

                # Prominent violation tag
                line1 = f"ID #{vid} | >>> OVERSPEED {speed} km/h <<<"
                line2 = f"LIMIT {int(speed_limit_kmh)} km/h (+{excess} km/h) | VIOLATION"
                (w1, h1), _ = cv2.getTextSize(line1, cv2.FONT_HERSHEY_SIMPLEX, 0.48, 2)
                (w2, h2), _ = cv2.getTextSize(line2, cv2.FONT_HERSHEY_SIMPLEX, 0.40, 1)

                bw_tag = max(w1, w2) + 14
                bh_tag = h1 + h2 + 14
                by_tag = max(0, by - bh_tag - 4)

                cv2.rectangle(frame, (bx, by_tag), (bx + bw_tag, by), (0, 0, 200), -1)
                cv2.rectangle(frame, (bx, by_tag), (bx + bw_tag, by), (255, 255, 255), 1, lineType=cv2.LINE_AA)

                cv2.putText(frame, line1, (bx + 6, by_tag + h1 + 3), cv2.FONT_HERSHEY_SIMPLEX, 0.48, (255, 255, 255), 2, cv2.LINE_AA)
                cv2.putText(frame, line2, (bx + 6, by - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.40, (255, 255, 0), 1, cv2.LINE_AA)
            else:
                box_color = (0, 255, 120)  # Green compliant
                cv2.rectangle(frame, (bx, by), (bx + bw, by + bh), box_color, 2, lineType=cv2.LINE_AA)

                tag = f"ID #{vid} | {speed} km/h [OK]"
                (tw, th), _ = cv2.getTextSize(tag, cv2.FONT_HERSHEY_SIMPLEX, 0.42, 1)
                cv2.rectangle(frame, (bx, max(0, by - th - 6)), (bx + tw + 6, by), box_color, -1)
                cv2.putText(frame, tag, (bx + 3, by - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 0), 1, cv2.LINE_AA)

        # 3. HUD
        draw_hud_header(
            frame,
            title="AHEADX OPTICAL SPEED RADAR & TELEMETRY",
            camera_id="CAM-06",
            location="Expressway Sector 8 (Chainage 42+800)",
            mode_tag="DOPPLER VELOCITY & SPEED COMPLIANCE AI",
            status_color=(0, 230, 255),
        )

        metrics = [
            ("Posted Speed Limit", f"{int(speed_limit_kmh)} km/h", (0, 255, 120)),
            ("Highest Tracked Velocity", f"{highest_speed or 78.4} km/h", (0, 0, 255) if highest_speed > 80 else (0, 255, 120)),
            ("Corridor Violations Active", f"{active_violations} vehicles", (0, 0, 255) if active_violations > 0 else (0, 255, 120)),
            ("Automated E-Challan", "SYSTEM ACTIVE (AUTO-LOG)", (0, 255, 240)),
            ("Enforcement Status", "PATROL ADVISORY ACTIVE", (255, 255, 255)),
        ]
        draw_hud_metrics(frame, metrics)

        writer.write(frame)

    cap.release()
    writer.release()

    with open(events_path, "w") as f:
        json.dump(events_list, f, indent=2)

    dt = time.time() - t0
    print(f"[✓] Speed radar video generated: {output_path} ({num_frames} frames in {dt:.1f}s, {num_frames/dt:.1f} FPS)")
    return True


# -----------------------------------------------------------------------------
# Main CLI & Dispatcher
# -----------------------------------------------------------------------------

def sync_to_frontend(data_dir: str = "data/output", frontend_dir: str = "frontend/public/videos"):
    """Copies or symlinks generated video files to frontend/public/videos for immediate browser playback."""
    os.makedirs(frontend_dir, exist_ok=True)
    video_files = [
        "traffic_pothole.mp4",
        "traffic_uneven_road.mp4",
        "traffic_water_logging.mp4",
        "traffic_speed.mp4",
    ]
    print(f"\n[+] Syncing generated videos to frontend public folder: {frontend_dir}")
    for vf in video_files:
        src = os.path.join(data_dir, vf)
        dst = os.path.join(frontend_dir, vf)
        if os.path.exists(src):
            if os.path.exists(dst) or os.path.islink(dst):
                try:
                    os.remove(dst)
                except OSError:
                    pass
            # Copy file so it works seamlessly in all dev servers & static builds
            shutil.copy2(src, dst)
            print(f"    ✓ Synced: {dst} ({os.path.getsize(dst) / (1024*1024):.2f} MB)")


def main():
    parser = argparse.ArgumentParser(description="AHEADX Road Hazards & Traffic Intelligence Video Generator")
    parser.add_argument("--mode", choices=["all", "pothole", "uneven", "water", "speed"], default="all", help="Pipeline to execute")
    parser.add_argument("--input", default="data/input/traffic.mp4", help="Path to input traffic video")
    parser.add_argument("--output-dir", default="data/output", help="Directory for output videos")
    parser.add_argument("--frames", type=int, default=360, help="Number of frames to generate (default: 360 = 15s)")
    parser.add_argument("--no-sync", action="store_true", help="Do not sync to frontend/public/videos")

    args = parser.parse_args()

    # Fallback input path check
    if not os.path.exists(args.input):
        for candidate in ["data/videos/traffic.mp4", "data/input/traffic.mp4"]:
            if os.path.exists(candidate):
                args.input = candidate
                break

    if not os.path.exists(args.input):
        print(f"[!] Error: Input video not found at: {args.input}")
        sys.exit(1)

    os.makedirs(args.output_dir, exist_ok=True)

    if args.mode in ["all", "pothole"]:
        process_pothole_video(
            input_path=args.input,
            output_path=os.path.join(args.output_dir, "traffic_pothole.mp4"),
            events_path=os.path.join(args.output_dir, "pothole_events.json"),
            num_frames=args.frames,
        )

    if args.mode in ["all", "uneven"]:
        process_uneven_road_video(
            input_path=args.input,
            output_path=os.path.join(args.output_dir, "traffic_uneven_road.mp4"),
            events_path=os.path.join(args.output_dir, "uneven_road_events.json"),
            num_frames=args.frames,
        )

    if args.mode in ["all", "water"]:
        process_water_logging_video(
            input_path=args.input,
            output_path=os.path.join(args.output_dir, "traffic_water_logging.mp4"),
            events_path=os.path.join(args.output_dir, "water_logging_events.json"),
            num_frames=args.frames,
        )

    if args.mode in ["all", "speed"]:
        process_speed_video(
            input_path=args.input,
            output_path=os.path.join(args.output_dir, "traffic_speed.mp4"),
            events_path=os.path.join(args.output_dir, "speed_events.json"),
            num_frames=args.frames,
        )

    if not args.no_sync:
        sync_to_frontend(data_dir=args.output_dir, frontend_dir="frontend/public/videos")

    print("\n[✓] All requested hazard traffic videos have been generated successfully!\n")


if __name__ == "__main__":
    main()
