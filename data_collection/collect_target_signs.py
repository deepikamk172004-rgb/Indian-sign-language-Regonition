import argparse
from datetime import datetime
import time
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data" / "web_signs"
LABELS = ("HELLO", "STOP", "RECEIVE", "OTHER")
SEQUENCE_LENGTH = 30
FEATURES_PER_HAND = 63
FEATURE_SIZE = FEATURES_PER_HAND * 2
INSTRUCTIONS = {
    "HELLO": "Wave one open hand side to side",
    "STOP": "Hold one open palm facing the camera",
    "RECEIVE": "Move both palms up and inward",
    "OTHER": "Show no sign or a different hand pose",
}


def frame_features(hands):
    slots = np.zeros(FEATURE_SIZE, dtype=np.float32)
    ordered_hands = sorted(hands, key=lambda hand: hand[0].x)
    for slot, hand in enumerate(ordered_hands[:2]):
        points = np.asarray([[point.x, point.y, point.z] for point in hand], dtype=np.float32)
        slots[slot * FEATURES_PER_HAND:(slot + 1) * FEATURES_PER_HAND] = points.reshape(-1)
    return slots


def normalize_sequence(sequence):
    sequence = np.asarray(sequence, dtype=np.float32)
    valid_frames = [frame for frame in sequence if np.any(frame)]
    if not valid_frames:
        return sequence

    first_frame = valid_frames[0].reshape(2, 21, 3)
    active_hands = [hand for hand in first_frame if np.any(hand)]
    wrists = np.asarray([hand[0] for hand in active_hands])
    origin = wrists.mean(axis=0)
    palm_widths = [
        np.linalg.norm(hand[5] - hand[17])
        for hand in active_hands
        if np.linalg.norm(hand[5] - hand[17]) > 0.01
    ]
    scale = float(np.mean(palm_widths)) if palm_widths else 0.1
    scale = max(scale, 0.05)

    normalized = sequence.reshape(-1, 2, 21, 3).copy()
    for frame in normalized:
        for hand in frame:
            if np.any(hand):
                hand[:] = (hand - origin) / scale
    return normalized.reshape(-1, FEATURE_SIZE)


def run_collection(samples_per_sign=30, camera_index=0):
    if samples_per_sign < 2:
        raise ValueError("Record at least two sequences per sign.")

    capture = cv2.VideoCapture(camera_index)
    capture.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    capture.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    if not capture.isOpened():
        raise RuntimeError(f"Cannot open webcam index {camera_index}.")

    hands_api = mp.solutions.hands
    selected_label = LABELS[0]
    session_id = datetime.now().strftime("%Y%m%d_%H%M%S")
    session_counts = {label: 0 for label in LABELS}
    saved_counts = {
        label: len(list((DATA_DIR / label).glob("*.npy")))
        for label in LABELS
    }

    print("Record one complete motion or held pose per sample.")
    print("Keys: 1=HELLO, 2=STOP, 3=RECEIVE, 4=OTHER, SPACE=record, Q=quit.")
    print("Only normalized hand landmarks are saved; no video is written.")
    print("Use varied starts, speed, distance, and position for each sign.")

    try:
        with hands_api.Hands(
            static_image_mode=False,
            max_num_hands=2,
            model_complexity=1,
            min_detection_confidence=0.65,
            min_tracking_confidence=0.6,
        ) as detector:
            while True:
                ok, frame = capture.read()
                if not ok:
                    raise RuntimeError("Could not read a frame from the webcam.")

                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                result = detector.process(rgb)
                detected = result.multi_hand_landmarks or []
                preview = cv2.flip(frame, 1)
                cv2.putText(preview, f"{selected_label}: {INSTRUCTIONS[selected_label]}", (12, 30),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.58, (0, 255, 255), 2)
                cv2.putText(preview, f"Session {session_counts[selected_label]}/{samples_per_sign} | Total {saved_counts[selected_label]}", (12, 60),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.58, (0, 255, 0), 2)
                cv2.putText(preview, "1 HELLO | 2 STOP | 3 RECEIVE | 4 OTHER | SPACE record | Q quit", (12, 90),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.48, (255, 255, 255), 1)
                cv2.imshow("Sign Sequence Collector", preview)
                key = cv2.waitKey(1) & 0xFF

                if key == ord("q"):
                    break
                if key in (ord("1"), ord("2"), ord("3"), ord("4")):
                    selected_label = LABELS[key - ord("1")]
                if key != ord(" "):
                    continue
                if session_counts[selected_label] >= samples_per_sign:
                    print(f"{selected_label} already has {samples_per_sign} samples in this session.")
                    continue

                sequence = []
                hand_frame_count = 0
                for frame_index in range(SEQUENCE_LENGTH):
                    ok, frame = capture.read()
                    if not ok:
                        raise RuntimeError("Camera stopped while recording a sequence.")
                    result = detector.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                    frame_hands = result.multi_hand_landmarks or []
                    if frame_hands:
                        hand_frame_count += 1
                    sequence.append(frame_features([hand.landmark for hand in frame_hands]))

                    preview = cv2.flip(frame, 1)
                    cv2.putText(preview, f"{selected_label}: {frame_index + 1}/{SEQUENCE_LENGTH}",
                                (12, 32), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
                    cv2.imshow("Sign Sequence Collector", preview)
                    cv2.waitKey(1)

                minimum_frames = 20 if selected_label == "RECEIVE" else 10
                if hand_frame_count < minimum_frames:
                    print(f"Discarded {selected_label}: hand detected in only {hand_frame_count} frames.")
                    continue
                try:
                    sample = normalize_sequence(sequence)
                except ValueError as exc:
                    print(f"Discarded {selected_label}: {exc}")
                    continue

                label_dir = DATA_DIR / selected_label
                label_dir.mkdir(parents=True, exist_ok=True)
                sample_path = label_dir / f"{session_id}_{session_counts[selected_label]:04d}.npy"
                np.save(sample_path, sample)
                session_counts[selected_label] += 1
                saved_counts[selected_label] += 1
                print(f"Saved {selected_label}: {session_counts[selected_label]}/{samples_per_sign} this session")
                time.sleep(0.25)
    finally:
        capture.release()
        cv2.destroyAllWindows()

    print("Saved samples:", saved_counts)
    print(f"Training data path: {DATA_DIR}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Collect HELLO, STOP, RECEIVE, and OTHER training sequences.")
    parser.add_argument("--samples", type=int, default=30, help="Sequences to collect per sign (default: 30)")
    parser.add_argument("--camera", type=int, default=0, help="Webcam index (default: 0)")
    args = parser.parse_args()
    run_collection(args.samples, args.camera)
