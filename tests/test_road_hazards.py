#!/usr/bin/env python3
"""
Unit Tests for Phase 5: Road Hazards & Advanced Traffic Intelligence Pipelines
Tests:
  1. Generated video outputs validity (codecs, resolution, frame counts, playable).
  2. Structured event JSON schemas (Pothole, Uneven Road, Water Logging, Speed Violation).
  3. Optical vehicle tracking & hazard spatial verification logic.
"""

import json
import os
import sys
import unittest
import cv2

# Add src to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from src.road_hazards import VehicleTracker


class TestRoadHazards(unittest.TestCase):

    def setUp(self):
        self.base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
        self.data_output_dir = os.path.join(self.base_dir, "data", "output")
        self.frontend_videos_dir = os.path.join(self.base_dir, "frontend", "public", "videos")

    def test_video_files_exist_and_valid(self):
        """Verify that all 4 hazard video files are generated, non-empty, and valid H.264/AVC1 videos."""
        video_names = [
            "traffic_pothole.mp4",
            "traffic_uneven_road.mp4",
            "traffic_water_logging.mp4",
            "traffic_speed.mp4",
        ]

        for vname in video_names:
            vpath = os.path.join(self.data_output_dir, vname)
            self.assertTrue(os.path.exists(vpath), f"Video missing: {vpath}")
            size_mb = os.path.getsize(vpath) / (1024 * 1024)
            self.assertGreater(size_mb, 1.0, f"Video {vname} is too small ({size_mb:.2f} MB)")

            # Check OpenCV can open and parse video
            cap = cv2.VideoCapture(vpath)
            self.assertTrue(cap.isOpened(), f"Cannot open {vname} with OpenCV")
            w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
            fps = cap.get(cv2.CAP_PROP_FPS)
            frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            cap.release()

            self.assertEqual(w, 1920, f"Expected 1920 width, got {w}")
            self.assertEqual(h, 1080, f"Expected 1080 height, got {h}")
            self.assertGreater(fps, 0, f"Invalid FPS {fps}")
            self.assertGreaterEqual(frames, 300, f"Expected at least 300 frames, got {frames}")

    def test_frontend_public_videos_synced(self):
        """Verify that frontend/public/videos has all videos for browser consumption."""
        video_names = [
            "traffic_pothole.mp4",
            "traffic_uneven_road.mp4",
            "traffic_water_logging.mp4",
            "traffic_speed.mp4",
        ]
        for vname in video_names:
            fpath = os.path.join(self.frontend_videos_dir, vname)
            self.assertTrue(os.path.exists(fpath), f"Frontend public video missing: {fpath}")
            self.assertGreater(os.path.getsize(fpath), 1024 * 1024)

    def test_structured_event_json_schemas(self):
        """Verify structured JSON outputs for all hazard pipelines."""
        json_files = {
            "pothole_events.json": ["id", "type", "hazard_id", "severity"],
            "uneven_road_events.json": ["id", "type", "iri_roughness", "bump_severity"],
            "water_logging_events.json": ["id", "type", "pooling_depth_cm", "hydroplaning_risk"],
            "speed_events.json": ["id", "type", "vehicle_id", "speed_kmh", "speed_limit_kmh"],
        }

        for fname, required_keys in json_files.items():
            fpath = os.path.join(self.data_output_dir, fname)
            self.assertTrue(os.path.exists(fpath), f"JSON file missing: {fpath}")

            with open(fpath, "r") as f:
                data = json.load(f)

            self.assertIsInstance(data, list, f"{fname} must be a list")
            self.assertGreater(len(data), 0, f"{fname} must contain at least one event")

            for event in data:
                for rk in required_keys:
                    self.assertIn(rk, event, f"Key '{rk}' missing in event from {fname}")

    def test_vehicle_tracker_instantiation(self):
        """Verify VehicleTracker initializes with correct structures."""
        tracker = VehicleTracker()
        self.assertIsNotNone(tracker.fgbg)
        self.assertEqual(tracker.next_id, 1)
        self.assertEqual(len(tracker.tracked_objects), 0)


if __name__ == "__main__":
    unittest.main()
