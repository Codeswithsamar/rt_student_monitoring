import React, { useEffect, useMemo, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "./firebase";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  Search,
  Bell,
  Users,
  ShieldAlert,
  ShieldCheck,
  GraduationCap,
  LayoutDashboard,
} from "lucide-react";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];
const tabs = ["Overview", "Students", "Performance", "Alerts"];

function num(value) {
  const parsed = parseFloat(String(value ?? 0).replace("%", ""));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function shortName(id) {
  return id.replace("student_", "S-").replace("student", "S-");
}

function academicScore(student) {
  return Number(
    (
      0.35 * num(student.assignment_avg) +
      0.25 * num(student.quiz_avg) +
      0.4 * num(student.midterm_marks)
    ).toFixed(1)
  );
}

function badgeClass(risk) {
  if (risk === "Low Risk") return "badge low";
  if (risk === "Medium Risk") return "badge medium";
  if (risk === "High Risk") return "badge high";
  return "badge";
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [tab, setTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");

  useEffect(() => {
    const studentsRef = ref(db, "students");

    const unsubscribe = onValue(studentsRef, (snapshot) => {
      const raw = snapshot.val() || {};

      const parsed = Object.entries(raw).map(([id, value]) => ({
        id,
        attendance_percentage: num(value.attendance_percentage),
        assignment_avg: num(value.assignment_avg),
        quiz_avg: num(value.quiz_avg),
        midterm_marks: num(value.midterm_marks),
        study_hours_per_week: num(value.study_hours_per_week),
        pass_probability: num(value.pass_probability),
        risk_level: value.risk_level || "Unknown",
      }));

      setStudents(parsed);
    });

    return () => unsubscribe();
  }, []);

  const stats = useMemo(() => {
    const total = students.length;
    const low = students.filter((s) => s.risk_level === "Low Risk").length;
    const medium = students.filter((s) => s.risk_level === "Medium Risk").length;
    const high = students.filter((s) => s.risk_level === "High Risk").length;

    const avgPass = total
      ? (students.reduce((sum, s) => sum + s.pass_probability, 0) / total).toFixed(1)
      : "0.0";

    const avgAttendance = total
      ? (students.reduce((sum, s) => sum + s.attendance_percentage, 0) / total).toFixed(1)
      : "0.0";

    const avgAcademic = total
      ? (students.reduce((sum, s) => sum + academicScore(s), 0) / total).toFixed(1)
      : "0.0";

    return { total, low, medium, high, avgPass, avgAttendance, avgAcademic };
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesQuery = s.id.toLowerCase().includes(query.toLowerCase());
      const matchesRisk = riskFilter === "All" || s.risk_level === riskFilter;
      return matchesQuery && matchesRisk;
    });
  }, [students, query, riskFilter]);

  const topRiskStudents = useMemo(() => {
    return [...students]
      .sort((a, b) => a.pass_probability - b.pass_probability)
      .slice(0, 5);
  }, [students]);

  const alerts = useMemo(() => {
    return students.filter(
      (s) =>
        s.risk_level === "High Risk" ||
        s.attendance_percentage < 50 ||
        s.pass_probability < 40
    );
  }, [students]);

  const barData = students.slice(0, 8).map((s) => ({
    name: shortName(s.id),
    pass: s.pass_probability,
    attendance: s.attendance_percentage,
  }));

  const donutData = [
    { name: "Low Risk", value: stats.low },
    { name: "Medium Risk", value: stats.medium },
    { name: "High Risk", value: stats.high },
  ];

  const academicData = students.slice(0, 10).map((s) => ({
    name: shortName(s.id),
    score: academicScore(s),
  }));

  const studyVsScore = students.slice(0, 10).map((s) => ({
    name: shortName(s.id),
    score: academicScore(s),
    study: s.study_hours_per_week,
  }));

  return (
    <div className="app-shell">
      <style>{css}</style>

      <header className="topbar">
        <div>
          <div className="brand-row">
            <div className="brand-icon">
              <LayoutDashboard size={18} />
            </div>
            <span className="brand-text">Student Performance Monitoring System</span>
          </div>

          <h1 className="page-title">Real-Time Student Performance Monitoring Dashboard</h1>
          <p className="page-subtitle">
            AI-based academic monitoring dashboard for analyzing student performance,
            pass probability, and risk level in real time.
          </p>
        </div>

        <div className="topbar-actions">
          <div className="search-box">
            <Search size={16} color="#64748b" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student ID"
            />
          </div>

          <button className="icon-btn" type="button" title="Priority alerts">
            <Bell size={18} />
            {alerts.length > 0 && <span className="bell-count">{alerts.length}</span>}
          </button>
        </div>
      </header>

      <nav className="tabbar">
        {tabs.map((item) => (
          <button
            key={item}
            className={tab === item ? "tab active" : "tab"}
            onClick={() => setTab(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </nav>

      <section className="hero-card">
        <div>
          <span className="hero-chip">Hybrid ML + Firebase Integration</span>
          <h2>Monitor student performance and identify at-risk learners early</h2>
          <p>
            This dashboard presents live student records, predicted pass probability,
            and risk classification using a hybrid machine learning model integrated
            with Firebase.
          </p>
        </div>

        <div className="hero-mini-grid">
          <div className="hero-mini">
            <span>Students</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="hero-mini">
            <span>Avg Pass</span>
            <strong>{stats.avgPass}%</strong>
          </div>
          <div className="hero-mini">
            <span>Attendance</span>
            <strong>{stats.avgAttendance}%</strong>
          </div>
        </div>
      </section>

      <section className="metrics-grid">
        <Metric icon={<Users size={18} />} title="Total Students" value={stats.total} />
        <Metric icon={<ShieldCheck size={18} />} title="Low Risk" value={stats.low} />
        <Metric icon={<GraduationCap size={18} />} title="Medium Risk" value={stats.medium} />
        <Metric icon={<ShieldAlert size={18} />} title="High Risk" value={stats.high} />
      </section>

      {tab === "Overview" && (
        <>
          <section className="content-grid two">
            <Panel title="Pass Probability vs Attendance">
              {barData.length === 0 ? (
                <Empty text="No student data available." />
              ) : (
                <div className="chart-lg">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="pass" fill="#2563eb" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="attendance" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>

            <Panel title="Risk Distribution">
              <div className="chart-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      outerRadius={86}
                      innerRadius={48}
                      paddingAngle={4}
                    >
                      {donutData.map((item, i) => (
                        <Cell key={item.name} fill={COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="legend-list">
                {donutData.map((item, i) => (
                  <div className="legend-row" key={item.name}>
                    <span className="dot" style={{ background: COLORS[i] }} />
                    <span>{item.name}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </Panel>
          </section>

          <section className="content-grid two">
            <Panel title="Academic Score Distribution">
              {academicData.length === 0 ? (
                <Empty text="No academic records available." />
              ) : (
                <div className="chart-lg">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={academicData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="score" fill="#6366f1" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>

            <Panel title="Study Hours vs Academic Score">
              {studyVsScore.length === 0 ? (
                <Empty text="No performance data available." />
              ) : (
                <div className="chart-lg">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={studyVsScore}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} />
                      <Line type="monotone" dataKey="study" stroke="#14b8a6" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>
          </section>

          <section className="content-grid two">
            <Panel title="Top 5 At-Risk Students">
              {topRiskStudents.length === 0 ? (
                <Empty text="No at-risk students found." />
              ) : (
                <StudentMiniTable students={topRiskStudents} />
              )}
            </Panel>

            <Panel title="Priority Alerts">
              {alerts.length === 0 ? (
                <Empty text="No priority alerts right now." />
              ) : (
                <AlertList students={alerts.slice(0, 5)} />
              )}
            </Panel>
          </section>
        </>
      )}

      {tab === "Students" && (
        <Panel title="Student Records">
          <div className="filters">
            {["All", "Low Risk", "Medium Risk", "High Risk"].map((item) => (
              <button
                key={item}
                onClick={() => setRiskFilter(item)}
                className={riskFilter === item ? "filter-btn active" : "filter-btn"}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>

          {filteredStudents.length === 0 ? (
            <Empty text="No matching student records found." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Attendance</th>
                    <th>Assignment</th>
                    <th>Quiz</th>
                    <th>Midterm</th>
                    <th>Study Hours</th>
                    <th>Pass %</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => (
                    <tr key={s.id}>
                      <td className="strong">{s.id}</td>
                      <td>{s.attendance_percentage}%</td>
                      <td>{s.assignment_avg}</td>
                      <td>{s.quiz_avg}</td>
                      <td>{s.midterm_marks}</td>
                      <td>{s.study_hours_per_week}</td>
                      <td>{s.pass_probability}%</td>
                      <td>
                        <span className={badgeClass(s.risk_level)}>{s.risk_level}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}

      {tab === "Performance" && (
        <section className="content-grid two">
          <Panel title="Academic Score vs Study Hours">
            {studyVsScore.length === 0 ? (
              <Empty text="No performance data available." />
            ) : (
              <div className="chart-lg">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={studyVsScore}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} />
                    <Line type="monotone" dataKey="study" stroke="#14b8a6" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>

          <Panel title="Performance Summary">
            <div className="summary-stack">
              <SummaryRow label="Average Pass Probability" value={`${stats.avgPass}%`} />
              <SummaryRow label="Average Attendance" value={`${stats.avgAttendance}%`} />
              <SummaryRow label="Average Academic Score" value={stats.avgAcademic} />
              <SummaryRow label="Critical Alerts" value={alerts.length} />
            </div>
          </Panel>
        </section>
      )}

      {tab === "Alerts" && (
        <Panel title="High Priority Students">
          {alerts.length === 0 ? (
            <Empty text="No high priority students found." />
          ) : (
            <AlertList students={alerts} large />
          )}
        </Panel>
      )}
    </div>
  );
}

function StudentMiniTable({ students }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Attendance</th>
            <th>Pass %</th>
            <th>Risk</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td className="strong">{s.id}</td>
              <td>{s.attendance_percentage}%</td>
              <td>{s.pass_probability}%</td>
              <td>
                <span className={badgeClass(s.risk_level)}>{s.risk_level}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AlertList({ students, large = false }) {
  return (
    <div className={large ? "alert-list large" : "alert-list"}>
      {students.map((s) => (
        <div className="alert-item" key={s.id}>
          <div>
            <div className="alert-name">{s.id}</div>
            <div className="alert-meta">
              Attendance {s.attendance_percentage}% · Pass {s.pass_probability}% · Study Hours{" "}
              {s.study_hours_per_week}
            </div>
          </div>
          <span className={badgeClass(s.risk_level)}>{s.risk_level}</span>
        </div>
      ))}
    </div>
  );
}

function Empty({ text }) {
  return <div className="empty-box">{text}</div>;
}

function Metric({ icon, title, value }) {
  return (
    <div className="metric-card">
      <div className="metric-icon">{icon}</div>
      <div className="metric-title">{title}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="panel">
      <h3 className="panel-title">{title}</h3>
      {children}
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="summary-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const css = `
* { box-sizing: border-box; }

body {
  margin: 0;
  background: linear-gradient(180deg, #f8fafc, #eef2ff);
  font-family: Inter, Arial, sans-serif;
  color: #0f172a;
}

button, input {
  font: inherit;
}

.app-shell {
  max-width: 1320px;
  margin: 0 auto;
  padding: 24px;
}

.topbar {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.brand-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2563eb, #14b8a6);
  color: white;
}

.brand-text {
  font-weight: 700;
  color: #334155;
}

.page-title {
  margin: 0;
  font-size: 38px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.5px;
  text-shadow: 0 1px 1px rgba(0,0,0,0.05);
}

.page-subtitle {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 15px;
}

.topbar-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 11px 14px;
  min-width: 240px;
}

.search-box input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
}

.icon-btn {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.bell-count {
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tabbar {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.tab {
  border: 1px solid #dbeafe;
  background: rgba(255,255,255,0.9);
  color: #334155;
  border-radius: 14px;
  padding: 11px 16px;
  font-weight: 700;
  cursor: pointer;
}

.tab.active {
  background: linear-gradient(135deg, #2563eb, #14b8a6);
  color: white;
  border-color: #2563eb;
}

.hero-card {
  background: linear-gradient(135deg, #0f172a, #1d4ed8);
  color: white;
  border-radius: 28px;
  padding: 28px;
  margin-bottom: 20px;
  display: grid;
  grid-template-columns: 1.3fr 0.9fr;
  gap: 18px;
  align-items: center;
}

.hero-chip {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255,255,255,0.12);
  font-size: 12px;
  margin-bottom: 12px;
}

.hero-card h2 {
  margin: 0;
  font-size: 30px;
  line-height: 1.15;
}

.hero-card p {
  margin: 10px 0 0;
  color: #dbeafe;
  line-height: 1.6;
}

.hero-mini-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.hero-mini {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 18px;
  padding: 16px;
}

.hero-mini span {
  display: block;
  color: #dbeafe;
  font-size: 12px;
  margin-bottom: 6px;
}

.hero-mini strong {
  font-size: 22px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.metric-card,
.panel {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 22px;
  padding: 20px;
  box-shadow: 0 10px 24px rgba(15,23,42,0.05);
}

.metric-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eff6ff;
  color: #2563eb;
  margin-bottom: 12px;
}

.metric-title {
  color: #64748b;
  font-weight: 600;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 30px;
  font-weight: 800;
}

.content-grid.two {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.panel-title {
  margin: 0 0 16px;
  font-size: 19px;
}

.chart-lg {
  width: 100%;
  height: 320px;
}

.chart-sm {
  width: 100%;
  height: 240px;
}

.legend-list {
  display: grid;
  gap: 10px;
}

.legend-row {
  display: grid;
  grid-template-columns: 12px 1fr auto;
  gap: 10px;
  align-items: center;
  font-size: 14px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 99px;
}

.table-wrap {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  min-width: 640px;
}

.table th {
  text-align: left;
  color: #64748b;
  font-size: 13px;
  padding: 12px 10px;
  border-bottom: 1px solid #e2e8f0;
}

.table td {
  padding: 14px 10px;
  font-size: 14px;
  border-bottom: 1px solid #f1f5f9;
}

.strong {
  font-weight: 700;
}

.badge {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  display: inline-block;
}

.badge.low {
  background: #dcfce7;
  color: #15803d;
}

.badge.medium {
  background: #fef3c7;
  color: #b45309;
}

.badge.high {
  background: #fee2e2;
  color: #b91c1c;
}

.alert-list {
  display: grid;
  gap: 12px;
}

.alert-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding: 14px;
  border-radius: 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.alert-name {
  font-weight: 800;
  margin-bottom: 4px;
}

.alert-meta {
  color: #64748b;
  font-size: 12px;
}

.filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.filter-btn {
  padding: 9px 12px;
  border-radius: 12px;
  border: 1px solid #dbeafe;
  background: #f8fafc;
  font-weight: 700;
  cursor: pointer;
}

.filter-btn.active {
  background: #2563eb;
  color: white;
  border-color: #2563eb;
}

.summary-stack {
  display: grid;
  gap: 12px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
}

.empty-box {
  min-height: 120px;
  border-radius: 16px;
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

@media (max-width: 1100px) {
  .hero-card {
    grid-template-columns: 1fr;
  }

  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .content-grid.two {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .app-shell {
    padding: 14px;
  }

  .page-title {
    font-size: 28px;
  }

  .search-box {
    min-width: unset;
    width: 100%;
  }

  .topbar-actions {
    width: 100%;
  }

  .tabbar {
    overflow-x: auto;
    flex-wrap: nowrap;
    padding-bottom: 4px;
  }

  .hero-card {
    padding: 18px;
    border-radius: 22px;
  }

  .hero-card h2 {
    font-size: 24px;
  }

  .hero-mini-grid {
    grid-template-columns: 1fr;
  }

  .metrics-grid {
    grid-template-columns: 1fr;
  }

  .metric-card,
  .panel {
    padding: 16px;
    border-radius: 18px;
  }

  .chart-lg {
    height: 260px;
  }

  .chart-sm {
    height: 220px;
  }

  .alert-item {
    align-items: flex-start;
    flex-direction: column;
  }
}
`;