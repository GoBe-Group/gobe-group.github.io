// Keep the marketing homepage at the original address during rollout.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "app.gobeapp.co.uk" && url.pathname === "/") {
      url.pathname = "/apps";
      return Response.redirect(url.href, 302);
    }
    return env.ASSETS.fetch(request);
  },
};
