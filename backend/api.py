from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import math
from mediapipe.python.solutions import pose as mp_pose
from fastdtw import fastdtw
from scipy.spatial.distance import euclidean

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pose = mp_pose.Pose()

reference_sequence = np.load("reference/step1.npy")

user_sequence = []

def calculate_angle(a, b, c):
    angle = math.degrees(
        math.atan2(c.y - b.y, c.x - b.x) -
        math.atan2(a.y - b.y, a.x - b.x)
    )
    return abs(angle)

def calculate_dtw_accuracy(ref_seq, user_seq):
    distance, path = fastdtw(ref_seq, user_seq, dist=euclidean)

    max_possible = len(path) * 180
    normalized = distance / max_possible

    accuracy = max(0, 100 - (normalized * 100))
    return accuracy

@app.post("/start")
def start_recording():
    global user_sequence
    user_sequence = []
    return {"message": "Recording started"}

@app.post("/analyze")
async def analyze(file: UploadFile = File(None)):

    global user_sequence

    contents = await file.read()
    npimg = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = pose.process(rgb)

    if not results.pose_landmarks:
        return {"accuracy": 0}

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

    user_sequence.append(angles)

    if len(user_sequence) < 30:
        return {"accuracy": 0}

    accuracy = calculate_dtw_accuracy(reference_sequence, user_sequence)

    return {"accuracy": accuracy}
