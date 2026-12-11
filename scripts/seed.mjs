import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before seeding.",
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const data = JSON.parse(
  await readFile(new URL("../lib/content/mock.json", import.meta.url), "utf8"),
);

const tables = [
  ["gallery_items", data.gallery],
  ["portfolio_projects", data.portfolio],
  ["posts", data.posts],
  ["testimonials", data.testimonials],
  ["faqs", data.faqs],
];

for (const [table, rows] of tables) {
  const { error } = await supabase.from(table).upsert(rows, { onConflict: "id" });
  if (error) {
    console.error(`Seeding ${table} failed:`, error.message);
    process.exit(1);
  }
  console.log(`Seeded ${rows.length} rows into ${table}.`);
}

const { error } = await supabase
  .from("site_settings")
  .upsert(data.settings, { onConflict: "id" });
if (error) {
  console.error("Seeding site_settings failed:", error.message);
  process.exit(1);
}
console.log("Seeded site settings.");

console.log(
  "Shopify products are not seeded by this script. Use lib/content/mock.json as the catalogue to recreate them in Shopify.",
);
