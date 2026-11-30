"use client";
import { useTransition } from "react";
import { saveHeatScale } from "@/lib/dash-actions";

export function HeatScale({ value, label, abs, rel }: { value: "abs" | "rel"; label: string; abs: string; rel: string }) {
  const [pending, start] = useTransition();
  return (
    <label className="heat-scale">{label}
      <select value={value} disabled={pending} onChange={(e) => start(() => saveHeatScale(e.target.value === "rel" ? "rel" : "abs"))}>
        <option value="abs">{abs}</option>
        <option value="rel">{rel}</option>
      </select>
    </label>
  );
}
