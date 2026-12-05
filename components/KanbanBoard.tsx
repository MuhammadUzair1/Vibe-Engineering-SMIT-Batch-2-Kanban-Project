"use client";

import { use, useReducer, useState, useEffect, useMemo } from "react";
import { browser } from "react-dom";
import {
  CollisionDetection,
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Moon, Plus, RotateCcw, Sun } from "lucide-react";
import { boardReducer, findColumnIdByCardId } from "@/lib/board-reducer";
import { INITIAL_BOARD_STATE } from "@/lib/seed-data";
import { CardFilters, EMPTY_FILTERS, hasActiveFilters, matchesFilters } from "@/lib/card-utils";
import { BoardState, Card, ColumnId } from "@/lib/types";
import { AddCardModal } from "./AddCardModal";
import { BoardToolbar } from "./BoardToolbar";
import { CardBody } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";

// Prefer the droppable under the pointer; keyboard drags have no pointer, so fall back.
const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length > 0 ? hits : closestCorners(args);
};

export const STORAGE_KEY = "meridian-board";

function loadBoard(): BoardState {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : INITIAL_BOARD_STATE;
}

export function KanbanBoard() {
  use(browser("The board is saved in localStorage and due dates depend on today."));
  const [board, dispatch] = useReducer(boardReducer, undefined, loadBoard);
  const [filters, setFilters] = useState<CardFilters>(EMPTY_FILTERS);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [modalColumnId, setModalColumnId] = useState<ColumnId | null>(null);
  const [overColumnId, setOverColumnId] = useState<ColumnId | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  }, [board]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const columnIds = useMemo(
    () => new Set<string>(board.columns.map((column) => column.id)),
    [board.columns]
  );

  const activeCard: Card | null = useMemo(() => {
    if (!activeCardId) return null;
    for (const column of board.columns) {
      const found = column.cards.find((card) => card.id === activeCardId);
      if (found) return found;
    }
    return null;
  }, [activeCardId, board.columns]);

  const totalCards = useMemo(
    () => board.columns.reduce((sum, column) => sum + column.cards.length, 0),
    [board.columns]
  );

  const suggestedAssignees = useMemo(() => {
    const unique = new Set<string>();
    for (const column of board.columns) {
      for (const card of column.cards) {
        unique.add(card.assignee);
      }
    }
    return Array.from(unique);
  }, [board.columns]);

  const isFiltered = hasActiveFilters(filters);

  const visibleCards = useMemo(
    () =>
      new Map(
        board.columns.map((column) => [
          column.id,
          column.cards.filter((card) => matchesFilters(card, filters)),
        ])
      ),
    [board.columns, filters]
  );

  const visibleCount = Array.from(visibleCards.values()).reduce(
    (sum, cards) => sum + cards.length,
    0
  );

  function handleReset() {
    if (window.confirm("Reset the board to the demo data? Your changes will be lost.")) {
      dispatch({ type: "RESET" });
      setFilters(EMPTY_FILTERS);
    }
  }

  function resolveColumnId(id: string): ColumnId | null {
    return columnIds.has(id) ? (id as ColumnId) : findColumnIdByCardId(board, id);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragOver({ over }: DragOverEvent) {
    setOverColumnId(over ? resolveColumnId(String(over.id)) : null);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveCardId(null);
    setOverColumnId(null);
    if (!over) return;

    const cardId = String(active.id);
    const overId = String(over.id);
    const sourceColumnId = findColumnIdByCardId(board, cardId);
    const targetColumnId = resolveColumnId(overId);
    if (!sourceColumnId || !targetColumnId) return;

    const targetCards = board.columns.find((c) => c.id === targetColumnId)!.cards;
    const targetIndex = columnIds.has(overId)
      ? targetCards.length
      : targetCards.findIndex((card) => card.id === overId);

    dispatch({ type: "MOVE_CARD", cardId, sourceColumnId, targetColumnId, targetIndex });
  }

  function handleDragCancel() {
    setActiveCardId(null);
    setOverColumnId(null);
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-br from-slate-100 via-slate-50 to-indigo-50/50 text-slate-900 transition-colors duration-200 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/30 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 dark:bg-indigo-500">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="5" height="16" rx="1.5" />
                <rect x="10" y="4" width="5" height="11" rx="1.5" />
                <rect x="17" y="4" width="4" height="14" rx="1.5" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Meridian
                </h1>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-400/30">
                  {totalCards} {totalCards === 1 ? "Card" : "Cards"}
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                Changes are saved in this browser. Click any column title to rename.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setModalColumnId("todo")}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Card
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset board"
              title="Reset board to demo data"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-rose-300 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-rose-400/60 dark:hover:text-rose-300"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Reset board</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-amber-400 hover:bg-amber-50/50 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400/60 dark:hover:bg-slate-800 dark:hover:text-amber-300"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>Day</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  <span>Night</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
        <BoardToolbar
          filters={filters}
          assignees={suggestedAssignees}
          visibleCount={visibleCount}
          totalCount={totalCards}
          onChange={setFilters}
        />

        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {board.columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={visibleCards.get(column.id)!}
                isFiltered={isFiltered}
                isDropTarget={activeCardId !== null && overColumnId === column.id}
                onRename={(columnId, title) =>
                  dispatch({ type: "RENAME_COLUMN", columnId, title })
                }
                onDeleteCard={(columnId, cardId) =>
                  dispatch({ type: "DELETE_CARD", columnId, cardId })
                }
                onOpenAddCard={(columnId) => setModalColumnId(columnId)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <CardBody card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {modalColumnId !== null && (
        <AddCardModal
          key={modalColumnId}
          initialColumnId={modalColumnId}
          columns={board.columns}
          suggestedAssignees={suggestedAssignees}
          onClose={() => setModalColumnId(null)}
          onAdd={(payload) => dispatch({ type: "ADD_CARD", ...payload })}
        />
      )}
    </div>
  );
}
