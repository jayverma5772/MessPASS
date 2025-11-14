import React, { useEffect, useMemo, useState } from "react";
import Card from "./components/Card";
import "./App.css";

// ===== CONFIG =====
const API_BASE = import.meta?.env?.VITE_API_BASE || "http://localhost:3000";

// ===== UTILS =====
async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}
const clsx = (...c) => c.filter(Boolean).join(" ");

// ===== HOOKS =====
function useFetch(_key, fn, deps = []) {
  const [state, set] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    let on = true;
    set((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((d) => on && set({ data: d, loading: false, error: null }))
      .catch((e) => on && set({ data: null, loading: false, error: e }));
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

// ===== UI PRIMITIVES =====
const Pill = ({ children, tone = "neutral" }) => {
  const map = {
    neutral:
      "bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
    green:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300",
    red: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300",
    amber:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300",
    blue: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
  };
  return (
    <span className={`px-2.5 py-0.5 text-xs rounded-full ${map[tone]}`}>
      {children}
    </span>
  );
};

const Button = ({
  children,
  onClick,
  type = "button",
  variant = "primary",
  className,
  disabled,
}) => {
  const variants = {
    primary:
      "btn-brand text-white shadow hover:brightness-110 active:scale-[0.98]",
    outline:
      "ring-1 ring-white/20 text-white/90 dark:text-white hover:bg-white/10 active:scale-[0.98]",
    ghost: "hover:bg-white/10 active:scale-[0.98]",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2.5 rounded-xl text-sm transition-all ${variants[variant]} ${className || ""}`}
    >
      {children}
    </button>
  );
};

const Input = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  min,
}) => (
  <label className="grid gap-1 text-sm">
    {label && (
      <span className="text-neutral-700 dark:text-neutral-300">{label}</span>
    )}
    <input
      className="px-3 py-2 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 focus:outline-none focus:ring-2 focus:ring-purple-400/60 dark:focus:ring-cyan-400/60"
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      min={min}
    />
  </label>
);

const Select = ({ label, value, onChange, required, children }) => (
  <label className="grid gap-1 text-sm">
    {label && (
      <span className="text-neutral-700 dark:text-neutral-300">{label}</span>
    )}
    <select
      className="px-3 py-2 rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 focus:outline-none focus:ring-2 focus:ring-purple-400/60 dark:focus:ring-cyan-400/60"
      value={value}
      onChange={onChange}
      required={required}
    >
      {children}
    </select>
  </label>
);

const Table = ({ columns, data, empty = "No data" }) => (
  <div className="overflow-auto rounded-xl border border-white/10 dark:border-white/10 glass">
    <table className="w-full text-sm">
      <thead className="bg-white/40 dark:bg-white/5">
        <tr>
          {columns.map((c) => (
            <th
              key={c.key || c.header}
              className="text-left px-3 py-2 font-medium whitespace-nowrap"
            >
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {!data?.length ? (
          <tr>
            <td className="px-3 py-6 text-neutral-500" colSpan={columns.length}>
              {empty}
            </td>
          </tr>
        ) : (
          data.map((row, i) => (
            <tr
              key={i}
              className="border-t border-white/5 hover:bg-white/30 dark:hover:bg-white/5"
            >
              {columns.map((c) => (
                <td
                  key={c.key || c.header}
                  className="px-3 py-2 whitespace-nowrap"
                >
                  {c.render ? c.render(row) : row[c.accessor]}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

// ===== APP =====
export default function App() {
  // theme + layout
  const [dark, setDark] = useState(
    () =>
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // tabs + toast
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  // 🔥 refresh key
  const [refreshKey, setRefreshKey] = useState(0);

  // data
  const health   = useFetch("health",   () => api("/health"),        [refreshKey]);
  const students = useFetch("students", () => api("/students"),      [tab, refreshKey]);
  const plans    = useFetch("plans",    () => api("/plans"),         [tab, refreshKey]);
  const subs     = useFetch("subs",     () => api("/subscriptions"), [tab, refreshKey]);

  // forms
  const [newStudent, setNewStudent] = useState({
    full_name: "",
    phone: "",
    email: "",
  });
  const addStudent = async (e) => {
    e.preventDefault();
    await api("/students/add", {
      method: "POST",
      body: JSON.stringify(newStudent),
    });
    setNewStudent({ full_name: "", phone: "", email: "" });
    setRefreshKey((k) => k + 1); // force reload
    setTab("students");
    notify("Student added");
  };

  const [subForm, setSubForm] = useState({
    student_id: "",
    plan_id: "",
    start_date: "",
  });
  const addSubscription = async (e) => {
    e.preventDefault();
    await api("/subscriptions/add", {
      method: "POST",
      body: JSON.stringify({
        student_id: Number(subForm.student_id),
        plan_id: Number(subForm.plan_id),
        start_date: subForm.start_date,
      }),
    });
    setSubForm({ student_id: "", plan_id: "", start_date: "" });
    setRefreshKey((k) => k + 1); // force reload
    setTab("subscriptions");
    notify("Subscription created");
  };

  // expiring & reminders
  const [days, setDays] = useState(7);
  const [expiring, setExpiring] = useState([]);
  const [remind2d, setRemind2d] = useState([]);
  const loadExpiring = async () => {
    const r = await api(`/subscriptions/expiring?days=${days}`);
    setExpiring(r.expiring || []);
  };
  const loadRemind2d = async () => {
    const r = await api("/subscriptions/remind-2d");
    setRemind2d(r.remind || []);
  };

  const tabs = useMemo(
    () => [
      { key: "dashboard", label: "Dashboard" },
      { key: "students", label: "Students" },
      { key: "plans", label: "Plans" },
      { key: "subscriptions", label: "Subscriptions" },
      { key: "expiring", label: "Expiring / Reminders" },
    ],
    []
  );

  return (
    <div className="app-bg vignette grid-pattern min-h-screen text-neutral-900 dark:text-neutral-100">
      {/* Topbar */}
      <header className="sticky top-0 z-30 backdrop-blur bg-white/50 dark:bg-neutral-950/50 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="text-xl font-extrabold tracking-tight brand-text floaty">
            Mess MVP
          </div>
          <div className="ml-auto flex items-center gap-2">
            {health.loading ? (
              <Pill>checking…</Pill>
            ) : health.error ? (
              <Pill tone="red">api down</Pill>
            ) : (
              <Pill tone="green">api ok</Pill>
            )}
            <Button variant="outline" onClick={() => setDark((d) => !d)}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>
        </div>
      </header>

      {/* Page container */}
      <div className="mx-auto w-full max-w-6xl px-4 py-8">
        <nav className="rounded-2xl glass ring-1 ring-white/10 p-2 mb-8 flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={clsx(
                "px-4 py-2 rounded-xl text-sm whitespace-nowrap",
                tab === t.key ? "btn-brand text-white" : "hover:bg-white/10"
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Main content */}
        <main className="grid gap-6">
          {/* DASHBOARD */}
          {tab === "dashboard" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card title="Students">
                  <div className="stat-number">
                    {students.data?.students?.length ?? "—"}
                  </div>
                </Card>
                <Card title="Plans">
                  <div className="stat-number">
                    {plans.data?.plans?.length ?? "—"}
                  </div>
                </Card>
                <Card title="Subscriptions">
                  <div className="stat-number">
                    {subs.data?.subscriptions?.length ?? "—"}
                  </div>
                </Card>
              </div>

              <Card
                title="Quick Actions"
                action={
                  <Button
                    variant="outline"
                    onClick={() => setTab("expiring")}
                  >
                    Check Expiring
                  </Button>
                }
              >
                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => setTab("students")}>
                    ➕ Add Student
                  </Button>
                  <Button onClick={() => setTab("subscriptions")}>
                    🧾 New Subscription
                  </Button>
                </div>
              </Card>
            </>
          )}

          {/* STUDENTS */}
          {tab === "students" && (
            <>
              <Card title="Add Student">
                <form
                  onSubmit={addStudent}
                  className="grid sm:grid-cols-3 gap-3"
                >
                  <Input
                    label="Full name"
                    value={newStudent.full_name}
                    onChange={(v) =>
                      setNewStudent({ ...newStudent, full_name: v })
                    }
                    required
                  />
                  <Input
                    label="Phone"
                    value={newStudent.phone}
                    onChange={(v) =>
                      setNewStudent({ ...newStudent, phone: v })
                    }
                    required
                  />
                  <Input
                    label="Email"
                    value={newStudent.email}
                    onChange={(v) =>
                      setNewStudent({ ...newStudent, email: v })
                    }
                  />
                  <div className="sm:col-span-3">
                    <Button type="submit">Save</Button>
                  </div>
                </form>
              </Card>

              <Card title="All Students">
                <Table
                  columns={[
                    { header: "ID", accessor: "id" },
                    { header: "Name", accessor: "full_name" },
                    { header: "Phone", accessor: "phone" },
                    { header: "Email", accessor: "email" },
                    {
                      header: "Status",
                      render: (r) => (
                        <Pill tone={r.status === "active" ? "green" : "red"}>
                          {r.status}
                        </Pill>
                      ),
                    },
                  ]}
                  data={students.data?.students || []}
                  empty="No students yet"
                />
              </Card>
            </>
          )}

          {/* PLANS */}
          {tab === "plans" && (
            <Card title="Plans">
              <Table
                columns={[
                  { header: "ID", accessor: "id" },
                  { header: "Name", accessor: "name" },
                  { header: "Duration (days)", accessor: "duration_days" },
                  { header: "Base Price", accessor: "base_price" },
                  {
                    header: "Active",
                    render: (r) =>
                      r.is_active ? (
                        <Pill tone="green">Yes</Pill>
                      ) : (
                        <Pill tone="red">No</Pill>
                      ),
                  },
                ]}
                data={plans.data?.plans || []}
                empty="No plans"
              />
            </Card>
          )}

          {/* SUBSCRIPTIONS */}
          {tab === "subscriptions" && (
            <>
              <Card title="New Subscription">
                <form
                  onSubmit={addSubscription}
                  className="grid sm:grid-cols-4 gap-3"
                >
                  <Select
                    label="Student"
                    value={subForm.student_id}
                    onChange={(e) =>
                      setSubForm({ ...subForm, student_id: e.target.value })
                    }
                    required
                  >
                    <option value="">Select student</option>
                    {(students.data?.students || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name}
                      </option>
                    ))}
                  </Select>
                  <Select
                    label="Plan"
                    value={subForm.plan_id}
                    onChange={(e) =>
                      setSubForm({ ...subForm, plan_id: e.target.value })
                    }
                    required
                  >
                    <option value="">Select plan</option>
                    {(plans.data?.plans || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.duration_days}d)
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="date"
                    label="Start date"
                    value={subForm.start_date}
                    onChange={(v) => setSubForm({ ...subForm, start_date: v })}
                    required
                  />
                  <div className="sm:col-span-4">
                    <Button type="submit">Create</Button>
                  </div>
                </form>
              </Card>

              <Card title="All Subscriptions">
                <Table
                  columns={[
                    { header: "ID", accessor: "id" },
                    { header: "Student", accessor: "student_name" },
                    { header: "Plan", accessor: "plan_name" },
                    { header: "Start", accessor: "start_date" },
                    { header: "End", accessor: "end_date" },
                    { header: "Status", accessor: "status" },
                  ]}
                  data={subs.data?.subscriptions || []}
                  empty="No subscriptions yet"
                />
              </Card>
            </>
          )}

          {/* EXPIRING */}
          {tab === "expiring" && (
            <>
              <Card
                title="Expiring within X days"
                action={
                  <div className="flex items-end gap-2">
                    <Input
                      type="number"
                      label="Days"
                      value={days}
                      onChange={(v) => setDays(Number(v))}
                      min={0}
                    />
                    <Button onClick={loadExpiring}>Check</Button>
                  </div>
                }
              >
                <Table
                  columns={[
                    { header: "Student", accessor: "full_name" },
                    { header: "Plan", accessor: "plan_name" },
                    { header: "Start", accessor: "start_date" },
                    { header: "End", accessor: "end_date" },
                  ]}
                  data={expiring}
                  empty="No expiring subscriptions in range"
                />
              </Card>

              <Card
                title="Reminders (exactly 2 days before)"
                action={
                  <Button variant="outline" onClick={loadRemind2d}>
                    Load due
                  </Button>
                }
              >
                <Table
                  columns={[
                    { header: "Student", accessor: "full_name" },
                    { header: "Plan", accessor: "plan_name" },
                    { header: "End", accessor: "end_date" },
                  ]}
                  data={remind2d}
                  empty="No reminders due today"
                />
              </Card>
            </>
          )}
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded-2xl shadow-lg">
          {toast}
        </div>
      )}

      <footer className="text-center text-xs text-neutral-500 py-8">
        API Base: {API_BASE}
      </footer>
    </div>
  );
}
