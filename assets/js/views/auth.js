// Halaman masuk & daftar. Token + role disimpan setelah respons API berhasil.
import { loginFlow, registerFlow, ApiError } from "../api.js";
import { getSession } from "../session.js";
import {
  escapeHtml,
  icon,
  toast,
  clearFieldErrors,
  showFieldErrors,
} from "../ui.js";
import { navigate } from "../router.js";

const REASONS = {
  expired: {
    tone: "warn",
    iconName: "clock",
    title: "Sesi Anda berakhir",
    body: "Token sudah kedaluwarsa atau dihapus. Masuk kembali untuk melanjutkan ke halaman yang tadi Anda buka.",
  },
  auth: {
    tone: "warn",
    iconName: "shield",
    title: "Halaman ini butuh masuk dulu",
    body: "Creator Studio dan Kelola Kategori hanya bisa dibuka setelah Anda masuk dengan akun yang berhak.",
  },
  forbidden: {
    tone: "danger",
    iconName: "shield",
    title: "Akun ini tidak punya akses Creator Studio",
    body: "Anda masuk sebagai pengguna biasa (role user). Creator Studio khusus untuk akun dengan role creator.",
  },
  admin: {
    tone: "danger",
    iconName: "shield",
    title: "Akun ini tidak punya akses Kelola Kategori",
    body: "Halaman Kelola Kategori hanya untuk akun dengan role admin. Anda masih bisa menjelajah katalog atau mengelola konten lewat Creator Studio.",
  },
};

function noticeFor(reason) {
  const info = REASONS[reason];
  if (!info) return "";
  return `
    <div class="notice" data-tone="${info.tone}" role="status">
      <span class="mt-0.5 shrink-0">${icon(info.iconName, "w-4 h-4")}</span>
      <div class="min-w-0">
        <p class="font-semibold">${escapeHtml(info.title)}</p>
        <p class="mt-0.5 text-mist">${escapeHtml(info.body)}</p>
      </div>
    </div>`;
}

function fieldError(field) {
  return `<p class="field-error" data-error-for="${field}" hidden></p>`;
}

