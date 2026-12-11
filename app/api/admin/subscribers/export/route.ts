import { NextResponse } from "next/server";
import { getOwner } from "@/lib/auth";
import { listSubscribers } from "@/lib/commissions";
import { isSupabaseAdminConfigured } from "@/lib/env";

export async function GET() {
  const owner = await getOwner();
  if (!owner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseAdminConfigured) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
  }

  const subscribers = await listSubscribers().then(
    (rows) => rows,
    () => null,
  );
  if (!subscribers) {
    return NextResponse.json(
      { error: "Could not load subscribers." },
      { status: 500 },
    );
  }
  const cell = (value: string) => {
    // Keep spreadsheet apps from treating user data as a formula.
    const guarded = /^[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${guarded.replace(/"/g, '""')}"`;
  };
  const rows = [
    "email,created_at",
    ...subscribers.map(
      (subscriber) => `${cell(subscriber.email)},${subscriber.created_at}`,
    ),
  ];

  return new NextResponse(rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="subscribers.csv"',
    },
  });
}
