import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, ".pages-build");
const basePath = process.env.PAGES_BASE_PATH || "/snacking-spider-hobbies";

async function copy(name) {
  await cp(path.join(root, name), path.join(out, name), { recursive: true });
}

async function replace(file, from, to) {
  const target = path.join(out, file);
  const source = await readFile(target, "utf8");
  if (!source.includes(from)) {
    throw new Error(`build-pages: could not find patch point in ${file}`);
  }
  await writeFile(target, source.replace(from, to));
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

for (const name of ["app", "components", "lib", "public", "postcss.config.mjs"]) {
  await copy(name);
}
// Metadata routes need an explicit static marker for output: "export".
for (const file of ["app/robots.ts", "app/sitemap.ts"]) {
  await replace(file, 'import type { MetadataRoute } from "next";', 'import type { MetadataRoute } from "next";\n\nexport const dynamic = "force-static";');
}
await replace("app/sitemap.ts", "export const revalidate = 3600;\n", "");

// next/image does not add basePath to local sources in a static export.
const assetPrefixes = [
  "/products/",
  "/brand/",
  "/placeholders/",
];

async function prefixAssets(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await prefixAssets(file);
      continue;
    }
    if (!/\.(ts|tsx|json)$/.test(entry.name)) continue;
    // Metadata in the root layout uses absoluteUrl, which already includes
    // the Pages base path; prefixing those arguments would double it.
    if (file.endsWith("app/layout.tsx")) continue;

    let source = await readFile(file, "utf8");
    let changed = false;
    for (const asset of assetPrefixes) {
      const needle = `"${asset}`;
      if (source.includes(needle) && !source.includes(`"${basePath}${asset}`)) {
        source = source.split(needle).join(`"${basePath}${asset}`);
        changed = true;
      }
    }
    if (changed) await writeFile(file, source);
  }
}

for (const dir of ["app", "components", "lib"]) {
  await prefixAssets(path.join(out, dir));
}
await rm(path.join(out, "components", "admin"), { recursive: true, force: true });
for (const name of [
  "app/admin",
  "app/api",
  "app/auth",
  "app/(site)/cart",
  "app/(site)/commissions/status",
]) {
  await rm(path.join(out, name), { recursive: true, force: true });
}

// Static shop: the real page filters from searchParams, which a static export
// cannot render. Show the full demo catalogue instead.
await writeFile(
  path.join(out, "app/(site)/shop/page.tsx"),
  `import type { Metadata } from "next";
import { ProductCard } from "@/components/shop/product-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { getProducts } from "@/lib/shopify/products";

export const metadata: Metadata = {
  title: "Shop",
  description: "Ready-made crochet pieces and patterns from the studio.",
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl">Shop</h1>
        <p className="mt-3 text-lg text-warmgray">
          Static demo catalogue. The full app filters, carts and checks out.
        </p>
      </header>
      {products.length === 0 ? (
        <EmptyState title="Nothing here yet" className="mt-10" />
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index === 0} headingLevel={2} />
          ))}
        </div>
      )}
    </Container>
  );
}
`,
);

// The cart is server/cookie driven; keep a friendly placeholder in the export.
await mkdir(path.join(out, "app/(site)/cart"), { recursive: true });
await writeFile(
  path.join(out, "app/(site)/cart/page.tsx"),
  `import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <Container className="max-w-2xl py-20 text-center">
      <h1 className="text-4xl">The cart is not in this demo</h1>
      <p className="mt-3 text-warmgray">
        GitHub Pages is a static host. Browse the shop, gallery and portfolio
        here; cart, checkout and commissions run in the full Next.js app.
      </p>
      <ButtonLink href="/shop" className="mt-6">
        Browse the shop
      </ButtonLink>
    </Container>
  );
}
`,
);

// Tell visitors what is static and what needs the real deployment.
await replace(
  "app/(site)/layout.tsx",
  "      <SiteHeader />",
  `      <div className="bg-mustard px-4 py-2 text-center text-sm font-medium text-ink">
        Static GitHub Pages demo. Cart, checkout, forms and admin are disabled.
      </div>
      <SiteHeader />`,
);

await writeFile(
  path.join(out, "package.json"),
  JSON.stringify(
    {
      name: "snacking-spider-hobbies-pages",
      private: true,
      type: "module",
    },
    null,
    2,
  ) + "\n",
);
await writeFile(
  path.join(out, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2017",
        lib: ["dom", "dom.iterable", "esnext"],
        allowJs: true,
        skipLibCheck: true,
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: "esnext",
        moduleResolution: "bundler",
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: "react-jsx",
        incremental: true,
        plugins: [{ name: "next" }],
        paths: { "@/*": ["./*"] },
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", "**/*.mts"],
      exclude: ["node_modules"],
    },
    null,
    2,
  ) + "\n",
);
await writeFile(
  path.join(out, "next.config.mjs"),
  `const basePath = ${JSON.stringify(basePath)};

/** @type {import("next").NextConfig} */
const config = {
  output: "export",
  basePath,
  assetPrefix: basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
`,
);

const next = path.join(root, "node_modules", ".bin", "next");
execFileSync(next, ["build"], {
  cwd: out,
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ||
      `https://joshua-arellano.github.io${basePath}`,
  },
});

const site = path.join(out, "out");
await writeFile(path.join(site, ".nojekyll"), "");
console.log(`build-pages: exported ${site} for base path ${basePath}`);
