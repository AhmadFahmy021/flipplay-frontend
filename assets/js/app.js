// Bootstrap aplikasi: shell navigasi berbasis role, daftar route, dan penanganan 401 global.
import {
  getSession,
  onSessionChange,
  clearSession,
} from "./session.js";
import { api, setUnauthorizedHandler } from "./api.js";
import { icon, escapeHtml, toast } from "./ui.js";
import { startRouter, parseLocation, navigate } from "./router.js";
import { renderHome } from "./views/home.js";
import { renderAuth } from "./views/auth.js";
import { renderStudio } from "./views/studio.js";
import { renderStudioForm } from "./views/studio-form.js";
import { renderAdminCategories } from "./views/admin.js";
import { renderNotFound } from "./views/not-found.js";

const ROLE_LABEL = {
  user: "User",
  creator: "Creator",
  admin: "Admin",
};

const navDesktop = document.getElementById("nav-desktop");
const navMobile = document.getElementById("nav-mobile");
const account = document.getElementById("account");
const navToggle = document.getElementById("nav-toggle");
const outlet = document.getElementById("app");

function navItems(session) {
  const items = [{ href: "#/", label: "Jelajahi", iconName: "compass", match: "home" }];
  if (session.isCreator) {
    items.push({
      href: "#/studio",
      label: "Creator Studio",
      iconName: "studio",
      match: "studio",
    });
  }
  if (session.isAdmin) {
    items.push({
      href: "#/admin/categories",
      label: "Kelola Kategori",
      iconName: "layers",
      match: "admin",
    });
  }
  return items;
}

function activeKey(location) {
  if (!location) return "home";
  if (location.path.startsWith("/studio")) return "studio";
  if (location.path.startsWith("/admin")) return "admin";
  if (location.path === "/login" || location.path === "/register") return "none";
  return "home";
}

let lastLocation = null;

function renderNav(location = lastLocation) {
  const session = getSession();
  const key = activeKey(location);

  const links = navItems(session)
    .map(
      (item) => `
        <a class="nav-link" href="${item.href}" ${item.match === key ? 'aria-current="page"' : ""}>
          ${icon(item.iconName, "w-4 h-4")}
          <span>${escapeHtml(item.label)}</span>
        </a>`
    )
    .join("");

  navDesktop.innerHTML = links;
  navMobile.innerHTML = navItems(session)
    .map(
      (item) => `
        <a class="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm ${
          item.match === key
            ? "bg-rail-hi font-semibold text-porcelain"
            : "text-mist hover:bg-rail-hi hover:text-porcelain"
        }" href="${item.href}">
          ${icon(item.iconName, "w-4 h-4")}
          <span>${escapeHtml(item.label)}</span>
        </a>`
    )
    .join("");

  if (session.isAuthenticated) {
    const user = session.user || {};
    const name = user.username || user.name || "Pengguna";
    const role = ROLE_LABEL[session.role] || session.role || "Tamu";
    account.innerHTML = `
      <span class="hidden max-w-[13rem] truncate text-sm text-mist sm:inline" title="${escapeHtml(user.email || name)}">${escapeHtml(name)}</span>
      <span class="role-badge" data-role="${escapeHtml(session.role || "")}">${escapeHtml(role)}</span>
      <button type="button" class="btn btn-secondary btn-sm" data-logout>
        ${icon("logout", "w-4 h-4")}
        <span>Keluar</span>
      </button>`;
  } else {
    account.innerHTML = `
      <a class="btn btn-ghost btn-sm" href="#/register">Daftar</a>
      <a class="btn btn-primary btn-sm" href="#/login">
        ${icon("login", "w-4 h-4")}
        <span>Masuk</span>
      </a>`;
  }
}

