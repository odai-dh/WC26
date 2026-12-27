"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import {
  type BracketSlot,
  createBracket,
  deleteBracket,
  duplicateBracket,
  getActiveSlotId,
  listSlots,
  renameBracket,
  setActiveSlot,
} from "@/lib/storage";
import { cn } from "@/lib/cn";
import { useDialog } from "@/components/ui/Dialog";

export function BracketSwitcher() {
  const { confirm, prompt } = useDialog();
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState<BracketSlot[]>([]);
  const [activeId, setActiveId] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const refresh = () => {
    setSlots(listSlots());
    setActiveId(getActiveSlotId());
  };

  useEffect(() => {
    refresh();
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const active = slots.find((s) => s.id === activeId);

  const switchTo = (id: string) => {
    if (id === activeId) return setOpen(false);
    setActiveSlot(id);
    window.location.reload();
  };

  const onNew = async () => {
    const name = await prompt({
      title: "New bracket",
      defaultValue: `Bracket ${slots.length + 1}`,
      placeholder: "Bracket name",
      confirmLabel: "Create",
    });
    if (name === null) return;
    setActiveSlot(createBracket(name || undefined));
    window.location.reload();
  };

  const onDuplicate = async (id: string) => {
    const src = slots.find((s) => s.id === id);
    const name = await prompt({
      title: "Duplicate bracket",
      defaultValue: `${src?.name ?? "Bracket"} copy`,
      placeholder: "Copy name",
      confirmLabel: "Duplicate",
    });
    if (name === null) return;
    setActiveSlot(duplicateBracket(id, name || undefined));
    window.location.reload();
  };

  const onRename = async (id: string) => {
    const src = slots.find((s) => s.id === id);
    const name = await prompt({
      title: "Rename bracket",
      defaultValue: src?.name ?? "",
      placeholder: "Bracket name",
      confirmLabel: "Rename",
    });
    if (name === null || !name.trim()) return;
    renameBracket(id, name);
    refresh();
  };

  const onDelete = async (id: string) => {
    const src = slots.find((s) => s.id === id);
    const ok = await confirm({
      title: "Delete bracket?",
      message: `"${src?.name}" and all of its picks will be removed.`,
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    const next = deleteBracket(id);
    if (id === activeId) {
      setActiveSlot(next);
      window.location.reload();
    } else {
      refresh();
    }
  };

  if (!hydrated) return <div className="h-9 w-28 border border-paper/40" />;

  const iconButton =
    "flex h-11 w-9 shrink-0 items-center justify-center text-ink-soft hover:text-ink";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 max-w-[46vw] items-center gap-2 border border-paper/60 px-3 text-[15px] font-medium transition-colors hover:bg-paper hover:text-ink"
        aria-label={`Switch bracket, now on ${active?.name ?? "none"}`}
        aria-expanded={open}
      >
        <span className="max-w-[160px] truncate">{active?.name ?? "No name"}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0", open && "rotate-180")} />
      </button>

      {open && (
        <div className="sheet absolute right-0 z-50 mt-1 w-80 max-w-[calc(100vw-2rem)] border-2 border-ink">
          <div className="max-h-72 overflow-y-auto">
            {slots.map((s) => (
              <div
                key={s.id}
                className="flex items-center border-b border-rule pr-1 hover:bg-paper-shade"
              >
                <button
                  type="button"
                  onClick={() => switchTo(s.id)}
                  aria-current={s.id === activeId ? "true" : undefined}
                  className="flex h-11 min-w-0 flex-1 items-center gap-2 pl-3 text-left text-[15px] font-medium"
                >
                  <span className="w-4 shrink-0">
                    {s.id === activeId && (
                      <Check className="h-4 w-4 text-pen" strokeWidth={3} />
                    )}
                  </span>
                  <span className="truncate">{s.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRename(s.id)}
                  className={iconButton}
                  aria-label={`Rename ${s.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(s.id)}
                  className={iconButton}
                  aria-label={`Duplicate ${s.name}`}
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(s.id)}
                  className={cn(iconButton, "hover:text-danger")}
                  aria-label={`Delete ${s.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={onNew}
            className="flex h-11 w-full items-center gap-2 px-3 text-[15px] font-semibold hover:bg-marker"
          >
            <Plus className="h-4 w-4" />
            New bracket
          </button>
        </div>
      )}
    </div>
  );
}