export async function renderAuth({ outlet, mode, query }) {
  const isRegister = mode === "register";
  const reason = query?.reason || "";
  const session = getSession();

  outlet.innerHTML = `
    <div class="mx-auto grid max-w-[92rem] grid-cols-[minmax(0,1fr)] gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:gap-14 lg:py-12">
      <section class="enter order-2 lg:order-1">
        <p class="rail-heading">${isRegister ? "Bergabung" : "Masuk"}</p>
        <h1 class="mt-2 text-[2rem] leading-tight font-extrabold sm:text-[2.15rem]">
          ${isRegister ? "Buat akun FlipPlay" : "Kembali ke FlipPlay"}
        </h1>
        <p class="measure mt-2 text-sm leading-relaxed text-mist">
          ${
            isRegister
              ? "Akun baru selalu terdaftar dengan role user: Anda bisa menjelajahi seluruh katalog dan menonton video. Untuk mengelola konten, gunakan akun creator."
              : "Masuk dengan email dan kata sandi akun FlipPlay Anda. Role akun menentukan menu yang tampil di navigasi: Creator Studio untuk creator, Kelola Kategori untuk admin."
          }
        </p>

        <div class="mt-6 hidden gap-3 lg:grid" aria-hidden="true">
          <div class="panel p-4">
            <div class="lane ink-scarlet">
              <span class="lane-label">Role user</span>
              <span class="lane-track"><span class="lane-stop" style="left:22%"></span><span class="lane-stop" style="left:62%"></span></span>
              <span class="num text-right text-xs text-mist-dim">2</span>
            </div>
            <div class="lane ink-cobalt mt-1">
              <span class="lane-label">Role creator</span>
              <span class="lane-track"><span class="lane-stop" style="left:38%"></span><span class="lane-stop" style="left:78%"></span></span>
              <span class="num text-right text-xs text-mist-dim">2</span>
            </div>
          </div>
        </div>
      </section>

      <section class="panel order-1 p-5 sm:p-6 lg:order-2" aria-labelledby="auth-heading">
        <div class="flex items-center gap-2 rounded-lg border border-seam bg-enamel-900 p-1 text-sm font-semibold">
          <a class="flex h-9 flex-1 items-center justify-center rounded-md ${isRegister ? "text-mist hover:text-porcelain" : "bg-rail-hi text-porcelain"}" href="#/login">Masuk</a>
          <a class="flex h-9 flex-1 items-center justify-center rounded-md ${isRegister ? "bg-rail-hi text-porcelain" : "text-mist hover:text-porcelain"}" href="#/register">Daftar</a>
        </div>

        <div class="mt-5 grid gap-3">
          ${session.isAuthenticated ? `<div class="notice" data-tone="ok"><span class="min-w-0">Anda sudah masuk sebagai <strong>${escapeHtml(session.user?.username || session.role || "")}</strong>.</span></div>` : ""}
          ${noticeFor(reason)}
        </div>

        <h2 id="auth-heading" class="mt-5 text-lg font-bold">${isRegister ? "Formulir pendaftaran" : "Formulir masuk"}</h2>

        <form class="mt-4 grid gap-4" novalidate data-auth-form>
          <p class="notice" data-tone="danger" data-error-summary hidden role="alert"></p>

          ${
            isRegister
              ? `
          <div>
            <label class="label" for="name">Nama lengkap</label>
            <input class="input" id="name" name="name" type="text" autocomplete="name" placeholder="Nama yang tampil di profil" required />
            ${fieldError("name")}
          </div>
          <div>
            <label class="label" for="username">Username</label>
            <input class="input" id="username" name="username" type="text" autocomplete="username" placeholder="huruf, angka, tanpa spasi" required />
            ${fieldError("username")}
          </div>`
              : ""
          }

          <div>
            <label class="label" for="email">Email</label>
            <input class="input" id="email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="nama@email.com" required />
            ${fieldError("email")}
          </div>

          <div>
            <label class="label" for="password">Kata sandi</label>
            <div class="relative">
              <input class="input pr-11" id="password" name="password" type="password" autocomplete="${isRegister ? "new-password" : "current-password"}" placeholder="${isRegister ? "Minimal 8 karakter" : "Kata sandi Anda"}" required />
              <button type="button" class="btn btn-ghost absolute top-1/2 right-1 -translate-y-1/2" data-toggle-password aria-controls="password" aria-label="Tampilkan kata sandi">
                ${icon("eye", "w-4 h-4")}
              </button>
            </div>
            ${fieldError("password")}
            ${isRegister ? `<p class="field-hint">Gunakan minimal 8 karakter.</p>` : ""}
          </div>

          <button type="submit" class="btn btn-primary mt-1 w-full" data-submit>
            <span data-submit-label>${isRegister ? "Daftar" : "Masuk"}</span>
          </button>

          <p class="text-xs leading-relaxed text-mist-dim">
            ${
              isRegister
                ? "Sudah punya akun? <a class=\"text-porcelain underline underline-offset-2\" href=\"#/login\">Masuk di sini</a>."
                : "Belum punya akun? <a class=\"text-porcelain underline underline-offset-2\" href=\"#/register\">Daftar sebagai user</a>."
            }
          </p>
        </form>
      </section>
    </div>`;

  const form = outlet.querySelector("[data-auth-form]");
  const submit = outlet.querySelector("[data-submit]");
  const summary = outlet.querySelector("[data-error-summary]");
  const toggle = outlet.querySelector("[data-toggle-password]");
  const passwordInput = outlet.querySelector("#password");

  const labels = {
    name: "Nama lengkap",
    username: "Username",
    email: "Email",
    password: "Kata sandi",
  };

  function setBusy(busy) {
    submit.disabled = busy;
    form.setAttribute("aria-busy", String(busy));
    if (busy) {
      submit.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${isRegister ? "Mendaftar…" : "Memeriksa…"}</span>`;
    } else {
      submit.innerHTML = `<span data-submit-label>${isRegister ? "Daftar" : "Masuk"}</span>`;
    }
  }

  function validate(values) {
    const errors = {};
    const email = String(values.email || "").trim();
    const password = String(values.password || "");

    if (isRegister) {
      const name = String(values.name || "").trim();
      const username = String(values.username || "").trim();
      if (!name) errors.name = ["Nama lengkap wajib diisi."];
      else if (name.length > 255) errors.name = ["Nama lengkap maksimal 255 karakter."];
      if (!username) errors.username = ["Username wajib diisi."];
      else if (username.length > 255) errors.username = ["Username maksimal 255 karakter."];
    }

    if (!email) errors.email = ["Email wajib diisi."];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = ["Format email tidak valid."];

    if (!password) errors.password = ["Kata sandi wajib diisi."];
    else if (isRegister && password.length < 8) errors.password = ["Kata sandi minimal 8 karakter."];

    return errors;
  }

  toggle.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    toggle.setAttribute("aria-label", showing ? "Tampilkan kata sandi" : "Sembunyikan kata sandi");
    toggle.innerHTML = icon(showing ? "eye" : "eyeOff", "w-4 h-4");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    clearFieldErrors(form);
    const data = Object.fromEntries(new FormData(form).entries());
    const localErrors = validate(data);

    if (Object.keys(localErrors).length) {
      showFieldErrors(form, localErrors);
      summary.textContent = "Periksa kembali isian yang ditandai.";
      summary.hidden = false;
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    setBusy(true);
    try {
      const payload = isRegister
        ? {
            name: String(data.name || "").trim(),
            username: String(data.username || "").trim(),
            email: String(data.email || "").trim(),
            password: String(data.password || ""),
          }
        : {
            email: String(data.email || "").trim(),
            password: String(data.password || ""),
          };

      const user = isRegister ? await registerFlow(payload) : await loginFlow(payload);
      const role = user?.role || "user";

      toast(
        isRegister
          ? `Akun @${user?.username || "baru"} berhasil dibuat. Selamat menjelajah.`
          : `Senang melihat Anda lagi, @${user?.username || "pengguna"}.`,
        { tone: "ok" }
      );

      navigate(
        role === "admin" ? "/admin/categories" : role === "creator" ? "/studio" : "/"
      );
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      const handledByField = apiError?.errors
        ? showFieldErrors(form, apiError.errors, Object.keys(labels))
        : [];

      if (apiError?.errors) {
        const hasFieldNotes = form.querySelector("[data-error-for]:not([hidden])");
        if (!hasFieldNotes) {
          summary.textContent = handledByField[0] || apiError.message;
          summary.hidden = false;
        }
      } else {
        summary.textContent = apiError?.message || "Permintaan gagal. Silakan coba lagi.";
        summary.hidden = false;
      }

      const firstInvalid = form.querySelector("[aria-invalid='true']");
      if (firstInvalid) firstInvalid.focus();
    } finally {
      setBusy(false);
    }
  });

  return () => {
    clearFieldErrors(form);
  };
}