function setMobileNav(open) {
  navMobile.hidden = !open;
  navMobile.classList.toggle("hidden", !open);
  navMobile.classList.toggle("flex", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
}

function closeMobileNav() {
  setMobileNav(false);
}

navToggle.innerHTML = icon("menu", "w-5 h-5");
navToggle.addEventListener("click", () => {
  setMobileNav(navToggle.getAttribute("aria-expanded") !== "true");
});

account.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-logout]");
  if (!button) return;

  button.disabled = true;
  const original = button.innerHTML;
  button.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>Keluar…</span>`;

  try {
    await api.logout();
  } catch {
    // Token bisa saja sudah kedaluwarsa; sesi lokal tetap dibersihkan.
  } finally {
    clearSession();
    toast("Anda sudah keluar. Sesi di perangkat ini dihapus.", { tone: "ok" });
    navigate("#/");
    if (button.isConnected) {
      button.disabled = false;
      button.innerHTML = original;
    }
    closeMobileNav();
  }
});

onSessionChange(() => renderNav());

setUnauthorizedHandler(() => {
  const location = parseLocation();
  const alreadyAuthPage =
    location.path === "/login" || location.path === "/register";
  clearSession();
  if (!alreadyAuthPage) {
    toast("Sesi berakhir. Silakan masuk kembali.", { tone: "danger" });
    navigate("/login?reason=expired", { replace: true });
  }
});

// Guard Creator Studio: hanya untuk pemilik token dengan role creator.
function studioGuard(context) {
  const session = getSession();
  if (!session.isAuthenticated) {
    return "/login?reason=auth";
  }
  if (session.role !== "creator") {
    return "/login?reason=forbidden";
  }
  return null;
}

function guestGuard({ query } = {}) {
  const session = getSession();
  if (!session.isAuthenticated) return null;
  // Saat router mengalihkan dengan alasan tertentu (mis. forbidden), halaman
  // login tetap ditampilkan agar pesan penolakan bisa dibaca pengguna.
  if (query?.reason === "forbidden" || query?.reason === "expired" || query?.reason === "admin") {
    return null;
  }
  return session.isAdmin ? "/admin/categories" : session.isCreator ? "/studio" : "/";
}

// Guard area admin: wajib token dengan role admin. Tamu diarahkan ke login,
// pengguna dengan role lain dikembalikan ke login dengan pesan penolakan.
function adminGuard() {
  const session = getSession();
  if (!session.isAuthenticated) {
    return "/login?reason=auth";
  }
  if (!session.isAdmin) {
    return "/login?reason=admin";
  }
  return null;
}

const routes = [
  { path: "/", view: renderHome },
  { path: "/login", view: (ctx) => renderAuth({ ...ctx, mode: "login" }), guard: guestGuard },
  {
    path: "/register",
    view: (ctx) => renderAuth({ ...ctx, mode: "register" }),
    guard: guestGuard,
  },
  { path: "/studio", view: renderStudio, guard: studioGuard },
  { path: "/studio/new", view: (ctx) => renderStudioForm({ ...ctx, mode: "create" }), guard: studioGuard },
  {
    path: "/studio/:id/edit",
    view: (ctx) => renderStudioForm({ ...ctx, mode: "edit" }),
    guard: studioGuard,
  },
  {
    path: "/admin/categories",
    view: renderAdminCategories,
    guard: adminGuard,
  },
  { path: "*", view: renderNotFound },
];

renderNav();
startRouter({
  outlet,
  routes,
  fallback: { path: "*", view: renderNotFound },
  onAfterRender(location) {
    lastLocation = location;
    renderNav(location);
    closeMobileNav();
    const titles = {
      "/": "Jelajahi FlipPlay",
      "/login": "Masuk",
      "/register": "Daftar",
      "/studio": "Creator Studio",
      "/admin/categories": "Kelola Kategori",
    };
    const page =
      titles[location.path] ||
      (location.path.startsWith("/studio")
        ? "Creator Studio"
        : location.path.startsWith("/admin")
          ? "Kelola Kategori"
          : "");
    document.title = page ? `${page} · FlipPlay` : "FlipPlay";
  },
});
