"use client";
import { useState, type ReactNode } from "react";

type Tab = { label: string; count: number; help: string; content: ReactNode };

/** Due schede, ciascuna con una riga che spiega cosa contiene. */
export function SignalTabs({ tabs }: { tabs: Tab[] }) {
  const [on, setOn] = useState(0);
  return (
    <>
      <div className="sig-tabs" role="tablist">
        {tabs.map((t, i) => <button key={t.label} type="button" role="tab" aria-selected={on === i} onClick={() => setOn(i)}>{t.label} <em>{t.count}</em></button>)}
      </div>
      <p className="dx-note">{tabs[on].help}</p>
      <div role="tabpanel">{tabs[on].content}</div>
    </>
  );
}
