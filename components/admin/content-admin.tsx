"use client";

import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/container";

export type ContentField = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "url" | "number" | "checkbox";
  required?: boolean;
  span?: boolean;
  hint?: string;
  placeholder?: string;
};

type Row = Record<string, unknown>;
type Action = (formData: FormData) => Promise<void>;

function text(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (value === null || value === undefined) return "";
  return String(value);
}

function valueOf(row: Row, key: string): string {
  const value = row[key];
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return text(value);
}

export function ContentAlerts({
  saved,
  deleted,
  error,
}: {
  saved?: string;
  deleted?: string;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      {saved ? <Alert tone="success">Saved.</Alert> : null}
      {deleted ? <Alert tone="success">Deleted.</Alert> : null}
      {error ? (
        <Alert tone="error">
          {error === "invalid"
            ? "Check the form. A required field is missing or invalid."
            : error === "delete"
              ? "Could not delete that entry. Try again."
              : "Could not save. Try again."}
        </Alert>
      ) : null}
    </div>
  );
}

function FieldInput({
  field,
  row,
  idPrefix,
}: {
  field: ContentField;
  row?: Row;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${field.name}`;
  const className =
    "w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30";

  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          id={id}
          type="checkbox"
          name={field.name}
          defaultChecked={Boolean(row?.[field.name])}
          className="size-4 rounded border-ink/30"
        />
        {field.label}
      </label>
    );
  }

  return (
    <div className={field.span ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
      <label htmlFor={id} className="block text-sm font-medium">
        {field.label}
        {field.required ? <span className="ml-1 text-terracotta">*</span> : null}
      </label>
      {field.type === "textarea" ? (
        <textarea
          id={id}
          name={field.name}
          required={field.required}
          rows={4}
          placeholder={field.placeholder}
          defaultValue={text(row?.[field.name])}
          className={className}
        />
      ) : (
        <input
          id={id}
          name={field.name}
          type={field.type === "number" ? "number" : field.type === "url" ? "text" : "text"}
          required={field.required}
          placeholder={field.placeholder}
          defaultValue={text(row?.[field.name])}
          className={className}
        />
      )}
      {field.hint ? (
        <p className="text-xs text-warmgray">{field.hint}</p>
      ) : null}
    </div>
  );
}

function EntryForm({
  fields,
  row,
  action,
  submitLabel,
  idPrefix,
}: {
  fields: ContentField[];
  row?: Row;
  action: Action;
  submitLabel: string;
  idPrefix: string;
}) {
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {row ? <input type="hidden" name="id" value={text(row.id)} /> : null}
      {fields.map((field) => (
        <FieldInput
          key={field.name}
          field={field}
          row={row}
          idPrefix={idPrefix}
        />
      ))}
      <div className="sm:col-span-2">
        <button
          type="submit"
          className="rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export function ContentAdmin({
  heading,
  description,
  rows,
  columns,
  fields,
  saveAction,
  deleteAction,
}: {
  heading: string;
  description: string;
  rows: Row[];
  columns: string[];
  fields: ContentField[];
  saveAction: Action;
  deleteAction: Action;
}) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">{heading}</h1>
          <p className="mt-1 text-warmgray">{description}</p>
        </div>
        <p className="text-sm text-warmgray">
          {rows.length} {rows.length === 1 ? "entry" : "entries"}
        </p>
      </header>

      <Card className="p-5">
        <details open={rows.length === 0}>
          <summary className="cursor-pointer font-serif text-xl">
            Add an entry
          </summary>
          <div className="mt-4">
            <EntryForm
              fields={fields}
              action={saveAction}
              submitLabel="Create"
              idPrefix="new"
            />
          </div>
        </details>
      </Card>

      {rows.length === 0 ? (
        <p className="rounded-card border border-dashed border-ink/20 bg-cream-light px-6 py-10 text-center text-warmgray">
          Nothing here yet. Add the first entry above.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={text(row.id)} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {valueOf(row, columns[0] ?? "id") || "Untitled"}
                  </p>
                  <p className="text-sm text-warmgray">
                    {columns
                      .slice(1)
                      .map((column) => valueOf(row, column))
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <details>
                  <summary
                    className="cursor-pointer text-sm text-terracotta"
                    aria-label={`Edit ${valueOf(row, columns[0] ?? "entry")}`}
                  >
                    Edit
                  </summary>
                  <div className="mt-4 w-full min-w-0">
                    <EntryForm
                      fields={fields}
                      row={row}
                      action={saveAction}
                      submitLabel="Save changes"
                      idPrefix={`edit-${text(row.id)}`}
                    />
                    <form
                      action={deleteAction}
                      className="mt-4"
                      onSubmit={(event) => {
                        if (!window.confirm("Delete this entry?")) {
                          event.preventDefault();
                        }
                      }}
                    >
                      <input type="hidden" name="id" value={text(row.id)} />
                      <button
                        type="submit"
                        className="rounded-pill bg-[#9c3b32] px-4 py-2 text-sm font-semibold text-cream"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </details>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
