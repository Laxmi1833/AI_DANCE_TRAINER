import cv2
import numpy as np
import math
from mediapipe.python.solutions import pose as mp_pose

pose = mp_pose.Pose()

def calculate_angle(a, b, c):
    angle = math.degrees(
        math.atan2(c.y - b.y, c.x - b.x) -
        math.atan2(a.y - b.y, a.x - b.x)
    )
    return abs(angle)

def extract_sequence(video_path, save_path):
    cap = cv2.VideoCapture(video_path)
    sequence = []

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            break

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose.process(rgb)

        if results.pose_landmarks:
            landmarks = results.pose_landmarks.landmark

            r_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]
            r_elbow = landmarks[mp_pose.PoseLandmark.RIGHT_ELBOW]
            r_wrist = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST]

            l_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
            l_elbow = landmarks[mp_pose.PoseLandmark.LEFT_ELBOW]
            l_wrist = landmarks[mp_pose.PoseLandmark.LEFT_WRIST]

            r_hip = landmarks[mp_pose.PoseLandmark.RIGHT_HIP]
            r_knee = landmarks[mp_pose.PoseLandmark.RIGHT_KNEE]
            r_ankle = landmarks[mp_pose.PoseLandmark.RIGHT_ANKLE]

            l_hip = landmarks[mp_pose.PoseLandmark.LEFT_HIP]
            l_knee = landmarks[mp_pose.PoseLandmark.LEFT_KNEE]
            l_ankle = landmarks[mp_pose.PoseLandmark.LEFT_ANKLE]

            angles = [
                calculate_angle(r_shoulder, r_elbow, r_wrist),
                calculate_angle(l_shoulder, l_elbow, l_wrist),
                calculate_angle(r_hip, r_knee, r_ankle),
                calculate_angle(l_hip, l_knee, l_ankle)
            ]

            sequence.append(angles)

    cap.release()

    sequence = np.array(sequence)
    np.save(save_path, sequence)
    print("Reference sequence saved!")

if __name__ == "__main__":
    extract_sequence("step1_reference.mp4", "reference/step1.npy")
