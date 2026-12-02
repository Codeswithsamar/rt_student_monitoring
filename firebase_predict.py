import firebase_admin
from firebase_admin import credentials, db
import joblib
import time


# =========================
# Load ML Model
# =========================

model_data = joblib.load("student_performance_model.pkl")

rf_model = model_data["rf_model"]
lr_model = model_data["lr_model"]
scaler = model_data["scaler"]
weights = model_data["weights"]


# =========================
# Firebase Connection
# =========================

cred = credentials.Certificate("firebase_key.json")

firebase_admin.initialize_app(cred, {
    "databaseURL": "https://student-performance-moni-bed1a-default-rtdb.firebaseio.com/"
})

ref = db.reference("students")


# =========================
# Risk Function
# =========================

def get_risk(probability):
    risk_score = 1 - probability

    if risk_score >= 0.7:
        return "High Risk"
    elif risk_score >= 0.4:
        return "Medium Risk"
    else:
        return "Low Risk"


# =========================
# Real-Time Prediction Loop
# =========================

while True:
    try:
        students = ref.get()

        if students:
            for student_id, data in students.items():

                required_fields = [
                    "attendance_percentage",
                    "assignment_avg",
                    "quiz_avg",
                    "midterm_marks",
                    "study_hours_per_week"
                ]

                if not all(field in data for field in required_fields):
                    print(student_id, "Skipped: Missing data")
                    continue

                attendance = float(data["attendance_percentage"])
                assignment = float(data["assignment_avg"])
                quiz = float(data["quiz_avg"])
                midterm = float(data["midterm_marks"])
                study_hours = float(data["study_hours_per_week"])

                academic_score = (
                    0.35 * assignment +
                    0.25 * quiz +
                    0.40 * midterm
                )

                features = [[
                    attendance,
                    academic_score,
                    study_hours
                ]]

                features_scaled = scaler.transform(features)
                features_weighted = features_scaled * weights

                rf_pred = rf_model.predict_proba(features_scaled)[:, 1]
                lr_pred = lr_model.predict_proba(features_weighted)[:, 1]

                final_prob = 0.7 * rf_pred + 0.3 * lr_pred

                probability = float(final_prob[0])
                pass_percent = round(probability * 100, 2)

                risk = get_risk(probability)

                ref.child(student_id).update({
                    "academic_score": round(academic_score, 2),
                    "pass_probability": f"{pass_percent}%",
                    "risk_level": risk
                })

                print(f"{student_id} updated → Pass: {pass_percent}% | Risk: {risk}")

        else:
            print("No student data found.")

    except Exception as e:
        print("Error:", e)

    time.sleep(100)