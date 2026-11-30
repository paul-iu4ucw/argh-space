"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

export type StationItem = { id: string; name: string; href: string; online: boolean; cls: string | null; q: string; color: string };
type Labels = { choose: string; search: string; none: string; online: string; offline: string };

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function Row({ s, L }: { s: StationItem; L: Labels }) {
  return (
    <>
      <i className={`dx-dot ${s.online ? "on" : ""}`} title={s.online ? L.online : L.offline} />
      <span className="sp-name">{s.name}</span>
      {s.cls && <i className="dx-cls" style={{ background: s.color }}>{s.cls}</i>}
      <b>{s.q}</b>
    </>
  );
}

/** Scelta della stazione: chiuso mostra quella attiva, aperto ha la ricerca e un elenco che scorre. */
export function StationPicker({ items, current, labels }: { items: StationItem[]; current: string; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const active = items.find((s) => s.id === current) ?? items[0];
  const list = items.filter((s) => plain(s.name + " " + s.id).includes(plain(q.trim())));
  const close = () => { setOpen(false); setQ(""); };

  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div className="sp" ref={box}>
      <button type="button" className="sp-btn" aria-expanded={open} aria-label={labels.choose} onClick={() => (open ? close() : setOpen(true))}>
        <Row s={active} L={labels} />
        <ChevronDown size={16} className={open ? "rot" : ""} />
      </button>
      {open && (
        <div className="sp-panel">
          <label className="sp-search"><Search size={15} />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search} aria-label={labels.search} />
          </label>
          <ul>
            {list.map((s) => (
              <li key={s.id}><Link href={s.href} aria-current={s.id === current ? "true" : undefined} onClick={close}><Row s={s} L={labels} /></Link></li>
            ))}
          </ul>
          {list.length === 0 && <p>{labels.none}</p>}
        </div>
      )}
    </div>
  );
}
