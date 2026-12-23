"use client";

import { Fragment } from "react";
import { flexRender } from "@tanstack/react-table";
import { ChevronRight } from "lucide-react";
import type { DataTableInstance } from "@/components/data-table/types";

type TableRecord = Record<string, unknown>;
type CardRow = ReturnType<DataTableInstance<TableRecord>["getRowModel"]>["rows"][number];
type CardCell = ReturnType<CardRow["getVisibleCells"]>[number];

/** First visible column in this list becomes the card title. */
const titleColumnIds = ["name", "employeeName", "username", "title", "code"];
const maxMetaFields = 3;

function renderCell(cell: CardCell) {
  return flexRender(cell.column.columnDef.cell, cell.getContext());
}

/** Phone layout for `DataTable`: one card per row instead of a horizontally scrolling table. */
export function DataTableMobileCards({
  rows,
  columnLabels,
  emptyMessage,
  onOpen,
  renderActions,
}: {
  rows: CardRow[];
  columnLabels: Record<string, string>;
  emptyMessage: string;
  onOpen: (record: TableRecord) => void;
  /** Row action menu. Without it the card shows a chevron. */
  renderActions?: (record: TableRecord) => React.ReactNode;
}) {
  if (!rows.length) {
    return <p className="flex h-20 items-center justify-center text-center text-xs text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row) => {
        const cells = row.getVisibleCells().filter((cell) => cell.column.id !== "actions");
        const titleCell =
          titleColumnIds.map((id) => cells.find((cell) => cell.column.id === id)).find(Boolean) ?? cells[0];
        const codeCell = cells.find((cell) => cell.column.id === "code" && cell !== titleCell);
        const metaCells = cells.filter((cell) => cell !== titleCell && cell !== codeCell).slice(0, maxMetaFields);

        return (
          <li
            key={row.id}
            className="cursor-pointer rounded-xl border border-border bg-card p-3.5 shadow-e1"
            onClick={() => onOpen(row.original)}
          >
            <div className="flex items-start gap-2.5">
              {/* No onClick: the click bubbles to the card. The button gives keyboard access. */}
              <button
                type="button"
                className="min-w-0 flex-1 cursor-pointer rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
              >
                <span className="block text-sm font-semibold break-words">
                  {titleCell ? renderCell(titleCell) : null}
                </span>
                {codeCell ? (
                  <span className="mt-0.5 block text-xs text-muted-foreground">{renderCell(codeCell)}</span>
                ) : null}
              </button>
              {renderActions ? (
                renderActions(row.original)
              ) : (
                <ChevronRight className="mt-0.5 size-4 shrink-0 text-faint" />
              )}
            </div>
            {metaCells.length ? (
              <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 text-xs">
                {metaCells.map((cell) => (
                  <Fragment key={cell.id}>
                    <dt className="text-muted-foreground">{columnLabels[cell.column.id] ?? cell.column.id}</dt>
                    <dd className="min-w-0 break-words">{renderCell(cell)}</dd>
                  </Fragment>
                ))}
              </dl>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
