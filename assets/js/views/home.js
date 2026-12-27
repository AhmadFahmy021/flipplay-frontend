// Halaman utama: katalog FlipPlay dibaca seperti peta jalur kategori & status.
import { api, ApiError } from "../api.js";
import { getSession } from "../session.js";
import {
  escapeHtml,
  icon,
  statusChip,
  statusMeta,
  STATUS_ORDER,
  formatDate,
  mediaTitle,
  categoryName,
  storagePath,
} from "../ui.js";

const INKS = ["ink-scarlet", "ink-cobalt", "ink-amber", "ink-jade"];

function inkForCategory(index) {
  return INKS[index % INKS.length];
}

function thumbMarkup(item) {
  return `
    <span class="thumb-frame">
      <img src="${escapeHtml(storagePath(item.thumbnail))}" alt="" loading="lazy" decoding="async" />
      <span class="thumb-fallback">${icon("film", "w-6 h-6")}</span>
    </span>`;
}

function railSkeleton() {
  return Array.from({ length: 5 })
    .map(
      () => `
      <div class="flex items-center gap-3 py-2" aria-hidden="true">
        <span class="skeleton h-2.5 w-2.5 rounded-full"></span>
        <span class="skeleton h-3.5 w-28"></span>
      </div>`
    )
    .join("");
}

function listSkeleton() {
  return Array.from({ length: 4 })
    .map(
      () => `
    <div class="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div class="grid grid-cols-[minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[15rem_minmax(0,1fr)] sm:items-center" aria-hidden="true">
        <div class="skeleton aspect-video rounded-[0.625rem]"></div>
        <div class="space-y-2.5">
          <div class="skeleton h-5 w-2/3"></div>
          <div class="skeleton h-3.5 w-full max-w-[52ch]"></div>
          <div class="skeleton h-3.5 w-1/3"></div>
        </div>
      </div>
    </div>`
    )
    .join("");
}

