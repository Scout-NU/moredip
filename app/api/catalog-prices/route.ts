import { cacheLife } from "next/cache";
import { products } from "@/app/products/products";
import { getShopifyStoreDomain } from "@/lib/shopify-store-domain";

const variantGidPrefix = "gid://shopify/ProductVariant/";
const variantIds = products.flatMap((product) =>
  product.variants.map((variant) => `${variantGidPrefix}${variant.id}`),
);

type PriceNode = {
  id: string;
  price: { amount: string; currencyCode: string };
};

async function getPrices(domain: string) {
  "use cache";
  cacheLife({ stale: 0, revalidate: 300, expire: 600 });

  const response = await fetch(`https://${domain}/api/2026-04/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query CatalogPrices($ids: [ID!]!) @inContext(country: US) {
        nodes(ids: $ids) {
          ... on ProductVariant { id price { amount currencyCode } }
        }
      }`,
      variables: { ids: variantIds },
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Shopify pricing request failed");

  const result = await response.json() as { data?: { nodes?: (PriceNode | null)[] }; errors?: unknown[] };
  const nodes = result.data?.nodes;
  if (result.errors?.length || !Array.isArray(nodes)) throw new Error("Shopify pricing data unavailable");

  const prices: Record<string, number> = {};
  for (const node of nodes) {
    if (!node || !variantIds.includes(node.id) || node.price?.currencyCode !== "USD") continue;
    if (!/^\d+(?:\.\d{1,2})?$/.test(node.price.amount)) continue;
    const cents = Math.round(Number(node.price.amount) * 100);
    if (Number.isSafeInteger(cents)) prices[node.id.slice(variantGidPrefix.length)] = cents;
  }
  if (!Object.keys(prices).length) throw new Error("No matching Shopify prices");
  return prices;
}

export async function GET() {
  const domain = getShopifyStoreDomain();
  if (domain) {
    try {
      return Response.json(await getPrices(domain));
    } catch {
      // The storefront can still show the catalog's fallback prices.
    }
  }
  return Response.json({}, { status: 503 });
}
