import React from "react";
export default function Card({ title, actions, children }) {
  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-neutral-900/60 backdrop-blur shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-800">
        <h3 className="font-semibold">{title}</h3>
        <div className="flex gap-2">{actions}</div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
