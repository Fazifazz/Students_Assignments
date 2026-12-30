// Where to go after signing in or registering: the page that sent the user to
// the auth form (kept in router state), or the home page.
export function redirectTarget(state) {
  const from = state?.from;
  if (from?.pathname && from.pathname !== "/login" && from.pathname !== "/register") {
    return `${from.pathname}${from.search || ""}`;
  }
  return "/";
}
