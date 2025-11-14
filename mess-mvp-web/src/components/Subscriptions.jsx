import React from "react";
import Card from "./components/Card";
import Table from "../components/Table";
import Button from "./components/Button";
import { api } from "../App";

export default function Subscriptions() {
  const [subs, setSubs] = React.useState([]);
  const [students, setStudents] = React.useState([]);
  const [plans, setPlans] = React.useState([]);
  const [form, setForm] = React.useState({ student_id: "", plan_id: "", start_date: "" });

  async function loadAll() {
    const s = await api("/subscriptions");
    const st = await api("/students");
    const pl = await api("/plans");
    setSubs(s.subscriptions || []);
    setStudents(st.students || []);
    setPlans(pl.plans || []);
  }
  React.useEffect(() => { loadAll(); }, []);

  async function add(e) {
    e.preventDefault();
    await api("/subscriptions/add", {
      method: "POST",
      body: JSON.stringify({
        student_id: Number(form.student_id),
        plan_id: Number(form.plan_id),
        start_date: form.start_date,
      }),
    });
    setForm({ student_id: "", plan_id: "", start_date: "" });
    loadAll();
  }

  return (
    <>
      <Card title="New Subscription">
        <form onSubmit={add} className="grid sm:grid-cols-4 gap-3">
          <label className="grid gap-1 text-sm">
            <span>Student</span>
            <select className="px-3 py-2 rounded-xl border" value={form.student_id} onChange={(e)=>setForm({...form,student_id:e.target.value})} required>
              <option value="">Select student</option>
              {students.map((s)=> <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span>Plan</span>
            <select className="px-3 py-2 rounded-xl border" value={form.plan_id} onChange={(e)=>setForm({...form,plan_id:e.target.value})} required>
              <option value="">Select plan</option>
              {plans.map((p)=> <option key={p.id} value={p.id}>{p.name} ({p.duration_days}d)</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span>Start date</span>
            <input type="date" className="px-3 py-2 rounded-xl border" value={form.start_date} onChange={(e)=>setForm({...form,start_date:e.target.value})} required />
          </label>
          <div className="sm:col-span-4"><Button type="submit">Create</Button></div>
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
          data={subs}
          empty="No subscriptions yet"
        />
      </Card>
    </>
  );
}
