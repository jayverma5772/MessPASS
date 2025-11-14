import React from "react";
import Card from "./components/Card";
import { RevenueLine, ActiveBar } from "../components/Charts";
import { api } from "../App";

export default function Dashboard() {
  const [counts, setCounts] = React.useState({ students: "—", plans: "—", subs: "—" });
  React.useEffect(() => {
    (async () => {
      const st = await api("/students");
      const pl = await api("/plans");
      const su = await api("/subscriptions");
      setCounts({
        students: st.students?.length ?? 0,
        plans: pl.plans?.length ?? 0,
        subs: su.subscriptions?.length ?? 0,
      });
    })();
  }, []);

  // demo chart data – wire to /reports endpoints later
  const revenue = [
    { label: "Jan", value: 22_000 },
    { label: "Feb", value: 18_500 },
    { label: "Mar", value: 25_400 },
    { label: "Apr", value: 23_100 },
  ];
  const active = [
    { label: "Active", value: Number(counts.subs) || 0 },
    { label: "Expired", value: 3 }, // plug real numbers when you add /reports
  ];

  return (
    <>
      <div className="grid sm:grid-cols-3 gap-4">
        <Card title="Students"><div className="text-3xl font-semibold">{counts.students}</div></Card>
        <Card title="Plans"><div className="text-3xl font-semibold">{counts.plans}</div></Card>
        <Card title="Subscriptions"><div className="text-3xl font-semibold">{counts.subs}</div></Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Revenue (demo)"><RevenueLine data={revenue} /></Card>
        <Card title="Subscriptions: Active vs Expired (demo)"><ActiveBar data={active} /></Card>
      </div>
    </>
  );
}