export async function renderHome({ outlet }) {
  const session = getSession();

  outlet.innerHTML = `
    <div class="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:py-10">
      <div class="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[296px_minmax(0,1fr)] lg:gap-10">
        <aside class="hidden lg:block" aria-label="Peta jalur konten">
          <div class="rail rounded-[0.875rem] border border-seam p-4">
            <h2 class="rail-heading">Jalur kategori</h2>
            <div class="mt-2.5" data-rail-categories>${railSkeleton()}</div>
            <div class="seam my-5"></div>
            <h2 class="rail-heading">Jalur status</h2>
            <div class="mt-2.5" data-rail-status>${railSkeleton()}</div>
          </div>
          <div class="panel mt-4 p-4">
            <h2 class="rail-heading">Sebaran status</h2>
            <div class="mt-4 space-y-2.5" data-map aria-hidden="true">
              <div class="skeleton h-6 w-full"></div>
              <div class="skeleton h-6 w-full"></div>
              <div class="skeleton h-6 w-full"></div>
            </div>
          </div>
        </aside>

        <section aria-labelledby="home-title">
          <header class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 id="home-title" class="text-[2rem] leading-tight font-extrabold sm:text-[2.15rem]">Jelajahi FlipPlay</h1>
              <p class="measure mt-1.5 text-sm leading-relaxed text-mist">
                Setiap video adalah stasiun pada jalur kategori dan status. Pilih jalur untuk
                mempersempit peta, lalu buka stasiunnya untuk menonton.
              </p>
            </div>
            ${
              session.isCreator
                ? `<a class="btn btn-primary" href="#/studio/new">${icon("plus", "w-4 h-4")}<span>Konten baru</span></a>`
                : ""
            }
          </header>

          <div class="mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden" data-mobile-filters aria-label="Filter jalur"></div>

          <div class="mt-4" data-home-body>
            <div class="divide-y divide-seam">${listSkeleton()}</div>
          </div>
        </section>
      </div>
    </div>`;

  const railCategories = outlet.querySelector("[data-rail-categories]");
  const railStatus = outlet.querySelector("[data-rail-status]");
  const mapNode = outlet.querySelector("[data-map]");
  const mobileFilters = outlet.querySelector("[data-mobile-filters]");
  const body = outlet.querySelector("[data-home-body]");

  const state = {
    media: [],
    categories: [],
    filterCategory: "all",
    filterStatus: "all",
    loading: true,
    error: null,
  };

  let dialog = null;

  function closeDialog() {
    if (!dialog) return;
    const node = dialog;
    dialog = null;
    if (node.open) node.close();
    node.remove();
  }

  function onKeydown(event) {
    if (event.key === "Escape" && dialog) closeDialog();
  }

  function onOutletClick(event) {
    const openTrigger = event.target.closest("[data-open], [data-filter-reset]");
    if (event.target.closest("[data-retry]")) {
      load();
      return;
    }
    if (openTrigger && openTrigger.hasAttribute("data-filter-reset")) {
      state.filterCategory = "all";
      state.filterStatus = "all";
      paint();
      return;
    }
    const openButton = event.target.closest("[data-open]");
    if (openButton) {
      event.preventDefault();
      openMedia(openButton.getAttribute("data-open"));
      return;
    }

    const filterButton = event.target.closest("[data-filter-category], [data-filter-status]");
    if (!filterButton) return;

    if (filterButton.hasAttribute("data-filter-category")) {
      const value = filterButton.getAttribute("data-filter-category");
      state.filterCategory = state.filterCategory === value ? "all" : value;
    } else {
      const value = filterButton.getAttribute("data-filter-status");
      state.filterStatus = state.filterStatus === value ? "all" : value;
    }
    paint();
  }

  function teardown() {
    outlet.removeEventListener("click", onOutletClick);
    document.removeEventListener("keydown", onKeydown);
    closeDialog();
  }

  async function load() {
    state.loading = true;
    state.error = null;
    paint();
    try {
      const [mediaRes, categoryRes] = await Promise.all([
        api.listMedia(),
        api.listCategories().catch(() => ({ data: [] })),
      ]);
      state.media = Array.isArray(mediaRes?.data) ? mediaRes.data : [];
      state.categories = Array.isArray(categoryRes?.data) ? categoryRes.data : [];
    } catch (error) {
      state.error =
        error instanceof ApiError ? error : new ApiError("Katalog gagal dimuat.");
    } finally {
      state.loading = false;
      paint();
    }
  }

  function categoryOptions() {
    const merged = new Map();
    for (const cat of state.categories) merged.set(String(cat.id), cat);
    for (const item of state.media) {
      if (item.category?.id != null && !merged.has(String(item.category.id))) {
        merged.set(String(item.category.id), item.category);
      }
    }
    return [...merged.values()].sort((a, b) =>
      String(a.name).localeCompare(String(b.name), "id")
    );
  }

  function countCategory(id) {
    if (id === "all") return state.media.length;
    return state.media.filter((item) => String(item.category?.id ?? "") === String(id)).length;
  }

  function countStatus(status) {
    if (status === "all") return state.media.length;
    return state.media.filter((item) => item.status === status).length;
  }

  function stationButton({ ink, attr, value, label, count, active }) {
    return `
      <button type="button" class="station ${ink} w-full" ${attr}="${escapeHtml(value)}" aria-current="${active}">
        <span class="station-rail" aria-hidden="true"></span>
        <span class="station-dot" aria-hidden="true"></span>
        <span class="col-start-2 truncate text-left">${escapeHtml(label)}</span>
        <span class="station-count num">${count}</span>
      </button>`;
  }

  function renderRail() {
    if (state.loading || state.error) {
      railCategories.innerHTML = railSkeleton();
      railStatus.innerHTML = railSkeleton();
      mapNode.innerHTML = `<div class="skeleton h-20 w-full"></div>`;
      return;
    }

    const categories = categoryOptions();
    railCategories.innerHTML = [
      stationButton({
        ink: "ink-mist",
        attr: "data-filter-category",
        value: "all",
        label: "Semua kategori",
        count: state.media.length,
        active: state.filterCategory === "all",
      }),
      ...categories.map((cat, index) =>
        stationButton({
          ink: inkForCategory(index),
          attr: "data-filter-category",
          value: String(cat.id),
          label: cat.name,
          count: countCategory(String(cat.id)),
          active: state.filterCategory === String(cat.id),
        })
      ),
    ].join("");

    railStatus.innerHTML = [
      stationButton({
        ink: "ink-mist",
        attr: "data-filter-status",
        value: "all",
        label: "Semua status",
        count: state.media.length,
        active: state.filterStatus === "all",
      }),
      ...STATUS_ORDER.map((status) => {
        const meta = statusMeta(status);
        return stationButton({
          ink: meta.ink,
          attr: "data-filter-status",
          value: meta.value,
          label: meta.label,
          count: countStatus(meta.value),
          active: state.filterStatus === meta.value,
        });
      }),
    ].join("");

    mapNode.removeAttribute("aria-hidden");
    mapNode.innerHTML = STATUS_ORDER.map((status) => {
      const meta = statusMeta(status);
      const items = state.media.filter((item) => item.status === status);
      const stops = items
        .map((item, index) => {
          const position = items.length === 1 ? 50 : 8 + (index / (items.length - 1)) * 84;
          return `<button type="button" class="lane-stop" style="left:${position.toFixed(1)}%" data-open="${escapeHtml(item.id)}" title="${escapeHtml(mediaTitle(item))}" aria-label="Buka ${escapeHtml(mediaTitle(item))}"></button>`;
        })
        .join("");
      return `
        <div class="lane ${meta.ink}" data-empty="${items.length === 0}">
          <span class="lane-label">${escapeHtml(meta.label)}</span>
          <div class="lane-track">${stops}</div>
          <span class="num text-right text-xs text-mist-dim">${items.length}</span>
        </div>`;
    }).join("");
  }

  function renderMobileFilters() {
    if (state.loading || state.error) {
      mobileFilters.innerHTML = "";
      return;
    }
    const categories = categoryOptions();
    const chips = [
      {
        attr: "data-filter-category",
        value: "all",
        label: "Semua",
        ink: "ink-mist",
        active: state.filterCategory === "all" && state.filterStatus === "all",
      },
      ...categories.map((cat, index) => ({
        attr: "data-filter-category",
        value: String(cat.id),
        label: cat.name,
        ink: inkForCategory(index),
        active: state.filterCategory === String(cat.id),
      })),
      ...STATUS_ORDER.map((status) => {
        const meta = statusMeta(status);
        return {
          attr: "data-filter-status",
          value: meta.value,
          label: meta.label,
          ink: meta.ink,
          active: state.filterStatus === meta.value,
        };
      }),
    ];

    mobileFilters.innerHTML = chips
      .map(
        (chip) =>
          `<button type="button" class="chip-filter ${chip.ink}" ${chip.attr}="${escapeHtml(chip.value)}" aria-current="${chip.active}">${escapeHtml(chip.label)}</button>`
      )
      .join("");
  }

  function mediaRow(item, index) {
    const meta = statusMeta(item.status);
    return `
      <article class="station-row ${meta.ink}">
        <span class="row-rail" aria-hidden="true"></span>
        <span class="row-dot" aria-hidden="true"></span>
        <div class="col-start-2 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[15rem_minmax(0,1fr)] sm:items-center">
          <button type="button" class="block w-full cursor-pointer text-left" data-open="${escapeHtml(item.id)}" aria-label="Buka detail ${escapeHtml(mediaTitle(item))}">
            ${thumbMarkup(item)}
          </button>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h3 class="text-lg leading-snug font-bold tracking-[-0.018em]">${escapeHtml(mediaTitle(item))}</h3>
              ${statusChip(item.status)}
            </div>
            <p class="mt-1.5 line-clamp-2 max-w-[68ch] text-sm leading-relaxed text-mist">${escapeHtml(item.description || "Tanpa deskripsi.")}</p>
            <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist-dim">
              <span class="inline-flex items-center gap-1.5">${icon("compass", "w-3.5 h-3.5")}${escapeHtml(categoryName(item))}</span>
              <span class="inline-flex items-center gap-1.5">${icon("clock", "w-3.5 h-3.5")}${escapeHtml(formatDate(item.updated_at || item.created_at))}</span>
              <span class="num">Stasiun ${String(index + 1).padStart(2, "0")}</span>
            </div>
            <div class="mt-3.5 flex flex-wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" data-open="${escapeHtml(item.id)}">
                ${icon("play", "w-3.5 h-3.5")}<span>Tonton</span>
              </button>
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderBody() {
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

    const filtered = state.filterCategory !== "all" || state.filterStatus !== "all";
    const items = state.media.filter(
      (item) =>
        (state.filterCategory === "all" ||
          String(item.category?.id ?? "") === String(state.filterCategory)) &&
        (state.filterStatus === "all" || item.status === state.filterStatus)
    );

    if (!items.length) {
      body.innerHTML = `
        <div class="panel-quiet px-5 py-10 text-center">
          <span class="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-seam bg-enamel-900 text-mist-dim">${icon("inbox", "w-5 h-5")}</span>
          <h2 class="mt-4 text-lg font-bold">${filtered ? "Tidak ada stasiun di jalur ini" : "Belum ada konten"}</h2>
          <p class="measure mx-auto mt-1.5 text-sm leading-relaxed text-mist">
            ${
              filtered
                ? "Kategori dan status yang dipilih tidak bertemu. Lepas salah satu filter untuk melihat stasiun lainnya."
                : session.isCreator
                  ? "Katalog masih kosong. Tambahkan konten pertama Anda lewat Creator Studio."
                  : "Katalog masih kosong. Konten yang ditambahkan creator akan tampil di sini."
            }
          </p>
          <div class="mt-5 flex flex-wrap justify-center gap-2">
            ${
              filtered
                ? `<button type="button" class="btn btn-secondary btn-sm" data-filter-reset>${icon("x", "w-3.5 h-3.5")}<span>Lepas filter</span></button>`
                : session.isCreator
                  ? `<a class="btn btn-primary btn-sm" href="#/studio/new">${icon("plus", "w-3.5 h-3.5")}<span>Konten baru</span></a>`
                  : ""
            }
          </div>
        </div>`;
      return;
    }

    body.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-seam pb-2.5">
        <p class="text-xs font-semibold tracking-[0.09em] text-mist-dim uppercase">Daftar stasiun</p>
        <p class="num text-xs text-mist-dim">${filtered ? `${items.length} dari ${state.media.length} stasiun` : `${items.length} stasiun`}</p>
      </div>
      <div class="divide-y divide-seam">${items.map(mediaRow).join("")}</div>`;
  }

  function paint() {
    renderRail();
    renderMobileFilters();
    renderBody();
  }

  function openMedia(id) {
    const item = state.media.find((entry) => String(entry.id) === String(id));
    if (!item) return;
    closeDialog();

    const videoSrc = storagePath(item.url);
    const posterSrc = storagePath(item.thumbnail);

    const node = document.createElement("dialog");
    node.className = "sheet sheet-wide";
    node.setAttribute("aria-labelledby", "detail-title");
    node.innerHTML = `
      <div class="flex items-start justify-between gap-4 p-4 sm:p-5">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 id="detail-title" class="text-xl leading-snug font-bold">${escapeHtml(mediaTitle(item))}</h2>
            ${statusChip(item.status)}
          </div>
          <p class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist-dim">
            <span class="inline-flex items-center gap-1.5">${icon("compass", "w-3.5 h-3.5")}${escapeHtml(categoryName(item))}</span>
            <span class="inline-flex items-center gap-1.5">${icon("clock", "w-3.5 h-3.5")}${escapeHtml(formatDate(item.updated_at || item.created_at))}</span>
          </p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-dialog aria-label="Tutup detail">
          ${icon("x", "w-4 h-4")}
        </button>
      </div>
      <div class="border-t border-seam bg-enamel-900">
        <video class="block aspect-video w-full bg-black" controls preload="metadata" poster="${escapeHtml(posterSrc)}" src="${escapeHtml(videoSrc)}">
          Peramban Anda tidak dapat memutar video ini.
        </video>
      </div>
      <div class="grid gap-4 p-4 sm:p-5">
        <p class="measure text-sm leading-relaxed text-mist">${escapeHtml(item.description || "Tanpa deskripsi.")}</p>
        <div class="flex flex-wrap gap-2">
          <a class="btn btn-secondary btn-sm" href="${escapeHtml(videoSrc)}" target="_blank" rel="noopener noreferrer">
            ${icon("external", "w-3.5 h-3.5")}<span>Buka file video</span>
          </a>
          ${
            session.isCreator
              ? `<a class="btn btn-secondary btn-sm" href="#/studio/${escapeHtml(item.id)}/edit">${icon("pencil", "w-3.5 h-3.5")}<span>Ubah di Studio</span></a>`
              : ""
          }
        </div>
        <p class="text-xs leading-relaxed text-mist-dim">
          File dilayani dari <span class="num">${escapeHtml(storagePath(item.thumbnail).replace(/\/[^/]+$/, ""))}</span> — URL langsung dari API.
        </p>
      </div>`;

    node.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-dialog]") || event.target === node) {
        closeDialog();
      }
    });
    node.addEventListener("close", () => {
      if (dialog === node) dialog = null;
      node.remove();
    });

    document.body.appendChild(node);
    dialog = node;
    node.showModal();
  }

  outlet.addEventListener("click", onOutletClick);
  document.addEventListener("keydown", onKeydown);

  await load();

  return teardown;
}
