export const NEWSLETTER_STATES = {
  IDLE: "default",
  INVALID: "invalid",
  ERROR: "error",
  LOADING: "loading",
  SUCCESS: "success",
  ALREADY: "already",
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

const SHOP_NAMES = {
  textile: "Ventum Textile",
  baby: "Ventum Baby",
};

export function resolveBrandName(shop) {
  if (!shop) {
    return "Ventum";
  }
  if (typeof shop === "string") {
    return SHOP_NAMES[shop] || shop;
  }
  return shop.name || shop.label || SHOP_NAMES[shop.slug] || shop.slug || "Ventum";
}