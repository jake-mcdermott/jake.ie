"use client";
import React, { useRef, useState } from "react";

export default function UploadCard({
  onFile,
  error,
  // defaults = AIB styling/text
  title = "Upload your File",
  buttonLabel = "📂 Choose File",
  tip = "Tip: Export from Bank as CSV or XLSX. We infer dates, debit/credit, balance and auto-categorise common spend.",
  accept = ".csv,.tsv,text/csv,text/tab-separated-values",
  inputId = "bank-upload",
}: {
  onFile: (f: File) => void;
  error?: string;
  title?: string;
  buttonLabel?: string;
  tip?: string;
  accept?: string;
  inputId?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [drag, setDrag] = useState(false);

  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-full max-w-2xl">
        <label
          htmlFor={inputId}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onFile(f);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          className={[
            "block rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition",
            drag
              ? "border-emerald-400 bg-emerald-400/10"
              : "border-neutral-700 hover:border-neutral-500 bg-neutral-900",
          ].join(" ")}
        >
          <div className="text-2xl font-semibold mb-2">{title}</div>
          <p className="text-neutral-400 mb-6">
            Drag & drop your exported statement here, or click to choose a file.
          </p>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold transition"
            onClick={() => inputRef.current?.click()}
          >
            {buttonLabel}
          </button>
          <input
            id={inputId}
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
            }}
            className="hidden"
          />
        </label>
        {error && <div className="mt-4 text-sm text-rose-400 text-center">{error}</div>}
        <div className="mt-6 text-xs text-neutral-500 text-center leading-relaxed">{tip}</div>
      </div>
    </div>
  );
}
