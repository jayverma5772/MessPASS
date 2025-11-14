import React from "react";
import Card from "./components/Card";
import Table from "../components/Table";
import Button from "./components/Button";
import { api } from "../App";

export default function Students() {
  const [students, setStudents] = React.useState([]);
  const [form, setForm] = React.useState({ full_name: "", phone: "", email: "" });

  async function load() {
    const r = await api("/students");
    setStudents(r.students || []);
  }
  React.useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    await api("/students/add", { method: "POST", body: JSON.stringify(form) });
    setForm({ full_name: "", phone: "", email: "" });
    load();
  }

  return (
    <>
      <Card title="Add Student">
        <form onSubmit={add} className="grid sm:grid-cols-3 gap-3">
          <label className="grid gap-1 text-sm">
            <span>Full name</span>
            <input className="px-3 py-2 rounded-xl border" value={form.full_name} onChange={(e)=>setForm({...form,full_name:e.target.value})} required />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Phone</span>
            <input className="px-3 py-2 rounded-xl border" value={form.phone} onChange={(e)=>setForm({...form,phone:e.target.value})} required />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Email</span>
            <input className="px-3 py-2 rounded-xl border" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} />
          </label>
          <div className="sm:col-span-3"><Button type="submit">Save</Button></div>
        </form>
      </Card>

      <Card title="All Students">
        <Table
          columns={[
            { header: "ID", accessor: "id" },
            { header: "Name", accessor: "full_name" },
            { header: "Phone", accessor: "phone" },
            { header: "Email", accessor: "email" },
            { header: "Status", accessor: "status" },
          ]}
          data={students}
          empty="No students yet"
        />
      </Card>
    </>
  );
}
