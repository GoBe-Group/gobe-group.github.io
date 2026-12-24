// The app and website share immutable assets, but have separate origins.
const APP = "app.gobeapp.co.uk";
const SITE = "gobeapp.co.uk";
const appPath = /^\/(apps|try|chats|me|make|strangers|(?:c|m|round|u)\/[^/]+)\/?$/;
// A chat's invite: the app's own page in the web app, the way into the app or the browser everywhere else.
const invitePath = /^\/i\/?$/;
const sitePath = /^\/(?:index|privacy|terms|support|plus|film)(?:\.html)?\/?$/;

// Safari only plays a film it can ask for in parts, and the asset host always sends the whole file. The home page's are 3 MB at most.
async function film(request, env) {
  const asked = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  const headers = new Headers(request.headers);
  headers.delete("range");
  headers.delete("if-range");
  const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers }));
  const answer = new Headers(whole.headers);
  answer.set("accept-ranges", "bytes");
  if (whole.status !== 200 || request.method !== "GET" || !asked || (!asked[1] && !asked[2])) {
    return new Response(whole.body, { status: whole.status, headers: answer });
  }
  const all = await whole.arrayBuffer();
  const size = all.byteLength;
  const from = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]));
  const to = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
  if (from > to) {
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  }
  answer.set("content-range", `bytes ${from}-${to}/${size}`);
  answer.set("content-length", String(to - from + 1));
  return new Response(all.slice(from, to + 1), { status: 206, headers: answer });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const onApp = url.hostname === APP;
    const onSite = url.hostname === SITE || url.hostname === "www." + SITE;
    const path = url.pathname;
    if (/^\/assets\/raise\/[\w-]+\.mp4$/.test(path)) return film(request, env);
    const isAppPath = appPath.test(path) || path === "/apps.html";
    const appHome = ["/apps", "/apps/", "/apps.html", "/try", "/try/"].includes(path);

    if ((onSite && isAppPath) || (onApp && appHome)) {
      url.hostname = APP;
      if (appHome) url.pathname = "/";
      return Response.redirect(url.href, 302);
    }
    if (onApp && (path === "/" || isAppPath || invitePath.test(path))) {
      // Fetch the React shell without changing the browser's route or query.
      return env.ASSETS.fetch(new Request(new URL("/apps", url), request));
    }
    if (onApp && sitePath.test(path)) {
      url.hostname = SITE;
      return Response.redirect(url.href, 302);
    }
    // Includes legacy /u/?h=..., iOS association files, and site assets.
    return env.ASSETS.fetch(request);
  },
};
