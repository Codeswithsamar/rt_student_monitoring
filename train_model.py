import pandas as pd
import numpy as np


from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix


# ==============================
# 1. Load Dataset
# ==============================

data = pd.read_csv("student_performance_monitoring.csv")

# Convert Pass/Fail to numeric
data["final_performance"] = data["final_performance"].map({"Fail":0, "Pass":1})


# ==============================
# 2. Create Academic Score
# ==============================

data["academic_score"] = (
    0.35 * data["assignment_avg"] +
    0.25 * data["quiz_avg"] +
    0.40 * data["midterm_marks"]
)


# ==============================
# 3. Select Features
# ==============================

features = [
    "attendance_percentage",
    "academic_score",
    "study_hours_per_week"
]

X = data[features]
y = data["final_performance"]


# ==============================
# 4. Normalize Features
# ==============================

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)


# ==============================
# 5. Train/Test Split
# ==============================

X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.2, random_state=42
)


# ==============================
# 6. Train Random Forest
# ==============================

rf_model = RandomForestClassifier(
    n_estimators=200,
    random_state=42
)

rf_model.fit(X_train, y_train)


# ==============================
# 7. Feature Importance
# ==============================

importance = rf_model.feature_importances_

print("\nFeature Importance:")

for i, v in enumerate(importance):
    print(features[i], ":", round(v,3))


# ==============================
# 8. Weighted Features
# ==============================

weights = importance
X_weighted = X_scaled * weights


# Split weighted data

Xw_train, Xw_test, yw_train, yw_test = train_test_split(
    X_weighted, y, test_size=0.2, random_state=42
)


# ==============================
# 9. Train Logistic Regression
# ==============================

lr_model = LogisticRegression()

lr_model.fit(Xw_train, yw_train)


# ==============================
# 10. Hybrid Prediction
# ==============================

rf_pred = rf_model.predict_proba(X_test)[:,1]
lr_pred = lr_model.predict_proba(Xw_test)[:,1]

# Combine both models
final_prob = 0.7 * rf_pred + 0.3 * lr_pred

# Convert to Pass/Fail
final_pred = (final_prob > 0.5).astype(int)


# ==============================
# 11. Accuracy
# ==============================

accuracy = accuracy_score(y_test, final_pred)

print("\nHybrid Model Accuracy:", round(accuracy*100,2), "%")


# ==============================
# 12. Model Evaluation
# ==============================

print("\nClassification Report:\n")
print(classification_report(y_test, final_pred))

print("\nConfusion Matrix:\n")
cm = confusion_matrix(y_test, final_pred)
print(cm)


# ==============================
# 12. Risk Category Function
# ==============================

def get_risk(prob):

    risk_score = 1 - prob

    if risk_score >= 0.7:
        return "High Risk"

    elif risk_score >= 0.4:
        return "Medium Risk"

    else:
        return "Low Risk"


# ==============================
# 13. Show Sample Predictions
# ==============================

print("\nSample Student Risk Predictions:\n")

for i in range(10):

    prob = final_prob[i]

    risk = get_risk(prob)

    pass_percent = prob * 100
    risk_percent = (1 - prob) * 100
    print(
    f"Student {i+1} → Pass Chance: {pass_percent:.2f}% | Risk Level: {risk}"
)




import joblib

# Save all required components of the hybrid model
joblib.dump({
    "rf_model": rf_model,
    "lr_model": lr_model,
    "scaler": scaler,
    "weights": weights,
    "features": features
}, "student_performance_model.pkl")

print("Hybrid model saved successfully!")