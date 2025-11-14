import React from "react";
import Card from "./components/Card";
import Table from "../components/Table";
import Button from "./components/Button";
import { api } from "../App";

export default function Expiring() {
  const [days, setDays] = React.useState(7);
  const [expiring, setExpiring] = React.useState([]);
  const [remind, setRemind] = React.useState([]);

  const loadExp = async () => {
    const r = await api(`/subscriptions/expiring?days=${days}`);
    setExpiring(r.expiring || []);
  };
  const loadR = async () => {
    const r = await api(`/subscriptions/remind-2d`);
    setRemind(r.remind || []);
  };

  return (
    <>
      <Card
        title="Expiring within X days"
        actions={
          <div className="flex items-end gap-2">
            <label className="grid gap-1 text-sm">
              <span>Days</span>
              <input type="number" min={0} className="px-3 py-2 rounded-xl border" value={days} onChange={(e)=>setDays(Number(e.target.value))}/>
            </label>
            <Button onClick={loadExp}>Check</Button>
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

      <Card title="Reminders due today (T-2)" actions={<Button variant="outline" onClick={loadR}>Load</Button>}>
        <Table
          columns={[
            { header: "Student", accessor: "full_name" },
            { header: "Plan", accessor: "plan_name" },
            { header: "End", accessor: "end_date" },
          ]}
          data={remind}
          empty="No reminders due"
        />
      </Card>
    </>
  );
}
