import React from "react";

export default function Table({ columns, data = [], empty = "No data" }) {
  return (
    <div className="overflow-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
      <table className="w-full text-sm">
        <thead className="bg-neutral-50 dark:bg-neutral-900/40">
          <tr>
            {columns.map((c) => (
              <th key={c.key || c.header} className="text-left px-3 py-2 font-medium whitespace-nowrap">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td className="px-3 py-6 text-neutral-500" colSpan={columns.length}>{empty}</td></tr>
          ) : data.map((row, i) => (
            <tr key={i} className="border-t border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
              {columns.map((c) => (
                <td key={c.key || c.header} className="px-3 py-2 whitespace-nowrap">
                  {c.render ? c.render(row) : row[c.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
