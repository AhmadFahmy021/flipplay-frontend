// Halaman admin: kelola kategori FlipPlay (tambah, ubah nama, hapus).
import { api, ApiError } from "../api.js";
import {
  escapeHtml,
  icon,
  formatDate,
  confirmAction,
  toast,
  clearFieldErrors,
  showFieldErrors,
} from "../ui.js";

const NAME_MAX = 150;
const INKS = ["ink-scarlet", "ink-cobalt", "ink-amber", "ink-jade"];
const FORBIDDEN_MESSAGE =
  "Anda tidak memiliki akses untuk mengelola kategori. Halaman ini khusus akun dengan role admin.";

function sortCategories(list) {
  return [...list].sort((a, b) =>
    String(a.name).localeCompare(String(b.name), "id")
  );
}

function inkFor(index) {
  return INKS[index % INKS.length];
}

function listSkeleton() {
  return Array.from({ length: 4 })
    .map(
      () => `
      <div class="grid grid-cols-[1.875rem_minmax(0,1fr)] items-center py-4 sm:px-2.5" aria-hidden="true">
        <span class="skeleton h-3 w-3 justify-self-center rounded-full"></span>
        <div class="flex flex-wrap items-center justify-between gap-3 px-1">
          <div class="space-y-2">
            <div class="skeleton h-5 w-40"></div>
            <div class="skeleton h-3.5 w-56"></div>
          </div>
          <div class="skeleton h-9 w-36"></div>
        </div>
      </div>`
    )
    .join("");
}

