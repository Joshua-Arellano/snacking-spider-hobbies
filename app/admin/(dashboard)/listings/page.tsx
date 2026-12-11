import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { deleteListing, saveListing } from "@/app/admin/(dashboard)/listings/actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { isShopifyAdminConfigured } from "@/lib/env";
import { shopifyAdminUrl } from "@/lib/shopify/admin";
import {
  listAdminProducts,
  type AdminProduct,
} from "@/lib/shopify/admin-products";
import { productCategories } from "@/lib/site";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  error?: string;
  saved?: string;
  deleted?: string;
}>;

function ListingForm({
  product,
  submitLabel,
}: {
  product?: AdminProduct;
  submitLabel: string;
}) {
  return (
    <form action={saveListing} className="space-y-4">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor={`title-${product?.id ?? "new"}`} required>
          <Input
            id={`title-${product?.id ?? "new"}`}
            name="title"
            defaultValue={product?.title}
            required
          />
        </Field>
        <Field
          label="Price (USD)"
          htmlFor={`price-${product?.id ?? "new"}`}
          hint="Updates the first variant."
        >
          <Input
            id={`price-${product?.id ?? "new"}`}
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.priceRangeV2.minVariantPrice.amount}
          />
        </Field>
        <Field label="Category" htmlFor={`type-${product?.id ?? "new"}`}>
          <Select
            id={`type-${product?.id ?? "new"}`}
            name="productType"
            defaultValue={product?.productType ?? ""}
          >
            <option value="">None</option>
            {productCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status" htmlFor={`status-${product?.id ?? "new"}`}>
          <Select
            id={`status-${product?.id ?? "new"}`}
            name="status"
            defaultValue={product?.status ?? "DRAFT"}
          >
            <option value="DRAFT">Draft (hidden)</option>
            <option value="ACTIVE">Active (published)</option>
          </Select>
        </Field>
      </div>
      <Field
        label="Tags"
        htmlFor={`tags-${product?.id ?? "new"}`}
        hint="Comma separated, e.g. Amigurumi, made-to-order"
      >
        <Input
          id={`tags-${product?.id ?? "new"}`}
          name="tags"
          defaultValue={product?.tags.join(", ")}
        />
      </Field>
      <Field label="Description (HTML allowed)" htmlFor={`desc-${product?.id ?? "new"}`}>
        <Textarea
          id={`desc-${product?.id ?? "new"}`}
          name="descriptionHtml"
          defaultValue={product?.descriptionHtml}
        />
      </Field>
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireOwner();
  const params = await searchParams;

  if (!isShopifyAdminConfigured) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl">Listings</h1>
        <Alert tone="warning" title="Shopify Admin API not configured">
          <p>
            Add <code>SHOPIFY_ADMIN_TOKEN</code> to manage products here. Until
            then, you can manage products directly in Shopify.
          </p>
          <a
            href={shopifyAdminUrl("products")}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block underline"
          >
            Open products in Shopify →
          </a>
        </Alert>
      </div>
    );
  }

  let products: AdminProduct[] = [];
  let loadError = false;
  try {
    products = await listAdminProducts();
  } catch {
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Listings</h1>
          <p className="mt-1 text-warmgray">
            Products are stored in Shopify. Edits here update your store.
          </p>
        </div>
        <a
          href={shopifyAdminUrl("products")}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-terracotta underline"
        >
          Open Shopify admin →
        </a>
      </header>

      {params.saved ? <Alert tone="success">Listing saved.</Alert> : null}
      {params.deleted ? <Alert tone="success">Listing deleted.</Alert> : null}
      {params.error ? (
        <Alert tone="error">
          Something went wrong ({params.error}). Check your Shopify token and try
          again.
        </Alert>
      ) : null}
      {loadError ? (
        <Alert tone="error">
          Could not load products from Shopify. Check your Admin API token.
        </Alert>
      ) : null}

      <Card className="p-5">
        <h2 className="mb-4 font-serif text-xl">Add a listing</h2>
        <ListingForm submitLabel="Create listing" />
      </Card>

      {products.length === 0 && !loadError ? (
        <EmptyState
          title="No products yet"
          description="Create your first listing above, or add products in Shopify."
        />
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <Card key={product.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{product.title}</p>
                  <p className="text-sm text-warmgray">
                    {formatMoney(
                      product.priceRangeV2.minVariantPrice.amount,
                      product.priceRangeV2.minVariantPrice.currencyCode,
                    )}{" "}
                    · inventory {product.totalInventory ?? "—"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={product.status === "ACTIVE" ? "success" : "muted"}>
                    {product.status}
                  </Badge>
                  <Link
                    href={`/shop/${product.handle}`}
                    className="text-sm text-terracotta underline"
                  >
                    View
                  </Link>
                </div>
              </div>

              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-terracotta">
                  Edit
                </summary>
                <div className="mt-4">
                  <ListingForm product={product} submitLabel="Save changes" />
                  <form action={deleteListing} className="mt-4">
                    <input type="hidden" name="id" value={product.id} />
                    <ConfirmSubmit
                      message={`Delete "${product.title}" from Shopify? This cannot be undone.`}
                      className="rounded-pill bg-[#9c3b32] px-4 py-2 text-sm font-semibold text-cream"
                    >
                      Delete listing
                    </ConfirmSubmit>
                  </form>
                </div>
              </details>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
