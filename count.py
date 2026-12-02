import pandas as pd

df = pd.read_csv("student_10.csv")

print(df["final_performance"].value_counts())