export async function renderAdminCategories({ outlet }) {
  outlet.innerHTML = `
    <div class="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:py-10">
      <header>
        <p class="rail-heading">Admin</p>
        <h1 class="mt-2 text-[2rem] leading-tight font-extrabold sm:text-[2.15rem]">Kelola kategori</h1>
        <p class="measure mt-1.5 text-sm leading-relaxed text-mist">
          Kategori adalah jalur yang dipakai untuk memfilter katalog di halaman Jelajahi dan
          menjadi pilihan kategori saat creator mengunggah konten. Hanya akun ber-role admin
          yang dapat menambah, mengubah, atau menghapus kategori.
        </p>
      </header>

      <div class="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
        <section aria-labelledby="category-list-heading">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-seam pb-2.5">
            <h2 id="category-list-heading" class="rail-heading">Daftar kategori</h2>
            <p class="num text-xs text-mist-dim" data-count></p>
          </div>
          <div class="divide-y divide-seam" data-category-list>
            ${listSkeleton()}
          </div>
        </section>

        <aside class="panel p-4 sm:p-5" aria-labelledby="category-create-heading">
          <h2 id="category-create-heading" class="rail-heading">Tambah kategori</h2>
          <form class="mt-3 grid gap-3" novalidate data-create-form>
            <p class="notice" data-tone="danger" data-error-summary hidden role="alert"></p>
            <div>
              <label class="label" for="category-name">Nama kategori</label>
              <input
                class="input"
                id="category-name"
                name="name"
                type="text"
                maxlength="${NAME_MAX}"
                autocomplete="off"
                placeholder="Contoh: Animasi 2D"
                required
                data-create-input
              />
              <p class="field-error" data-error-for="name" hidden></p>
              <p class="field-hint">Maksimal ${NAME_MAX} karakter. Kategori baru langsung muncul di jalur kategori halaman Jelajahi.</p>
            </div>
            <button type="submit" class="btn btn-primary w-full" data-create-submit>
              ${icon("plus", "w-4 h-4")}<span data-create-label>Tambah kategori</span>
            </button>
          </form>
          <div class="seam my-4"></div>
          <p class="text-xs leading-relaxed text-mist-dim">
            Dikirim ke <span class="num">POST /api/category</span> dengan token Bearer role
            admin. Menghapus kategori ikut menghapus konten yang memakainya.
          </p>
        </aside>
      </div>
    </div>`;

  const listNode = outlet.querySelector("[data-category-list]");
  const countNode = outlet.querySelector("[data-count]");
  const createForm = outlet.querySelector("[data-create-form]");
  const createInput = outlet.querySelector("[data-create-input]");
  const createSubmit = outlet.querySelector("[data-create-submit]");

  const state = {
    loading: true,
    error: null,
    categories: [],
    counts: new Map(),
    editingId: null,
    editBusyId: null,
    deleteBusyId: null,
    focusEdit: false,
  };

  function teardown() {
    outlet.removeEventListener("click", onOutletClick);
    outlet.removeEventListener("submit", onOutletSubmit);
  }

  async function load() {
    state.loading = true;
    state.error = null;
    paint();
    try {
      const [categoryRes, mediaRes] = await Promise.all([
        api.listCategories(),
        api.listMedia().catch(() => ({ data: [] })),
      ]);
      state.categories = sortCategories(
        Array.isArray(categoryRes?.data) ? categoryRes.data : []
      );
      const counts = new Map();
      for (const item of Array.isArray(mediaRes?.data) ? mediaRes.data : []) {
        const id = item?.category?.id;
        if (id == null) continue;
        counts.set(String(id), (counts.get(String(id)) || 0) + 1);
      }
      state.counts = counts;
    } catch (error) {
      state.error =
        error instanceof ApiError
          ? error
          : new ApiError("Daftar kategori gagal dimuat.");
    } finally {
      state.loading = false;
      paint();
    }
  }

  // Respons POST/PUT/DELETE hanya berisi pesan, jadi daftar disegarkan dari API.
  async function refreshCategories() {
    try {
      const res = await api.listCategories();
      if (Array.isArray(res?.data)) state.categories = sortCategories(res.data);
    } catch {
      /* daftar lokal tetap dipakai agar halaman tidak kosong */
    }
  }

  function editRow(item, ink) {
    const busy = state.editBusyId === String(item.id);
    return `
      <article class="station-row ${ink}" data-id="${escapeHtml(item.id)}">
        <span class="row-rail" aria-hidden="true"></span>
        <span class="row-dot" aria-hidden="true"></span>
        <form class="col-start-2 grid gap-2" novalidate data-edit-form="${escapeHtml(item.id)}" aria-label="Ubah kategori ${escapeHtml(item.name)}">
          <label class="label mb-0" for="edit-category-${escapeHtml(item.id)}">Nama kategori</label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <input
              class="input min-w-0 flex-1"
              id="edit-category-${escapeHtml(item.id)}"
              name="name"
              type="text"
              maxlength="${NAME_MAX}"
              autocomplete="off"
              value="${escapeHtml(item.name)}"
              required
              ${busy ? "disabled" : ""}
              data-edit-input
            />
            <div class="flex shrink-0 items-center gap-2">
              <button type="submit" class="btn btn-primary btn-sm" ${busy ? "disabled" : ""}>
                ${busy ? `<span class="spinner" aria-hidden="true"></span>` : icon("check", "w-3.5 h-3.5")}
                <span>${busy ? "Menyimpan…" : "Simpan"}</span>
              </button>
              <button type="button" class="btn btn-ghost btn-sm" data-cancel-edit ${busy ? "disabled" : ""}>Batal</button>
            </div>
          </div>
          <p class="field-error" data-error-for="name" hidden></p>
        </form>
      </article>`;
  }

  function viewRow(item, ink, index) {
    const id = String(item.id);
    const deleting = state.deleteBusyId === id;
    const locked = Boolean(state.editBusyId || state.deleteBusyId);
    const count = state.counts.get(id) || 0;
    return `
      <article class="station-row ${ink}" data-id="${escapeHtml(id)}">
        <span class="row-rail" aria-hidden="true"></span>
        <span class="row-dot" aria-hidden="true"></span>
        <div class="col-start-2 flex flex-wrap items-center justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-lg leading-snug font-bold tracking-[-0.018em]">${escapeHtml(item.name)}</h3>
            <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist-dim">
              <span class="inline-flex items-center gap-1.5">${icon("film", "w-3.5 h-3.5")}<span class="num">${count}</span><span>konten</span></span>
              <span class="inline-flex items-center gap-1.5">${icon("clock", "w-3.5 h-3.5")}${escapeHtml(formatDate(item.updated_at || item.created_at))}</span>
              <span class="num">Stasiun ${String(index + 1).padStart(2, "0")}</span>
            </div>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <button type="button" class="btn btn-secondary btn-sm" data-edit="${escapeHtml(id)}" ${locked ? "disabled" : ""}>
              ${icon("pencil", "w-3.5 h-3.5")}<span>Ubah</span>
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-delete="${escapeHtml(id)}" ${locked ? "disabled" : ""}>
              ${deleting ? `<span class="spinner" aria-hidden="true"></span>` : icon("trash", "w-3.5 h-3.5")}
              <span>${deleting ? "Menghapus…" : "Hapus"}</span>
            </button>
          </div>
        </div>
      </article>`;
  }

  function paint() {
    if (state.loading) {
      countNode.textContent = "";
      listNode.innerHTML = listSkeleton();
      return;
    }

    if (state.error) {
      countNode.textContent = "";
      listNode.innerHTML = `
        <div class="notice mt-4" data-tone="danger" role="alert">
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

    countNode.textContent = `${state.categories.length} kategori`;

    if (!state.categories.length) {
      listNode.innerHTML = `
        <div class="panel-quiet mt-4 px-5 py-12 text-center">
          <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-seam bg-enamel-900 text-mist-dim">${icon("layers", "w-6 h-6")}</span>
          <h3 class="mt-4 text-lg font-bold">Belum ada kategori</h3>
          <p class="measure mx-auto mt-1.5 text-sm leading-relaxed text-mist">
            Creator butuh minimal satu kategori untuk mengunggah konten. Tambahkan kategori
            pertama lewat formulir di samping.
          </p>
        </div>`;
      return;
    }

    listNode.innerHTML = state.categories
      .map((item, index) => {
        const ink = inkFor(index);
        return state.editingId === String(item.id)
          ? editRow(item, ink)
          : viewRow(item, ink, index);
      })
      .join("");

    if (state.focusEdit) {
      state.focusEdit = false;
      const input = listNode.querySelector("[data-edit-input]");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  }

  function validateName(raw) {
    const name = String(raw ?? "").trim();
    if (!name) return { error: "Nama kategori wajib diisi." };
    if (name.length > NAME_MAX) {
      return { error: `Nama kategori maksimal ${NAME_MAX} karakter.` };
    }
    return { name };
  }

  function setCreateBusy(busy) {
    createSubmit.disabled = busy;
    createInput.disabled = busy;
    createForm.setAttribute("aria-busy", String(busy));
    createSubmit.innerHTML = busy
      ? `<span class="spinner" aria-hidden="true"></span><span>Menyimpan…</span>`
      : `${icon("plus", "w-4 h-4")}<span data-create-label>Tambah kategori</span>`;
  }

  async function submitCreate(event) {
    event.preventDefault();
    if (createSubmit.disabled) return;

    clearFieldErrors(createForm);
    const { name, error } = validateName(createInput.value);
    if (error) {
      showFieldErrors(createForm, { name: [error] });
      createInput.focus();
      return;
    }

    setCreateBusy(true);
    try {
      await api.createCategory({ name });
      await refreshCategories();
      createForm.reset();
      createInput.value = "";
      state.editingId = null;
      paint();
      toast(`Kategori "${name}" berhasil ditambahkan.`, { tone: "ok" });
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null;
      const summary = createForm.querySelector("[data-error-summary]");
      if (apiError?.status === 403) {
        summary.textContent = FORBIDDEN_MESSAGE;
        summary.hidden = false;
      } else if (apiError?.errors) {
        showFieldErrors(createForm, apiError.errors, ["name"]);
      } else {
        summary.textContent = apiError?.message || "Kategori gagal ditambahkan.";
        summary.hidden = false;
      }
      createInput.focus();
    } finally {
      setCreateBusy(false);
    }
  }

  async function submitEdit(form) {
    const id = form.getAttribute("data-edit-form");
    const input = form.querySelector("[data-edit-input]");
    if (!input || input.disabled) return;

    const item = state.categories.find((entry) => String(entry.id) === String(id));
    if (!item) return;

    clearFieldErrors(form);
    const { name, error } = validateName(input.value);
    if (error) {
      showFieldErrors(form, { name: [error] });
      input.focus();
      return;
    }
    if (name === String(item.name)) {
      state.editingId = null;
      paint();
      return;
    }

    state.editBusyId = id;
    paint();
    try {
      await api.updateCategory(id, { name });
      await refreshCategories();
      state.editBusyId = null;
      state.editingId = null;
      paint();
      toast(`Kategori "${item.name}" diubah menjadi "${name}".`, { tone: "ok" });
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null;
      state.editBusyId = null;
      paint();
      const activeForm = listNode.querySelector(`[data-edit-form="${CSS.escape(id)}"]`);
      if (!activeForm) return;
      if (apiError?.status === 403) {
        toast(FORBIDDEN_MESSAGE, { tone: "danger" });
      } else if (apiError?.errors) {
        showFieldErrors(activeForm, apiError.errors, ["name"]);
      } else {
        toast(apiError?.message || "Kategori gagal diperbarui.", { tone: "danger" });
      }
    }
  }

  async function onOutletSubmit(event) {
    const editForm = event.target.closest("[data-edit-form]");
    if (editForm) {
      event.preventDefault();
      submitEdit(editForm);
    }
  }

  async function onOutletClick(event) {
    if (event.target.closest("[data-retry]")) {
      load();
      return;
    }

    const editButton = event.target.closest("[data-edit]");
    if (editButton && !editButton.disabled) {
      state.editingId = editButton.getAttribute("data-edit");
      state.focusEdit = true;
      paint();
      return;
    }

    if (event.target.closest("[data-cancel-edit]")) {
      state.editingId = null;
      paint();
      return;
    }

    const deleteButton = event.target.closest("[data-delete]");
    if (!deleteButton || deleteButton.disabled) return;

    const id = deleteButton.getAttribute("data-delete");
    const item = state.categories.find((entry) => String(entry.id) === String(id));
    if (!item) return;

    const count = state.counts.get(String(id)) || 0;
    const ok = await confirmAction({
      title: "Hapus kategori?",
      body:
        count > 0
          ? `Kategori "${item.name}" akan dihapus permanen beserta ${count} konten yang memakainya. Tindakan ini tidak bisa dibatalkan.`
          : `Kategori "${item.name}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: "Hapus kategori",
      cancelLabel: "Batal",
      tone: "danger",
    });
    if (!ok) return;

    state.deleteBusyId = id;
    paint();
    try {
      await api.deleteCategory(id);
      await refreshCategories();
      state.deleteBusyId = null;
      if (state.editingId === String(id)) state.editingId = null;
      paint();
      toast(`Kategori "${item.name}" berhasil dihapus.`, { tone: "ok" });
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null;
      state.deleteBusyId = null;
      paint();
      if (apiError?.status === 403) {
        toast(FORBIDDEN_MESSAGE, { tone: "danger" });
      } else {
        toast(apiError?.message || "Kategori gagal dihapus.", { tone: "danger" });
      }
    }
  }

  createForm.addEventListener("submit", submitCreate);
  outlet.addEventListener("click", onOutletClick);
  outlet.addEventListener("submit", onOutletSubmit);

  await load();

  return teardown;
}