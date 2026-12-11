export function trackEvent(eventName, params = {}) {
  if (typeof window === "undefined") return;

  const safeParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      safeParams[key] = value;
    }
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, safeParams);
  }
}
