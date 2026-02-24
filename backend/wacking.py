import cv2
import math
from mediapipe.python.solutions import pose as mp_pose
from mediapipe.python.solutions import drawing_utils as mp_draw

# ----------------------------
# Angle Calculation
# ----------------------------
def calculate_angle(a, b, c):
    angle = math.degrees(
        math.atan2(c.y - b.y, c.x - b.x) -
        math.atan2(a.y - b.y, a.x - b.x)
    )
    return abs(angle)

# ----------------------------
# Wacking Steps
# ----------------------------
WACKING_STEPS = {
    1: {
        "name": "Step 1 - Arm Extension",
        "criteria": {
            "r_elbow": (160, 180),
            "l_elbow": (160, 180),
            "r_knee": (160, 180),
            "l_knee": (160, 180)
        }
    },
    2: {
        "name": "Step 2 - Right Arm Pose",
        "criteria": {
            "r_elbow": (160, 180),
            "l_elbow": (90, 140),
            "r_knee": (160, 180),
            "l_knee": (160, 180)
        }
    },
    3: {
        "name": "Step 3 - Locked Pose",
        "criteria": {
            "r_elbow": (160, 180),
            "l_elbow": (160, 180),
            "r_knee": (140, 170),
            "l_knee": (140, 170)
        }
    }
}

# ----------------------------
# Evaluate Step
# ----------------------------
def evaluate_step(user_angles, criteria):
    joints = ["r_elbow", "l_elbow", "r_knee", "l_knee"]
    score = 0
    feedback = []

    for joint, angle in zip(joints, user_angles):
        min_angle, max_angle = criteria[joint]

        if min_angle <= angle <= max_angle:
            score += 1
        else:
            if angle < min_angle:
                feedback.append(f"Increase {joint}")
            else:
                feedback.append(f"Decrease {joint}")

    accuracy = (score / len(joints)) * 100
    return accuracy, feedback

# ----------------------------
# MediaPipe Setup
# ----------------------------
pose = mp_pose.Pose()
cap = cv2.VideoCapture(0)

current_step = 1  # Default Step

while cap.isOpened():
    success, frame = cap.read()
    if not success:
        break

    frame = cv2.resize(frame, (900, 700))
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = pose.process(rgb)

    if results.pose_landmarks:
        landmarks = results.pose_landmarks.landmark

        # RIGHT ARM
        r_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]
        r_elbow = landmarks[mp_pose.PoseLandmark.RIGHT_ELBOW]
        r_wrist = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST]
        r_elbow_angle = calculate_angle(r_shoulder, r_elbow, r_wrist)

        # LEFT ARM
        l_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
        l_elbow = landmarks[mp_pose.PoseLandmark.LEFT_ELBOW]
        l_wrist = landmarks[mp_pose.PoseLandmark.LEFT_WRIST]
        l_elbow_angle = calculate_angle(l_shoulder, l_elbow, l_wrist)

        # RIGHT LEG
        r_hip = landmarks[mp_pose.PoseLandmark.RIGHT_HIP]
        r_knee = landmarks[mp_pose.PoseLandmark.RIGHT_KNEE]
        r_ankle = landmarks[mp_pose.PoseLandmark.RIGHT_ANKLE]
        r_knee_angle = calculate_angle(r_hip, r_knee, r_ankle)

        # LEFT LEG
        l_hip = landmarks[mp_pose.PoseLandmark.LEFT_HIP]
        l_knee = landmarks[mp_pose.PoseLandmark.LEFT_KNEE]
        l_ankle = landmarks[mp_pose.PoseLandmark.LEFT_ANKLE]
        l_knee_angle = calculate_angle(l_hip, l_knee, l_ankle)

        user_angles = [
            r_elbow_angle,
            l_elbow_angle,
            r_knee_angle,
            l_knee_angle
        ]

        step_data = WACKING_STEPS[current_step]
        accuracy, feedback = evaluate_step(
            user_angles,
            step_data["criteria"]
        )

        # Draw Skeleton
        mp_draw.draw_landmarks(
            frame,
            results.pose_landmarks,
            mp_pose.POSE_CONNECTIONS
        )

        # Display Step Name
        cv2.putText(
            frame,
            step_data["name"],
            (30, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (255, 255, 255),
            2
        )

        # Display Accuracy
        cv2.putText(
            frame,
            f"Accuracy: {int(accuracy)}%",
            (30, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 255),
            3
        )

        # Display Feedback
        y_offset = 120
        for msg in feedback[:2]:
            cv2.putText(
                frame,
                msg,
                (30, y_offset),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 0, 255),
                2
            )
            y_offset += 30

    cv2.namedWindow("AI Wacking Trainer", cv2.WINDOW_NORMAL)
    cv2.imshow("AI Wacking Trainer", frame)

    key = cv2.waitKey(10) & 0xFF

    if key == ord('1'):
        current_step = 1
    if key == ord('2'):
        current_step = 2
    if key == ord('3'):
        current_step = 3
    if key == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
