import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { statusLabels, statusTones } from "@/lib/commission-status";
import {
  commissionStats,
  countUnreadMessages,
  listCommissions,
} from "@/lib/commissions";
import { isShopifyAdminConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import { shopifyAdminUrl } from "@/lib/shopify/admin";
import { listAdminOrders, listAdminProducts } from "@/lib/shopify/admin-products";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireOwner();
  const [stats, unread, commissions] = await Promise.all([
    commissionStats(),
    countUnreadMessages(),
    listCommissions(),
  ]);

  let orders: Awaited<ReturnType<typeof listAdminOrders>> = [];
  let lowStock: Awaited<ReturnType<typeof listAdminProducts>> = [];
  let shopifyError = false;

  if (isShopifyAdminConfigured) {
    try {
      [orders, lowStock] = await Promise.all([
        listAdminOrders(6),
        listAdminProducts(),
      ]);
    } catch {
      shopifyError = true;
    }
  }

  const revenue = orders.reduce(
    (total, order) =>
      total + Number(order.currentTotalPriceSet.shopMoney.amount),
    0,
  );

  const lowStockItems = lowStock
    .filter((product) =>
      product.variants.nodes.some(
        (variant) =>
          variant.inventoryQuantity !== null && variant.inventoryQuantity <= 3,
      ),
    )
    .slice(0, 5);

  const recentCommissions = commissions.slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl">Dashboard</h1>
        <p className="mt-1 text-warmgray">
          A snapshot of orders, commissions and messages.
        </p>
      </header>

      {!isSupabaseAdminConfigured ? (
        <Alert tone="warning" title="Demo mode">
          Supabase isn&apos;t configured, so commissions and messages are empty.
          Add your Supabase keys to go live.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open commissions" value={String(stats.open)} href="/admin/commissions" />
        <Stat label="Unread messages" value={String(unread)} href="/admin/commissions" />
        <Stat
          label="Revenue (recent)"
          value={formatMoney(revenue)}
          href="/admin/orders"
        />
        <Stat
          label="Low stock"
          value={String(lowStockItems.length)}
          href="/admin/listings"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-terracotta">
              All orders
            </Link>
          </div>
          {!isShopifyAdminConfigured ? (
            <Alert tone="info" className="mt-4">
              Shopify Admin API isn&apos;t configured.{" "}
              <a
                href={shopifyAdminUrl("orders")}
                className="underline"
                target="_blank"
                rel="noreferrer"
              >
                Open orders in Shopify
              </a>
              .
            </Alert>
          ) : shopifyError ? (
            <Alert tone="error" className="mt-4">
              Could not load orders. Check your Shopify Admin token.
            </Alert>
          ) : orders.length === 0 ? (
            <p className="mt-4 text-sm text-warmgray">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/10">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{order.name}</p>
                    <p className="text-warmgray">
                      {order.customer?.displayName ?? "Guest"} ·{" "}
                      {order.displayFulfillmentStatus ?? "Unfulfilled"}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatMoney(
                      order.currentTotalPriceSet.shopMoney.amount,
                      order.currentTotalPriceSet.shopMoney.currencyCode,
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">New commissions</h2>
            <Link href="/admin/commissions" className="text-sm text-terracotta">
              Inbox
            </Link>
          </div>
          {recentCommissions.length === 0 ? (
            <p className="mt-4 text-sm text-warmgray">No commissions yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/10">
              {recentCommissions.map((commission) => (
                <li key={commission.id} className="py-2 text-sm">
                  <Link
                    href={`/admin/commissions/${commission.id}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <span>
                      <span className="font-medium">{commission.name}</span>
                      <span className="block text-warmgray">
                        {commission.item_type}
                      </span>
                    </span>
                    <Badge tone={statusTones[commission.status]}>
                      {statusLabels[commission.status]}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-serif text-xl">Low stock hints</h2>
        {!isShopifyAdminConfigured ? (
          <p className="mt-3 text-sm text-warmgray">
            Connect the Shopify Admin API to see inventory hints.
          </p>
        ) : lowStockItems.length === 0 ? (
          <p className="mt-3 text-sm text-warmgray">
            Everything looks well stocked.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {lowStockItems.map((product) => (
              <li key={product.id} className="flex items-center justify-between">
                <span>{product.title}</span>
                <a
                  href={shopifyAdminUrl(`products/${product.id.split("/").pop()}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-terracotta underline"
                >
                  Restock
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {commissions.length === 0 && !isSupabaseAdminConfigured ? (
        <EmptyState
          title="Nothing to moderate yet"
          description="Once Supabase is connected, commissions and chats will appear here."
        />
      ) : null}
    </div>
  );
}

function Stat({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="p-5 transition-colors hover:border-terracotta/40">
        <p className="text-sm text-warmgray">{label}</p>
        <p className="mt-1 font-serif text-3xl">{value}</p>
      </Card>
    </Link>
  );
}
