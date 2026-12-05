"use client";

import { useState, useRef, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import { Card, Column, ColumnId } from "@/lib/types";
import { KanbanCard } from "./KanbanCard";

const COLUMN_ACCENTS: Record<ColumnId, string> = {
  backlog: "bg-slate-400 dark:bg-slate-500",
  todo: "bg-indigo-600 dark:bg-indigo-400",
  "in-progress": "bg-amber-500 dark:bg-amber-400",
  "in-review": "bg-indigo-400 dark:bg-indigo-300",
  done: "bg-teal-600 dark:bg-teal-400",
};

interface KanbanColumnProps {
  column: Column;
  /** The column's cards that pass the active search and filters. */
  cards: Card[];
  isFiltered: boolean;
  isDropTarget: boolean;
  onRename: (columnId: ColumnId, title: string) => void;
  onDeleteCard: (columnId: ColumnId, cardId: string) => void;
  onOpenAddCard: (columnId: ColumnId) => void;
}

export function KanbanColumn({
  column,
  cards,
  isFiltered,
  isDropTarget,
  onRename,
  onDeleteCard,
  onOpenAddCard,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef } = useDroppable({ id: column.id });

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    setDraftTitle(column.title);
    setIsEditing(true);
  }

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRename(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  }

  function cancelRename() {
    setDraftTitle(column.title);
    setIsEditing(false);
  }

  return (
    <section
      ref={setNodeRef}
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className={`flex min-h-48 flex-col md:min-h-[460px] rounded-2xl border transition-colors duration-150 ${
        isDropTarget
          ? "border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/30"
          : "border-slate-200/90 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-900/80"
      }`}
    >
      <div className={`h-1.5 w-full rounded-t-2xl ${COLUMN_ACCENTS[column.id]}`} />

      <div className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelRename();
                }
              }}
              aria-label="Column name"
              maxLength={40}
              className="w-full rounded-lg border border-indigo-500 bg-white px-2 py-1 text-sm font-semibold text-slate-900 outline-none ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-slate-800 dark:text-slate-100"
            />
          ) : (
            <button
              type="button"
              onClick={startEditing}
              title="Click to rename column"
              aria-label={`Rename ${column.title} column`}
              className="group/title flex min-w-0 items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left transition-colors hover:bg-slate-200/60 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800"
            >
              <h2 className="truncate text-sm font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                {column.title}
              </h2>
              <Pencil
                className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover/title:opacity-100 dark:text-slate-500"
                aria-hidden="true"
              />
            </button>
          )}

          <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-slate-200/80 px-1.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {cards.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenAddCard(column.id)}
          aria-label={`Add card to ${column.title}`}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-100 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-slate-400 dark:hover:bg-indigo-950/70 dark:hover:text-indigo-300"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-3 pb-3">
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.length > 0 ? (
            cards.map((card) => (
              <KanbanCard
                key={card.id}
                card={card}
                columnId={column.id}
                onDelete={onDeleteCard}
              />
            ))
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 p-4 text-center text-xs text-slate-400 dark:border-slate-700/80 dark:text-slate-500">
              {isFiltered ? "No matching cards" : "Drop card here"}
            </div>
          )}
        </SortableContext>
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => onOpenAddCard(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-transparent py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add card
        </button>
      </div>
    </section>
  );
}
