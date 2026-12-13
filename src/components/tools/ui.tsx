"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";

export const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

export const bytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`;

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Num({
  label, value, onChange, hint, min, step,
}: { label: string; value: string; onChange: (v: string) => void; hint?: string; min?: number; step?: number | "any" }) {
  return (
    <Field label={label} hint={hint}>
      <input type="number" inputMode="decimal" min={min} step={step ?? "any"} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Sel({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </Field>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function Seg<T extends string>({
  value, onChange, options, label,
}: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}

export function Btn({
  children, onClick, ghost, small, disabled,
}: { children: ReactNode; onClick?: () => void; ghost?: boolean; small?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={`btn${ghost ? " ghost" : ""}${small ? " sm" : ""}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function CopyBtn({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Btn
      ghost
      small
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1300);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
    >
      {done ? "Copied" : label}
    </Btn>
  );
}

export function Output({ value, label = "Result", rows = 8, mono }: { value: string; label?: string; rows?: number; mono?: boolean }) {
  return (
    <div className="field">
      <div className="field-row">
        <span className="field-label">{label}</span>
        <CopyBtn text={value} />
      </div>
      <textarea className={mono ? "mono" : undefined} readOnly rows={rows} value={value} aria-label={label} />
    </div>
  );
}

export function Stats({ children }: { children: ReactNode }) {
  return <div className="stats">{children}</div>;
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="note-box error" role="alert">{children}</p>;
}

/** A two-part proportion bar, e.g. principal vs interest. */
export function Split({ a, b, aLabel, bLabel }: { a: number; b: number; aLabel: string; bLabel: string }) {
  const total = a + b;
  const pct = total > 0 ? Math.max(0, Math.min(100, (a / total) * 100)) : 0;
  return (
    <div>
      <div className="bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
      <div className="legend">
        <span><i className="dot a" />{aLabel} {pct.toFixed(0)}%</span>
        <span><i className="dot b" />{bLabel} {(100 - pct).toFixed(0)}%</span>
      </div>
    </div>
  );
}

export function Drop({
  accept, multiple, onFiles, children,
}: { accept: string; multiple?: boolean; onFiles: (f: File[]) => void; children: ReactNode }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => {
    if (list && list.length) onFiles(Array.from(list));
  };
  return (
    <div
      className={`drop${over ? " over" : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => ref.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          ref.current?.click();
        }
      }}
      onDragOver={(e: DragEvent) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e: DragEvent) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
    >
      <input ref={ref} type="file" accept={accept} multiple={multiple} hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      {children}
    </div>
  );
}
