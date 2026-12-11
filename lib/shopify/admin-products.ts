import { adminFetch } from "@/lib/shopify/admin";
import type { Money } from "@/lib/shopify/types";

export type AdminProduct = {
  id: string;
  title: string;
  handle: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  tags: string[];
  productType: string;
  descriptionHtml: string;
  totalInventory: number | null;
  priceRangeV2: { minVariantPrice: Money; maxVariantPrice: Money };
  variants: {
    nodes: {
      id: string;
      title: string;
      inventoryQuantity: number | null;
      price: string;
    }[];
  };
};

export type AdminOrder = {
  id: string;
  name: string;
  createdAt: string;
  displayFinancialStatus: string | null;
  displayFulfillmentStatus: string | null;
  currentTotalPriceSet: { shopMoney: Money };
  customer: { displayName: string; email: string | null } | null;
  lineItems: { nodes: { title: string; quantity: number }[] };
};

type UserError = { field: string[] | null; message: string };

function fail(errors: UserError[] | undefined): void {
  if (errors?.length) throw new Error(errors[0]!.message);
}

const PRODUCT_FIELDS = `
  id
  title
  handle
  status
  tags
  productType
  descriptionHtml
  totalInventory
  priceRangeV2 {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
  variants(first: 20) {
    nodes { id title inventoryQuantity price }
  }
`;

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const data = await adminFetch<{ products: { nodes: AdminProduct[] } }>(`
    query AdminProducts {
      products(first: 100, sortKey: UPDATED_AT, reverse: true) {
        nodes { ${PRODUCT_FIELDS} }
      }
    }
  `);
  return data.products.nodes;
}

type ProductInput = {
  title: string;
  descriptionHtml: string;
  productType: string;
  tags: string[];
  status: "ACTIVE" | "DRAFT";
  price?: number;
};

async function setFirstVariantPrice(
  productId: string,
  variantId: string,
  price: number,
): Promise<void> {
  const data = await adminFetch<{
    productVariantsBulkUpdate: { userErrors: UserError[] };
  }>(
    `mutation SetPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkUpdate(productId: $productId, variants: $variants) {
        userErrors { field message }
      }
    }`,
    {
      productId,
      variants: [{ id: variantId, price: price.toFixed(2) }],
    },
  );
  fail(data.productVariantsBulkUpdate.userErrors);
}

export async function createAdminProduct(
  input: ProductInput,
): Promise<{ id: string; handle: string }> {
  const data = await adminFetch<{
    productCreate: {
      product: {
        id: string;
        handle: string;
        variants: { nodes: { id: string }[] };
      } | null;
      userErrors: UserError[];
    };
  }>(
    `mutation CreateProduct($input: ProductCreateInput!) {
      productCreate(input: $input) {
        product { id handle variants(first: 1) { nodes { id } } }
        userErrors { field message }
      }
    }`,
    {
      input: {
        title: input.title,
        descriptionHtml: input.descriptionHtml,
        productType: input.productType,
        tags: input.tags,
        status: input.status,
      },
    },
  );

  fail(data.productCreate.userErrors);
  const product = data.productCreate.product;
  if (!product) throw new Error("Shopify did not create the product.");

  const variantId = product.variants.nodes[0]?.id;
  if (input.price !== undefined && variantId) {
    try {
      await setFirstVariantPrice(product.id, variantId, input.price);
    } catch (error) {
      // Do not leave a live product with no price behind.
      await deleteAdminProduct(product.id).catch(() => undefined);
      throw error;
    }
  }
  return { id: product.id, handle: product.handle };
}

export async function updateAdminProduct(
  id: string,
  input: ProductInput,
): Promise<string | null> {
  const data = await adminFetch<{
    productUpdate: {
      product: { handle: string; variants: { nodes: { id: string }[] } } | null;
      userErrors: UserError[];
    };
  }>(
    `mutation UpdateProduct($input: ProductUpdateInput!) {
      productUpdate(input: $input) {
        product { id handle variants(first: 1) { nodes { id } } }
        userErrors { field message }
      }
    }`,
    {
      input: {
        id,
        title: input.title,
        descriptionHtml: input.descriptionHtml,
        productType: input.productType,
        tags: input.tags,
        status: input.status,
      },
    },
  );

  fail(data.productUpdate.userErrors);
  const product = data.productUpdate.product;
  const variantId = product?.variants.nodes[0]?.id;
  if (input.price !== undefined && variantId) {
    await setFirstVariantPrice(id, variantId, input.price);
  }
  return product?.handle ?? null;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  const data = await adminFetch<{
    productDelete: { userErrors: UserError[] };
  }>(
    `mutation DeleteProduct($input: ProductDeleteInput!) {
      productDelete(input: $input) { userErrors { field message } }
    }`,
    { input: { id } },
  );
  fail(data.productDelete.userErrors);
}

export async function listAdminOrders(first = 25): Promise<AdminOrder[]> {
  const data = await adminFetch<{ orders: { nodes: AdminOrder[] } }>(
    `query AdminOrders($first: Int!) {
      orders(first: $first, sortKey: CREATED_AT, reverse: true) {
        nodes {
          id
          name
          createdAt
          displayFinancialStatus
          displayFulfillmentStatus
          currentTotalPriceSet { shopMoney { amount currencyCode } }
          customer { displayName email }
          lineItems(first: 20) { nodes { title quantity } }
        }
      }
    }`,
    { first },
  );
  return data.orders.nodes;
}

export async function createDraftOrder(input: {
  variantId: string;
  email: string;
  note: string;
}): Promise<{ id: string; invoiceUrl: string | null }> {
  const data = await adminFetch<{
    draftOrderCreate: {
      draftOrder: { id: string; invoiceUrl: string | null } | null;
      userErrors: UserError[];
    };
  }>(
    `mutation CreateDraftOrder($input: DraftOrderInput!) {
      draftOrderCreate(input: $input) {
        draftOrder { id invoiceUrl }
        userErrors { field message }
      }
    }`,
    {
      input: {
        lineItems: [{ variantId: input.variantId, quantity: 1 }],
        email: input.email,
        note: input.note,
        tags: ["commission-deposit"],
      },
    },
  );

  fail(data.draftOrderCreate.userErrors);
  const draft = data.draftOrderCreate.draftOrder;
  if (!draft) throw new Error("Shopify did not create the draft order.");
  return { id: draft.id, invoiceUrl: draft.invoiceUrl };
}
