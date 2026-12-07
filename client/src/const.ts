export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Navigation mints a short-lived browser-bound nonce on the server. No token,
// credential or personal information is constructed or stored by this helper.
export const getLoginUrl = () =>
  `/api/oauth/start?origin=${encodeURIComponent(window.location.origin)}`;
