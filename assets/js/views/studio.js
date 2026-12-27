// Creator Studio: daftar konten milik creator + aksi ubah / hapus.
import { api, ApiError } from "../api.js";
import {
  escapeHtml,
  icon,
  statusChip,
  formatDate,
  mediaTitle,
  categoryName,
  storagePath,
  confirmAction,
  toast,
} from "../ui.js";

function listSkeleton() {
  return Array.from({ length: 3 })
    .map(
      () => `
      <div class="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-center" aria-hidden="true">
        <div class="skeleton aspect-video rounded-[0.625rem]"></div>
        <div class="space-y-2.5">
          <div class="skeleton h-5 w-1/2"></div>
          <div class="skeleton h-3.5 w-1/3"></div>
        </div>
        <div class="skeleton h-9 w-24"></div>
        </div>
      </div>`
    )
    .join("");
}

export async function renderStudio({ outlet, navigate }) {
  outlet.innerHTML = `
    <div class="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:py-10">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="rail-heading">Creator Studio</p>
          <h1 class="mt-2 text-[2rem] leading-tight font-extrabold sm:text-[2.15rem]">Kelola konten</h1>
          <p class="measure mt-1.5 text-sm leading-relaxed text-mist">
            Tambahkan, ubah, atau hapus video FlipPlay. Perubahan langsung tampil di halaman Jelajahi.
          </p>
        </div>
        <a class="btn btn-primary" href="#/studio/new">${icon("plus", "w-4 h-4")}<span>Konten baru</span></a>
      </header>

      <div class="mt-6" data-studio-body>
        <div class="divide-y divide-seam">${listSkeleton()}</div>
      </div>
    </div>`;

  const body = outlet.querySelector("[data-studio-body]");
  const state = { loading: true, media: [], error: null, busyId: null };

  function teardown() {
    outlet.removeEventListener("click", onOutletClick);
  }

  async function load() {
    state.loading = true;
    state.error = null;
    paint();
    try {
      const res = await api.listMedia();
      state.media = Array.isArray(res?.data) ? res.data : [];
    } catch (error) {
      state.error =
        error instanceof ApiError ? error : new ApiError("Daftar konten gagal dimuat.");
    } finally {
      state.loading = false;
      paint();
    }
  }

  function row(item) {
    const busy = state.busyId === String(item.id);
    return `
      <article class="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-5" data-id="${escapeHtml(item.id)}">
        <a href="#/studio/${escapeHtml(item.id)}/edit" class="block w-full shrink-0 sm:w-40">
          <span class="thumb-frame">
            <img src="${escapeHtml(storagePath(item.thumbnail))}" alt="Thumbnail ${escapeHtml(mediaTitle(item))}" loading="lazy" decoding="async" />
            <span class="thumb-fallback">${icon("film", "w-5 h-5")}</span>
          </span>
        </a>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 class="text-lg leading-snug font-bold tracking-[-0.018em]">${escapeHtml(mediaTitle(item))}</h2>
            ${statusChip(item.status)}
          </div>
          <p class="mt-1.5 line-clamp-1 max-w-[68ch] text-sm text-mist">${escapeHtml(item.description || "Tanpa deskripsi.")}</p>
          <div class="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist-dim">
            <span class="inline-flex items-center gap-1.5">${icon("compass", "w-3.5 h-3.5")}${escapeHtml(categoryName(item))}</span>
            <span class="inline-flex items-center gap-1.5">${icon("clock", "w-3.5 h-3.5")}${escapeHtml(formatDate(item.updated_at || item.created_at))}</span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <a class="btn btn-secondary btn-sm" href="#/studio/${escapeHtml(item.id)}/edit" ${busy ? "aria-disabled=\"true\" tabindex=\"-1\"" : ""}>
            ${icon("pencil", "w-3.5 h-3.5")}<span>Ubah</span>
          </a>
          <button type="button" class="btn btn-danger btn-sm" data-delete="${escapeHtml(item.id)}" ${busy ? "disabled" : ""}>
            ${busy ? `<span class="spinner" aria-hidden="true"></span>` : icon("trash", "w-3.5 h-3.5")}
            <span>${busy ? "Menghapus…" : "Hapus"}</span>
          </button>
        </div>
      </article>`;
  }

  function paint() {
    if (state.loading) {
      body.innerHTML = `<div class="divide-y divide-seam">${listSkeleton()}</div>`;
      return;
    }
    if (state.error) {
      body.innerHTML = `
        <div class="notice" data-tone="danger" role="alert">
          <span class="mt-0.5 shrink-0">${icon("alert", "w-4 h-4")}</span>
          <div class="min-w-0">
            <p>${escapeHtml(state.error.message)}</p>
            <button type="button" class="btn btn-secondary btn-sm mt-3" data-retry>
              ${icon("refresh", "w-3.5 h-3.5")}<span>Coba lagi</span>
            </button>
          </div>
        </div>`;
      return;
    }

    if (!state.media.length) {
      body.innerHTML = `
        <div class="panel-quiet px-5 py-12 text-center">
          <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-seam bg-enamel-900 text-mist-dim">${icon("studio", "w-6 h-6")}</span>
          <h2 class="mt-4 text-lg font-bold">Studio masih kosong</h2>
          <p class="measure mx-auto mt-1.5 text-sm leading-relaxed text-mist">Belum ada konten yang Anda kelola. Buat konten pertama untuk mulai mengisi katalog FlipPlay.</p>
          <a class="btn btn-primary btn-sm mt-5" href="#/studio/new">${icon("plus", "w-3.5 h-3.5")}<span>Konten baru</span></a>
        </div>`;
      return;
    }

    body.innerHTML = `
      <div class="flex items-center justify-between border-b border-seam pb-2.5">
        <p class="text-xs font-semibold tracking-[0.09em] text-mist-dim uppercase">Daftar konten</p>
        <p class="num text-xs text-mist-dim">${state.media.length} konten</p>
      </div>
      <div class="divide-y divide-seam">${state.media.map(row).join("")}</div>`;
  }

  async function onOutletClick(event) {
    const retry = event.target.closest("[data-retry]");
    if (retry) {
      load();
      return;
    }

    const deleteButton = event.target.closest("[data-delete]");
    if (!deleteButton) return;
    if (deleteButton.disabled) return;

    const id = deleteButton.getAttribute("data-delete");
    const item = state.media.find((entry) => String(entry.id) === String(id));
    if (!item) return;

    const ok = await confirmAction({
      title: "Hapus konten?",
      body: `"${mediaTitle(item)}" akan dihapus permanen beserta file thumbnail dan videonya. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: "Hapus konten",
      cancelLabel: "Batal",
      tone: "danger",
    });
    if (!ok) return;

    state.busyId = id;
    paint();
    try {
      await api.deleteMedia(id);
      state.media = state.media.filter((entry) => String(entry.id) !== String(id));
      toast(`"${mediaTitle(item)}" berhasil dihapus.`, { tone: "ok" });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Gagal menghapus konten.";
      toast(message, { tone: "danger" });
    } finally {
      state.busyId = null;
      paint();
    }
  }

  outlet.addEventListener("click", onOutletClick);
  await load();

  return teardown;
}
