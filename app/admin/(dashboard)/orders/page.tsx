import { requireOwner } from "@/lib/auth";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { isShopifyAdminConfigured } from "@/lib/env";
import { adminOrderDeepLink, shopifyAdminUrl } from "@/lib/shopify/admin";
import { listAdminOrders } from "@/lib/shopify/admin-products";
import { formatDate, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requireOwner();
  if (!isShopifyAdminConfigured) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl">Orders</h1>
        <Alert tone="warning" title="Shopify Admin API not configured">
          <p>
            Add <code>SHOPIFY_ADMIN_TOKEN</code> to view orders here, or manage
            them directly in Shopify.
          </p>
          <a
            href={shopifyAdminUrl("orders")}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block underline"
          >
            Open orders in Shopify →
          </a>
        </Alert>
      </div>
    );
  }

  let orders: Awaited<ReturnType<typeof listAdminOrders>> = [];
  let error = false;
  try {
    orders = await listAdminOrders(25);
  } catch {
    error = true;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Orders</h1>
          <p className="mt-1 text-warmgray">
            Read-only overview. Fulfil orders in Shopify.
          </p>
        </div>
        <a
          href={shopifyAdminUrl("orders")}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-terracotta underline"
        >
          Open Shopify admin →
        </a>
      </header>

      {error ? (
        <Alert tone="error">Could not load orders. Check your Shopify token.</Alert>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {order.name}{" "}
                    <span className="font-normal text-warmgray">
                      · {formatDate(order.createdAt)}
                    </span>
                  </p>
                  <p className="text-sm text-warmgray">
                    {order.customer?.displayName ?? "Guest"}
                    {order.customer?.email ? ` · ${order.customer.email}` : ""}
                  </p>
                  <ul className="mt-1 text-sm text-warmgray">
                    {order.lineItems.nodes.map((item, index) => (
                      <li key={`${order.id}-${index}`}>
                        {item.quantity}× {item.title}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {formatMoney(
                      order.currentTotalPriceSet.shopMoney.amount,
                      order.currentTotalPriceSet.shopMoney.currencyCode,
                    )}
                  </p>
                  <div className="mt-1 flex gap-2">
                    <Badge tone="muted">
                      {order.displayFinancialStatus ?? "—"}
                    </Badge>
                    <Badge tone="muted">
                      {order.displayFulfillmentStatus ?? "Unfulfilled"}
                    </Badge>
                  </div>
                  <a
                    href={adminOrderDeepLink(order.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-sm text-terracotta underline"
                  >
                    Open in Shopify
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
