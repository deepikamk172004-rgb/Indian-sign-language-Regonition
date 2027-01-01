import os
import cv2
import time
import numpy as np
from pathlib import Path
import config
from vision.landmark_extractor import LandmarkExtractor
from vision.visualizer import Visualizer

def run_data_collection(num_sequences=25, sequence_length=config.SEQUENCE_LENGTH):
    """
    Records sign keypoint sequences from webcam.
    Organizes data as:
    data/
      HELLO/
        0.npy, 1.npy, ...
      THANK_YOU/
        0.npy, ...
    """
    extractor = LandmarkExtractor()
    visualizer = Visualizer()
    cap = cv2.VideoCapture(config.CAMERA_INDEX)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, config.FRAME_WIDTH)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, config.FRAME_HEIGHT)

    if not cap.isOpened():
        print(f"[Error] Cannot open webcam at index {config.CAMERA_INDEX}")
        return

    print("=========================================================")
    print("  Sign Language Data Collector (MediaPipe Holistic)")
    print("=========================================================")
    print(f"Target Signs: {', '.join(config.SIGN_ACTIONS)}")
    print("Press SPACE to start recording a sign class.")
    print("Press 'q' at any time to exit.")
    print("=========================================================")

    for action in config.SIGN_ACTIONS:
        action_dir = config.DATA_DIR / action
        action_dir.mkdir(parents=True, exist_ok=True)
        
        # Countdown before starting this sign
        print(f"\n---> Ready to record gesture: [{action}]")
        print("Prepare your position. Press SPACE to begin countdown, or 's' to skip.")

        waiting_for_user = True
        while waiting_for_user:
            ret, frame = cap.read()
            if not ret:
                break
            frame = cv2.flip(frame, 1)
            cv2.putText(frame, f"Next Sign: {action}", (20, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 255), 2)
            cv2.putText(frame, "Press SPACE to start, 's' to skip, 'q' to quit", (20, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (200, 200, 200), 2)
            cv2.imshow("Data Collector", frame)
            
            key = cv2.waitKey(1) & 0xFF
            if key == ord(' '):
                waiting_for_user = False
            elif key == ord('s'):
                print(f"Skipped {action}")
                break
            elif key == ord('q'):
                cap.release()
                cv2.destroyAllWindows()
                return

        if key == ord('s'):
            continue

        # Countdown: 3, 2, 1
        for count in range(3, 0, -1):
            start_t = time.time()
            while time.time() - start_t < 1.0:
                ret, frame = cap.read()
                frame = cv2.flip(frame, 1)
                cv2.putText(frame, f"Starting in: {count}", (220, 240), cv2.FONT_HERSHEY_SIMPLEX, 2, (0, 0, 255), 3)
                cv2.imshow("Data Collector", frame)
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    cap.release()
                    cv2.destroyAllWindows()
                    return

        # Record sequences
        for seq_idx in range(num_sequences):
            sequence_frames = []
            
            for frame_idx in range(sequence_length):
                ret, frame = cap.read()
                if not ret:
                    break
                frame = cv2.flip(frame, 1)
                
                # Extract keypoints
                features, results = extractor.process_frame(frame)
                sequence_frames.append(features)

                # Draw skeleton
                frame = visualizer.draw_landmarks(frame, results)
                
                # Overlay status
                cv2.putText(
                    frame, f"Recording [{action}] | Sample {seq_idx + 1}/{num_sequences} | Frame {frame_idx + 1}/{sequence_length}",
                    (15, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 0, 255), 2
                )
                cv2.imshow("Data Collector", frame)
                
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    cap.release()
                    cv2.destroyAllWindows()
                    return

            # Save sequence to disk
            npy_path = action_dir / f"{seq_idx}.npy"
            np.save(str(npy_path), np.array(sequence_frames))
            print(f"  Saved sequence {seq_idx + 1}/{num_sequences} for [{action}]")
            
            # Short inter-sample pause (0.5s)
            time.sleep(0.4)

    cap.release()
    cv2.destroyAllWindows()
    print("\nDataset collection complete! Data saved to:", config.DATA_DIR)

if __name__ == "__main__":
    run_data_collection()
