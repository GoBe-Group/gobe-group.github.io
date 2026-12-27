// The app and website share immutable assets, but have separate origins.
const APP = "app.gobeapp.co.uk";
const SITE = "gobeapp.co.uk";
const appPath = /^\/(apps|try|start|chats|friends|me|make|strangers|(?:c|m|round|u)\/[^/]+)\/?$/;
// A chat's invite: the app's own page in the web app, the way into the app or the browser everywhere else.
const invitePath = /^\/i(?:\/two)?\/?$/;
const sitePath = /^\/(?:index|privacy|terms|support|plus|film)(?:\.html)?\/?$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const onApp = url.hostname === APP;
    const onSite = url.hostname === SITE || url.hostname === "www." + SITE;
    const path = url.pathname;
    const isAppPath = appPath.test(path) || path === "/apps.html";
    // The file's own name isn't an address of the app's: "/apps" is.
    const isFile = path === "/apps.html";

    // Typed without https, or an old link: the same page, where nobody on the way can read or change it.
    if (url.protocol === "http:" && (onApp || onSite)) {
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }

    if ((onSite && isAppPath) || (onApp && isFile)) {
      url.hostname = APP;
      if (isFile) url.pathname = "/apps";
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
