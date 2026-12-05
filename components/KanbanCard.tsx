"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarDays, GripVertical, Trash2 } from "lucide-react";
import { getInitials } from "@/lib/board-reducer";
import { DueStatus, formatDueDate, getDueStatus, toISODate } from "@/lib/card-utils";
import { Card, ColumnId, Priority } from "@/lib/types";

const PRIORITY_STYLES: Record<Priority, string> = {
  high: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-400/30",
  medium:
    "bg-amber-50 text-amber-800 ring-amber-600/25 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/30",
  low: "bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-400/30",
};

const DUE_STYLES: Record<DueStatus | "done", string> = {
  overdue: "text-rose-600 dark:text-rose-400",
  today: "text-amber-700 dark:text-amber-300",
  upcoming: "text-slate-500 dark:text-slate-400",
  done: "text-slate-400 line-through dark:text-slate-500",
};

const DUE_PREFIX: Record<DueStatus | "done", string> = {
  overdue: "Overdue",
  today: "Due today",
  upcoming: "Due",
  done: "Due",
};

const ASSIGNEE_TONES = [
  "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800/80",
  "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800/80",
  "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800/80",
] as const;

function getAssigneeTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % ASSIGNEE_TONES.length;
  }
  return ASSIGNEE_TONES[Math.abs(hash) % ASSIGNEE_TONES.length];
}

interface CardBodyProps {
  card: Card;
  onDelete?: () => void;
  isOverlay?: boolean;
  isDone?: boolean;
}

export function CardBody({ card, onDelete, isOverlay = false, isDone = false }: CardBodyProps) {
  const tone = getAssigneeTone(card.assignee);
  const dueStatus = card.dueDate
    ? isDone
      ? "done"
      : getDueStatus(card.dueDate, toISODate(new Date()))
    : null;

  return (
    <div
      className={`group relative rounded-xl border p-3.5 transition-all duration-150 ${
        isOverlay
          ? "border-indigo-500 bg-white shadow-xl shadow-indigo-950/15 ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-slate-800 dark:shadow-black/50"
          : "border-slate-200/90 bg-white shadow-xs hover:border-indigo-300 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-700/80 dark:bg-slate-800/90 dark:hover:border-indigo-500/60 dark:hover:shadow-black/30"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-1.5">
          <GripVertical
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-400 dark:text-slate-600 dark:group-hover:text-indigo-400"
            aria-hidden="true"
          />
          <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
            {card.title}
          </h3>
        </div>

        {onDelete && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label={`Delete ${card.title}`}
            className="shrink-0 rounded-lg p-1 text-slate-400 opacity-75 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-indigo-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="mt-2 pl-5.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {card.details}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2 pl-5.5">
        <span
          className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${PRIORITY_STYLES[card.priority]}`}
        >
          {card.priority}
        </span>
        {card.dueDate && dueStatus && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium ${DUE_STYLES[dueStatus]}`}
          >
            <CalendarDays className="h-3 w-3" aria-hidden="true" />
            {DUE_PREFIX[dueStatus]} {formatDueDate(card.dueDate)}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex items-center gap-2 pl-5.5">
        <span
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold tracking-tight ${tone}`}
          aria-hidden="true"
        >
          {getInitials(card.assignee)}
        </span>
        <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
          {card.assignee}
        </span>
      </div>
    </div>
  );
}

interface KanbanCardProps {
  card: Card;
  columnId: ColumnId;
  onDelete: (columnId: ColumnId, cardId: string) => void;
}

export function KanbanCard({ card, columnId, onDelete }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      className={`cursor-grab active:cursor-grabbing touch-none ${
        isDragging ? "opacity-35" : "opacity-100"
      }`}
      {...attributes}
      {...listeners}
      aria-label={`${card.title}, assigned to ${card.assignee}`}
    >
      <CardBody
        card={card}
        isDone={columnId === "done"}
        onDelete={() => onDelete(columnId, card.id)}
      />
    </div>
  );
}
