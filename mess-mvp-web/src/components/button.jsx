import React from "react";
const cx = (...c) => c.filter(Boolean).join(" ");

export default function Button({ children, variant = "primary", className, ...props }) {
  const variants = {
    primary: "bg-neutral-900 text-white hover:bg-neutral-800 active:bg-black dark:bg-white dark:text-black dark:hover:bg-neutral-200",
    outline: "border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800",
    ghost: "hover:bg-neutral-100 dark:hover:bg-neutral-800",
  };
  return (
    <button
      {...props}
      className={cx("px-3 py-2 rounded-xl text-sm transition-all active:scale-[0.98]", variants[variant], className)}
    >
      {children}
    </button>
  );
}
