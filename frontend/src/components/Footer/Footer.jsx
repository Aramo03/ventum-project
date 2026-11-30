import { useEffect, useId, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../../api/client";
import { useShop } from "../../design/useShop.js";
import {
  NEWSLETTER_STATES,
  isValidEmail,
  resolveBrandName,
  resolveFooterVariant,
} from "./footer";
import "./footer.css";

export default function Footer({ shop, t, children }) {
  const { pathname } = useLocation();
  const routeShop = useShop();
  const activeShop = shop || routeShop;
  const inputId = useId();
  const variant = resolveFooterVariant(pathname, activeShop);
  const brandName = resolveBrandName(activeShop);

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(NEWSLETTER_STATES.IDLE);
  const [isFocused, setIsFocused] = useState(false);

  const translate =
    typeof t === "function" ? t : (key, fallback) => fallback || key;

  useEffect(() => {
    if (status === NEWSLETTER_STATES.INVALID && isValidEmail(email)) {
      setStatus(NEWSLETTER_STATES.IDLE);
    }
  }, [email, status]);

  async function handleNewsletterSubmit(event) {
    event.preventDefault();
    if (
      status === NEWSLETTER_STATES.LOADING ||
      status === NEWSLETTER_STATES.DISABLED
    ) {
      return;
    }

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setStatus(NEWSLETTER_STATES.INVALID);
      return;
    }

    setStatus(NEWSLETTER_STATES.LOADING);
    try {
      await api.post("/api/leads/newsletter/", {
        email: trimmedEmail,
        store:
          typeof activeShop === "string"
            ? activeShop
            : activeShop?.slug || activeShop?.store || "",
      });
      setStatus(NEWSLETTER_STATES.SUCCESS);
      setEmail("");
    } catch {
      setStatus(NEWSLETTER_STATES.INVALID);
    }
  }

  const fieldStateClass = isFocused ? "is-focused" : "";

  return (
    <footer
      className={`vt-footer vt-footer--${variant}`}
      data-footer-variant={variant}
      data-brand={brandName}
    >
      <div className="vt-footer__inner">
        {variant === "gateway" && (
          <div className="vt-footer__gateway">
            <div className="vt-footer__contact">
              <p className="vt-footer__heading">
                {translate("footer.contactTitle", "Contact")}
              </p>
              <p className="vt-footer__meta">hello@ventum.am</p>
            </div>
            <p className="vt-footer__copyright">
              © {new Date().getFullYear()} {brandName}
            </p>
          </div>
        )}

        {variant === "store" && (
          <div className="vt-footer__store">
            <div className="vt-footer__info">
              <p className="vt-footer__brand">{brandName}</p>
              <p className="vt-footer__tagline">
                {translate(
                  "careInEveryThread",
                  "Հոգածություն ամեն թելում։",
                )}
              </p>
            </div>

            <form
              className="vt-newsletter"
              data-state={status}
              onSubmit={handleNewsletterSubmit}
              noValidate
            >
              <label htmlFor={inputId} className="vt-newsletter__label">
                {translate("footer.newsletterLabel", "Newsletter")}
              </label>
              <div className={`vt-newsletter__row ${fieldStateClass}`}>
                <input
                  id={inputId}
                  type="email"
                  value={email}
                  disabled={
                    status === NEWSLETTER_STATES.LOADING ||
                    status === NEWSLETTER_STATES.DISABLED
                  }
                  aria-invalid={status === NEWSLETTER_STATES.INVALID}
                  placeholder={translate(
                    "footer.newsletterPlaceholder",
                    "Email",
                  )}
                  className="vt-newsletter__input"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={
                    status === NEWSLETTER_STATES.LOADING ||
                    status === NEWSLETTER_STATES.DISABLED
                  }
                  className="vt-newsletter__submit"
                >
                  {status === NEWSLETTER_STATES.LOADING
                    ? translate("footer.sending", "...")
                    : translate("footer.subscribe", "Subscribe")}
                </button>
              </div>
              {status === NEWSLETTER_STATES.INVALID && (
                <p
                  className="vt-newsletter__msg vt-newsletter__msg--error"
                  role="alert"
                >
                  {translate("footer.invalidEmail", "Invalid email")}
                </p>
              )}
              {status === NEWSLETTER_STATES.SUCCESS && (
                <p
                  className="vt-newsletter__msg vt-newsletter__msg--success"
                  role="status"
                >
                  {translate("footer.subscribed", "Subscribed")}
                </p>
              )}
            </form>

            {children}

            <hr className="vt-footer__divider" />

            <div className="vt-footer__legal">
              <span className="vt-footer__copyright">
                © {new Date().getFullYear()} {brandName}
              </span>
              <div className="vt-footer__cards" aria-label="Visa, Mastercard">
                <span className="vt-footer__mark">Visa</span>
                <span className="vt-footer__mark">Mastercard</span>
              </div>
            </div>
          </div>
        )}

        {variant === "compact" && (
          <div className="vt-footer__compact">
            <p className="vt-footer__tagline">
              {translate(
                "careInEveryThread",
                "Հոգածություն ամեն թելում։",
              )}
            </p>
            <p className="vt-footer__copyright">
              © {new Date().getFullYear()} {brandName}
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}
  