import { useId, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
  const { t: i18nTranslate } = useTranslation();
  const routeShop = useShop();
  const activeShop = shop || routeShop;
  const inputId = useId();
  const variant = resolveFooterVariant(pathname, activeShop);
  const brandName = resolveBrandName(activeShop);

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(NEWSLETTER_STATES.IDLE);
  const [messageKey, setMessageKey] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const translate = typeof t === "function" ? t : i18nTranslate;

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
      setMessageKey("footer.newsletterInvalid");
      return;
    }

    setMessageKey("");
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
      setMessageKey("footer.newsletterSuccess");
      setEmail("");
    } catch {
      setStatus(NEWSLETTER_STATES.ERROR);
      setMessageKey("footer.submitError");
    }
  }

  function handleEmailChange(event) {
    setEmail(event.target.value);
    if (
      status === NEWSLETTER_STATES.INVALID ||
      status === NEWSLETTER_STATES.ERROR ||
      status === NEWSLETTER_STATES.SUCCESS
    ) {
      setStatus(NEWSLETTER_STATES.IDLE);
      setMessageKey("");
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
              aria-busy={status === NEWSLETTER_STATES.LOADING || undefined}
              onSubmit={handleNewsletterSubmit}
              noValidate
            >
              <label htmlFor={inputId} className="vt-newsletter__label">
                {translate("footer.newsletterTitle")}
              </label>
              <div className={`vt-newsletter__row ${fieldStateClass}`}>
                <input
                  id={inputId}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  disabled={
                    status === NEWSLETTER_STATES.LOADING ||
                    status === NEWSLETTER_STATES.DISABLED
                  }
                  aria-invalid={status === NEWSLETTER_STATES.INVALID}
                  aria-describedby={
                    status === NEWSLETTER_STATES.INVALID ||
                    status === NEWSLETTER_STATES.ERROR ||
                    status === NEWSLETTER_STATES.SUCCESS
                      ? `${inputId}-message`
                      : undefined
                  }
                  placeholder={translate(
                    "footer.newsletterPlaceholder",
                    "Email",
                  )}
                  className="vt-newsletter__input"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onChange={handleEmailChange}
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
                    ? translate("common.loading")
                    : translate("footer.newsletterSubmit")}
                </button>
              </div>
              {(status === NEWSLETTER_STATES.INVALID ||
                status === NEWSLETTER_STATES.ERROR) && (
                <p
                  id={`${inputId}-message`}
                  className="vt-newsletter__msg vt-newsletter__msg--error"
                  role="alert"
                >
                  {translate(messageKey || "footer.newsletterInvalid")}
                </p>
              )}
              {status === NEWSLETTER_STATES.SUCCESS && (
                <p
                  id={`${inputId}-message`}
                  className="vt-newsletter__msg vt-newsletter__msg--success"
                  role="status"
                >
                  {translate(messageKey || "footer.newsletterSuccess")}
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
  