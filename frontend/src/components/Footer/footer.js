export const NEWSLETTER_STATES = {
  IDLE: "default",
  INVALID: "invalid",
  LOADING: "loading",
  SUCCESS: "success",
  DISABLED: "disabled",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || "").trim());
}

export function resolveFooterVariant(pathname, shop) {
  if (pathname.startsWith("/product/") || pathname === "/cart") {
    return "compact";
  }
  if (pathname.startsWith("/textile") || pathname.startsWith("/baby") || shop) {
    return "store";
  }
  return "gateway";
}

export function resolveBrandName(shop) {
  if (!shop) {
    return "Ventum";
  }
  if (typeof shop === "string") {
    return shop;
  }
  return shop.name || shop.label || shop.slug || "Ventum";
}