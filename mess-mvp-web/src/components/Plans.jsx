import React from "react";
import Card from "./components/Card";
import Table from "../components/Table";
import { api } from "../App";

export default function Plans() {
  const [plans, setPlans] = React.useState([]);
  React.useEffect(() => { (async ()=> setPlans((await api("/plans")).plans || []))(); }, []);

  return (
    <Card title="Plans">
      <Table
        columns={[
          { header: "ID", accessor: "id" },
          { header: "Name", accessor: "name" },
          { header: "Duration (days)", accessor: "duration_days" },
          { header: "Base Price", accessor: "base_price" },
          { header: "Active", render: (r) => (r.is_active ? "Yes" : "No") },
        ]}
        data={plans}
        empty="No plans found"
      />
    </Card>
  );
}
