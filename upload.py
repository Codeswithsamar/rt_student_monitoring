import pandas as pd
import firebase_admin
from firebase_admin import credentials, db


# =========================
# Firebase Connection
# =========================

cred = credentials.Certificate("firebase_key.json")

firebase_admin.initialize_app(cred, {
    "databaseURL": "https://student-performance-moni-bed1a-default-rtdb.firebaseio.com/"
})


# =========================
# Load CSV Dataset
# =========================

data = pd.read_csv("student_10.csv")


# =========================
# Firebase Reference
# =========================

ref = db.reference("students")


# =========================
# Upload Students
# =========================

uploaded = 0

for i, row in data.iterrows():

    try:

        student_id = f"student_{i+1:03d}"

        student_data = {
            "attendance_percentage": float(row["attendance_percentage"]),
            "assignment_avg": float(row["assignment_avg"]),
            "quiz_avg": float(row["quiz_avg"]),
            "midterm_marks": float(row["midterm_marks"]),
            "study_hours_per_week": float(row["study_hours_per_week"])
        }

        ref.child(student_id).set(student_data)

        uploaded += 1

        print(f"{student_id} uploaded successfully")

    except Exception as e:

        print(f"Error uploading student {i+1}: {e}")


# =========================
# Final Status
# =========================

print(f"\nTotal Students Uploaded: {uploaded}")
print("Firebase upload completed successfully!")