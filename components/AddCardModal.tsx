"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import { X } from "lucide-react";
import { PRIORITIES } from "@/lib/card-utils";
import { Column, ColumnId, Priority } from "@/lib/types";

interface AddCardModalProps {
  initialColumnId: ColumnId;
  columns: Column[];
  suggestedAssignees: string[];
  onClose: () => void;
  onAdd: (payload: {
    columnId: ColumnId;
    title: string;
    details: string;
    assignee: string;
    priority: Priority;
    dueDate: string;
  }) => void;
}

export function AddCardModal({
  initialColumnId,
  columns,
  suggestedAssignees,
  onClose,
  onAdd,
}: AddCardModalProps) {
  const [columnId, setColumnId] = useState<ColumnId>(initialColumnId);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const canSubmit = title.trim().length > 0 && assignee.trim().length > 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onAdd({
      columnId,
      title: title.trim(),
      details: details.trim(),
      assignee: assignee.trim(),
      priority,
      dueDate,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-card-heading"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-slate-800">
          <h2
            id="add-card-heading"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            New Task Card
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="card-column"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Column
            </label>
            <select
              id="card-column"
              value={columnId}
              onChange={(e) => setColumnId(e.target.value as ColumnId)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="card-title"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="card-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="card-details"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Details
            </label>
            <textarea
              id="card-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the scope or acceptance notes"
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="card-assignee"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
            >
              Responsible Person
            </label>
            <input
              id="card-assignee"
              type="text"
              required
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Assign team member"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {suggestedAssignees.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {suggestedAssignees.map((person) => (
                  <button
                    key={person}
                    type="button"
                    onClick={() => setAssignee(person)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      assignee.trim() === person
                        ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-slate-950"
                        : "border-slate-200 bg-slate-100 text-slate-700 hover:border-teal-500 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
                    }`}
                  >
                    {person}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <fieldset>
              <legend className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Priority
              </legend>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-slate-300 p-1 dark:border-slate-700">
                {PRIORITIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={priority === level}
                    onClick={() => setPriority(level)}
                    className={`rounded-lg py-1 text-xs font-medium capitalize transition-colors ${
                      priority === level
                        ? "bg-indigo-600 text-white dark:bg-indigo-500"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="card-due-date"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
              >
                Due Date
              </label>
              <input
                id="card-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Create card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
