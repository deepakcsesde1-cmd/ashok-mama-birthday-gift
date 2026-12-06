/**
 * Lightweight local event logger replacing the external analytics module.
 * Safe no-op in production; logs interactions during local development.
 */
export function trackEvent(section, action, data = {}) {
  if (import.meta.env.DEV) {
    console.debug(`[GiftEvent] ${section}:${action}`, data);
  }
}
