from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import math
import mediapipe as mp
from fastdtw import fastdtw
from scipy.spatial.distance import euclidean

# Initialize FastAPI
app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize MediaPipe Pose correctly
mp_pose = mp.solutions.pose
pose = mp_pose.Pose()

# Load reference sequence

# Store user sequence
user_sequence = []


# Calculate joint angle
def calculate_angle(a, b, c):
    angle = math.degrees(
        math.atan2(c.y - b.y, c.x - b.x) -
        math.atan2(a.y - b.y, a.x - b.x)
    )
    return abs(angle)


# Calculate DTW accuracy
def calculate_dtw_accuracy(ref_seq, user_seq):

    ref_seq = np.array(ref_seq)
    user_seq = np.array(user_seq)

    distance, path = fastdtw(ref_seq, user_seq, dist=euclidean)

    max_possible = len(path) * 180
    normalized = distance / max_possible

    accuracy = max(0, 100 - (normalized * 100))

    return round(accuracy, 2)


# Start recording endpoint
@app.post("/start")
def start_recording():
    global user_sequence
    user_sequence = []
    return {"message": "Recording started"}


# Analyze frame endpoint
@app.post("/analyze/{step_id}")
async def analyze(step_id: int, file: UploadFile = File(...)):

    global user_sequence

    # Load reference sequence based on step_id
    ref_path = f"reference/step{step_id}.npy"
    try:
        current_reference = np.load(ref_path)
    except FileNotFoundError:
        return {"accuracy": 0, "error": f"Step {step_id} reference not found", "feedback": ["Step not found"]}

    # Read image file
    contents = await file.read()
    npimg = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

    if frame is None:
        return {"accuracy": 0, "error": "Invalid image", "feedback": ["Invalid frame sent"]}

    # Convert to RGB
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    # Process pose
    results = pose.process(rgb)

    if not results.pose_landmarks:
        return {"accuracy": 0, "feedback": ["No pose detected"]}

    landmarks = results.pose_landmarks.landmark

    # Extract landmarks
    r_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
    r_elbow = landmarks[mp_pose.PoseLandmark.RIGHT_ELBOW.value]
    r_wrist = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST.value]

    l_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value]
    l_elbow = landmarks[mp_pose.PoseLandmark.LEFT_ELBOW.value]
    l_wrist = landmarks[mp_pose.PoseLandmark.LEFT_WRIST.value]

    r_hip = landmarks[mp_pose.PoseLandmark.RIGHT_HIP.value]
    r_knee = landmarks[mp_pose.PoseLandmark.RIGHT_KNEE.value]
    r_ankle = landmarks[mp_pose.PoseLandmark.RIGHT_ANKLE.value]

    l_hip = landmarks[mp_pose.PoseLandmark.LEFT_HIP.value]
    l_knee = landmarks[mp_pose.PoseLandmark.LEFT_KNEE.value]
    l_ankle = landmarks[mp_pose.PoseLandmark.LEFT_ANKLE.value]

    # Calculate angles
    angles = [
        calculate_angle(r_shoulder, r_elbow, r_wrist),
        calculate_angle(l_shoulder, l_elbow, l_wrist),
        calculate_angle(r_hip, r_knee, r_ankle),
        calculate_angle(l_hip, l_knee, l_ankle)
    ]

    # Store sequence
    user_sequence.append(angles)

    # Wait until enough frames collected
    if len(user_sequence) < 30:
        return {
            "accuracy": 0,
            "frames_collected": len(user_sequence),
            "feedback": [f"Collecting frames... ({len(user_sequence)}/30)"]
        }

    # Calculate accuracy
    accuracy = calculate_dtw_accuracy(current_reference, user_sequence)

    # Simple feedback based on accuracy
    feedback_msgs = []
    if accuracy > 80:
        feedback_msgs.append("Excellent form!")
    elif accuracy > 50:
        feedback_msgs.append("Good progress, keep it up!")
    else:
        feedback_msgs.append("Try to match the reference more closely.")

    return {
        "accuracy": accuracy,
        "frames_collected": len(user_sequence),
        "feedback": feedback_msgs
    }