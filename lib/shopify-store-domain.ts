export function getShopifyStoreDomain() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  return domain && /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain) && domain !== "your-store.myshopify.com"
    ? domain
    : null;
}
