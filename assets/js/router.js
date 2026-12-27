// Router hash sederhana dengan route guard dan pembersihan view.
// Pola route mendukung parameter dinamis, mis. "/studio/:id/edit".

const state = {
  routes: [],
  fallback: null,
  outlet: null,
  onAfterRender: null,
  cleanup: null,
  current: null,
};

function normalizePath(value) {
  const path = `/${String(value || "").replace(/^#/, "").replace(/^\/+/, "")}`;
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function parseLocation(hash = window.location.hash) {
  const body = String(hash || "#/").replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = body.split("?");
  return {
    path: normalizePath(pathPart),
    query: Object.fromEntries(new URLSearchParams(queryPart)),
  };
}

export function hashFor(path) {
  const value = String(path || "/").replace(/^#/, "");
  return `#${value.startsWith("/") ? value : `/${value}`}`;
}

export function navigate(path, { replace = false } = {}) {
  const target = hashFor(path);
  if (replace) {
    window.history.replaceState(null, "", target);
    resolve();
    return;
  }
  if (window.location.hash === target) {
    resolve();
    return;
  }
  window.location.hash = target;
}

function compile(route) {
  const keys = [];
  const pattern = route.path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/:([A-Za-z0-9_]+)/g, (_, key) => {
      keys.push(key);
      return "([^/]+)";
    });
  return { route, keys, re: new RegExp(`^${pattern}$`) };
}

let compiled = [];

function match(path) {
  for (const entry of compiled) {
    const found = entry.re.exec(path);
    if (!found) continue;
    const params = {};
    entry.keys.forEach((key, index) => {
      params[key] = decodeURIComponent(found[index + 1]);
    });
    return { route: entry.route, params };
  }
  return null;
}

function teardown() {
  if (typeof state.cleanup === "function") {
    try {
      state.cleanup();
    } catch {
      /* view lama sudah tidak relevan */
    }
  }
  state.cleanup = null;
}

let running = false;
let pending = false;

// resolve() bisa dipanggil dari dalam view (mis. handler 401 yang mengalihkan ke
// halaman login). Panggilan selama proses berjalan dicatat lalu dijalankan ulang.
async function resolve() {
  if (running) {
    pending = true;
    return;
  }
  running = true;
  try {
    await renderCurrent();
  } finally {
    running = false;
    if (pending) {
      pending = false;
      await resolve();
    }
  }
}

async function renderCurrent() {
  let hint = parseLocation();
  for (let hop = 0; hop < 4; hop += 1) {
    const found = match(hint.path);
    const route = found?.route || state.fallback;
    if (!route) return;

    const guard = route.guard;
    const redirect = guard ? guard({ ...hint, params: found?.params || {} }) : null;
    if (redirect) {
      const target = hashFor(redirect);
      window.history.replaceState(null, "", target);
      hint = parseLocation(target);
      continue;
    }

    await render(route, found?.params || {}, hint);
    return;
  }
}

async function render(route, params, location) {
  const previousPath = state.current?.path;
  teardown();

  const outlet = state.outlet;
  if (!outlet) return;

  const context = {
    outlet,
    params,
    path: location.path,
    query: location.query,
    navigate,
    rerender: () => resolve(),
  };

  state.current = location;

  try {
    const result = await route.view(context);
    if (typeof result === "function") state.cleanup = result;
  } catch (error) {
    console.error("[FlipPlay] gagal merender halaman", error);
    outlet.innerHTML = `
      <div class="mx-auto max-w-[92rem] px-4 py-10 sm:px-6">
        <div class="notice" data-tone="danger" role="alert">
          <span class="min-w-0">Halaman gagal ditampilkan. Muat ulang peramban, atau kembali ke
          <a class="underline underline-offset-2" href="#/">halaman utama</a>.</span>
        </div>
      </div>`;
  }

  if (previousPath !== location.path) {
    window.scrollTo({ top: 0, behavior: "auto" });
    outlet.focus({ preventScroll: true });
  }

  if (state.onAfterRender) state.onAfterRender(location);
}

export function startRouter({ outlet, routes, fallback, onAfterRender }) {
  state.routes = routes;
  state.fallback = fallback || routes[routes.length - 1];
  state.outlet = outlet;
  state.onAfterRender = onAfterRender;
  compiled = routes
    .filter((route) => route.path && route.path !== "*")
    .map(compile);

  window.addEventListener("hashchange", resolve);
  if (!window.location.hash) {
    window.history.replaceState(null, "", "#/");
  }
  resolve();
}

export function currentLocation() {
  return state.current;
}
