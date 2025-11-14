import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, CalendarClock, CreditCard, BellRing } from "lucide-react";

const item = (to, label, Icon) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-2 px-3 py-2 rounded-xl text-sm 
       ${isActive ? "bg-neutral-900 text-white dark:bg-white dark:text-black" : "hover:bg-neutral-100 dark:hover:bg-neutral-800"}`
    }
  >
    <Icon size={16} />
    <span>{label}</span>
  </NavLink>
);

export default function Sidebar() {
  return (
    <nav className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-neutral-900/60 p-2">
      <div className="grid gap-1">
        {item("/", "Dashboard", LayoutDashboard)}
        {item("/students", "Students", Users)}
        {item("/plans", "Plans", CalendarClock)}
        {item("/subscriptions", "Subscriptions", CreditCard)}
        {item("/expiring", "Expiring / Reminders", BellRing)}
      </div>
    </nav>
  );
}
