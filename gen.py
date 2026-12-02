import pandas as pd
import numpy as np
import random

np.random.seed(42)

n_students =124
data = []

for i in range(n_students):

    # -------------------------
    # Attendance
    # -------------------------
    attendance = random.randint(60, 100)

    # -------------------------
    # Study hours
    # -------------------------
    study_hours = random.randint(2, 15)

    # -------------------------
    # Academic performance influenced by study hours
    # -------------------------
    assignment = int(np.clip(np.random.normal(8 + study_hours*0.7, 3), 0, 20))
    quiz = int(np.clip(np.random.normal(7 + study_hours*0.6, 3), 0, 20))
    midterm = int(np.clip(np.random.normal(9 + study_hours*0.8, 4), 0, 20))

    # -------------------------
    # Academic score calculation
    # -------------------------
    academic_score = (
        0.35 * assignment +
        0.25 * quiz +
        0.40 * midterm
    )

    # -------------------------
    # Attendance influence
    # -------------------------
    if attendance < 70:
        academic_score -= 2

    # -------------------------
    # Final decision
    # -------------------------
    if academic_score >= 12:
        result = "Pass"
    else:
        result = "Fail"

    # -------------------------
    # Real-world noise (8%)
    # -------------------------
    if random.random() < 0.08:
        result = "Fail" if result == "Pass" else "Pass"

    # -------------------------
    # Store record
    # -------------------------
    data.append([
        attendance,
        assignment,
        quiz,
        midterm,
        study_hours,
        result
    ])

columns = [
    "attendance_percentage",
    "assignment_avg",
    "quiz_avg",
    "midterm_marks",
    "study_hours_per_week",
    "final_performance"
]

df = pd.DataFrame(data, columns=columns)

# Save CSV
df.to_csv("student_10.csv", index=False)

print("Dataset Generated Successfully!\n")

print("Class Distribution:")
print(df["final_performance"].value_counts())

print("\nSample Data:")
print(df.head())