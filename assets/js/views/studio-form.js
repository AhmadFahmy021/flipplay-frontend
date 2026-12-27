// Form tambah/ubah konten: multipart FormData, error validasi per field, loading state.
import { api, ApiError } from "../api.js";
import {
  escapeHtml,
  icon,
  statusChip,
  statusMeta,
  STATUS_ORDER,
  formatBytes,
  storagePath,
  toast,
  clearFieldErrors,
  showFieldErrors,
} from "../ui.js";
import { navigate } from "../router.js";

const THUMB_TYPES = ["image/jpeg", "image/png", "image/gif", "image/svg+xml", "image/jpg"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/x-ms-wmv", "video/avi"];
const THUMB_MAX_BYTES = 2048 * 1024;
const VIDEO_MAX_BYTES = 102400 * 1024;

export async function renderStudioForm({ outlet, mode, params, navigate: go }) {
  const isEdit = mode === "edit";
  const mediaId = params?.id || null;
  const nav = typeof go === "function" ? go : navigate;

  let item = null;
  let categories = [];
  let loadError = null;

  outlet.innerHTML = `
    <div class="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:py-10">
      <a class="inline-flex items-center gap-1.5 text-sm font-medium text-mist hover:text-porcelain" href="#/studio">
        ${icon("arrowLeft", "w-4 h-4")}<span>Kembali ke Creator Studio</span>
      </a>
      <div class="mt-5" data-form-body>
        <div class="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-hidden="true">
          <div class="space-y-4">
            <div class="skeleton h-8 w-1/2"></div>
            <div class="skeleton h-11 w-full"></div>
            <div class="skeleton h-28 w-full"></div>
            <div class="skeleton h-11 w-full"></div>
          </div>
          <div class="skeleton h-40 w-full"></div>
        </div>
      </div>
    </div>`;

  const body = outlet.querySelector("[data-form-body]");

  async function load() {
    try {
      const [categoryRes, mediaRes] = await Promise.all([
        api.listCategories(),
        isEdit ? api.getMedia(mediaId) : Promise.resolve(null),
      ]);
      categories = Array.isArray(categoryRes?.data) ? categoryRes.data : [];
      item = mediaRes?.data || null;
      if (isEdit && !item) loadError = new ApiError("Konten tidak ditemukan.", { status: 404 });
    } catch (error) {
      loadError = error instanceof ApiError ? error : new ApiError("Data formulir gagal dimuat.");
    }
  }

  await load();

  if (loadError) {
    body.innerHTML = `
      <div class="notice mt-4" data-tone="danger" role="alert">
        <span class="mt-0.5 shrink-0">${icon("alert", "w-4 h-4")}</span>
        <div class="min-w-0">
          <p class="font-semibold">${escapeHtml(loadError.message)}</p>
          <p class="mt-0.5 text-mist">${
            loadError.status === 403
              ? "Akun Anda tidak berwenang mengelola konten ini."
              : "Periksa kembali tautan atau pilih konten lain dari daftar studio."
          }</p>
          <a class="btn btn-secondary btn-sm mt-3" href="#/studio">${icon("arrowLeft", "w-3.5 h-3.5")}<span>Ke daftar konten</span></a>
        </div>
      </div>`;
    return () => {};
  }

  const currentStatus = item?.status || "upcoming";
  const currentCategory = item?.category?.id ?? item?.category_id ?? "";

  body.innerHTML = `
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="rail-heading">Creator Studio</p>
        <h1 class="mt-2 text-[2rem] leading-tight font-extrabold sm:text-[2.15rem]">
          ${isEdit ? "Ubah konten" : "Konten baru"}
        </h1>
        <p class="measure mt-1.5 text-sm leading-relaxed text-mist">
          ${
            isEdit
              ? "Perubahan dikirim sebagai FormData multipart. Biarkan kolom berkas kosong bila tidak ingin mengganti file lama."
              : "Isi judul, deskripsi, status, kategori, lalu unggah thumbnail dan file video. Semua berkas dikirim sekaligus lewat FormData."
          }
        </p>
      </div>
      ${isEdit && item ? statusChip(item.status) : ""}
    </header>

    <form class="mt-6" novalidate data-media-form enctype="multipart/form-data">
      <p class="notice" data-tone="danger" data-error-summary hidden role="alert"></p>

      <div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-8">
        <section class="grid grid-cols-[minmax(0,1fr)] gap-5">
          <div>
            <label class="label" for="title">Judul konten</label>
            <input class="input" id="title" name="title" type="text" maxlength="200" placeholder="Contoh: Dasar animasi frame by frame" value="${escapeHtml(item?.title || "")}" required />
            <p class="field-error" data-error-for="title" hidden></p>
            <p class="field-hint">Maksimal 200 karakter.</p>
          </div>

          <div>
            <label class="label" for="description">Deskripsi</label>
            <textarea class="textarea" id="description" name="description" rows="4" placeholder="Ceritakan singkat isi video ini." required>${escapeHtml(item?.description || "")}</textarea>
            <p class="field-error" data-error-for="description" hidden></p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label class="label" for="status">Status</label>
              <select class="select" id="status" name="status" required>
                ${STATUS_ORDER.map((value) => {
                  const meta = statusMeta(value);
                  return `<option value="${escapeHtml(meta.value)}" ${currentStatus === meta.value ? "selected" : ""}>${escapeHtml(meta.label)}</option>`;
                }).join("")}
              </select>
              <p class="field-error" data-error-for="status" hidden></p>
            </div>

            <div>
              <label class="label" for="category_id">Kategori</label>
              <select class="select" id="category_id" name="category_id" required>
                <option value="" ${currentCategory ? "" : "selected"} disabled>Pilih kategori</option>
                ${categories
                  .map(
                    (cat) =>
                      `<option value="${escapeHtml(cat.id)}" ${String(currentCategory) === String(cat.id) ? "selected" : ""}>${escapeHtml(cat.name)}</option>`
                  )
                  .join("")}
              </select>
              <p class="field-error" data-error-for="category_id" hidden></p>
            </div>
          </div>

          <div>
            <label class="label" for="thumbnail">Thumbnail (gambar)</label>
            <div class="file-field" data-file-field="thumbnail">
              <input class="file-input" id="thumbnail" name="thumbnail" type="file" accept="image/png,image/jpeg,image/gif,image/svg+xml" ${isEdit ? "" : "required"} />
              <p class="field-hint">Format JPG, PNG, GIF, atau SVG. Maksimal 2 MB.</p>
            </div>
            <p class="field-error" data-error-for="thumbnail" hidden></p>
          </div>

          <div>
            <label class="label" for="url">File video</label>
            <div class="file-field" data-file-field="url">
              <input class="file-input" id="url" name="url" type="file" accept="video/mp4,video/quicktime,video/x-msvideo,video/x-ms-wmv,video/avi" ${isEdit ? "" : "required"} />
              <p class="field-hint">Format MP4, MOV, AVI, atau WMV. Maksimal 100 MB.</p>
            </div>
            <p class="field-error" data-error-for="url" hidden></p>
          </div>

          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button type="submit" class="btn btn-primary" data-submit>
              ${icon(isEdit ? "check" : "upload", "w-4 h-4")}
              <span data-submit-label>${isEdit ? "Simpan perubahan" : "Unggah konten"}</span>
            </button>
            <a class="btn btn-ghost" href="#/studio">Batal</a>
          </div>
        </section>

        <aside class="panel grid grid-cols-[minmax(0,1fr)] gap-4 p-4" aria-label="Pratinjau berkas">
          <h2 class="rail-heading">Pratinjau</h2>
          <div data-preview-thumb>
            ${
              item?.thumbnail
                ? `<span class="thumb-frame"><img src="${escapeHtml(storagePath(item.thumbnail))}" alt="Thumbnail tersimpan" /><span class="thumb-fallback">${icon("image", "w-6 h-6")}</span></span>
                   <p class="mt-2 truncate text-xs text-mist-dim" title="${escapeHtml(item.thumbnail)}">Tersimpan · ${escapeHtml(storagePath(item.thumbnail).split("/").pop() || "")}</p>`
                : `<div class="flex aspect-video items-center justify-center rounded-[0.625rem] border border-dashed border-seam-hi bg-enamel-900 text-mist-dim">${icon("image", "w-6 h-6")}</div>
                   <p class="mt-2 text-xs text-mist-dim">Belum ada thumbnail dipilih.</p>`
            }
          </div>
          <div class="seam"></div>
          <div data-preview-video>
            ${
              item?.url
                ? `<p class="num truncate text-xs text-mist" title="${escapeHtml(item.url)}">Tersimpan · ${escapeHtml(storagePath(item.url).split("/").pop() || "")}</p>`
                : `<p class="text-xs text-mist-dim">Belum ada video dipilih.</p>`
            }
          </div>
          <div class="seam"></div>
          <p class="text-xs leading-relaxed text-mist-dim">
            Berkas dikirim ke <span class="num">POST ${escapeHtml((item ? `/api/media/${item.id}` : "/api/media"))}</span>
            ${isEdit ? 'dengan <span class="num">_method=PUT</span>' : ""} sebagai <span class="num">multipart/form-data</span>.
          </p>
        </aside>
      </div>
    </form>`;

  const form = body.querySelector("[data-media-form]");
  const submit = body.querySelector("[data-submit]");
  const summary = body.querySelector("[data-error-summary]");
  const thumbInput = body.querySelector("#thumbnail");
  const videoInput = body.querySelector("#url");
  const thumbPreview = body.querySelector("[data-preview-thumb]");
  const videoPreview = body.querySelector("[data-preview-video]");

  let objectUrls = [];

  function releasePreviews() {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls = [];
  }

  function setBusy(busy, label) {
    submit.disabled = busy;
    form.setAttribute("aria-busy", String(busy));
    if (busy) {
      submit.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${escapeHtml(label)}</span>`;
    } else {
      submit.innerHTML = `${icon(isEdit ? "check" : "upload", "w-4 h-4")}<span data-submit-label>${isEdit ? "Simpan perubahan" : "Unggah konten"}</span>`;
    }
    body.querySelectorAll("input, select, textarea").forEach((field) => {
      if (field === submit) return;
      field.disabled = busy;
    });
  }

  thumbInput.addEventListener("change", () => {
    const file = thumbInput.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    thumbPreview.innerHTML = `
      <span class="thumb-frame"><img src="${url}" alt="Pratinjau thumbnail" /><span class="thumb-fallback">${icon("image", "w-6 h-6")}</span></span>
      <p class="mt-2 truncate text-xs text-mist" title="${escapeHtml(file.name)}">${escapeHtml(file.name)} · ${formatBytes(file.size)}</p>`;
  });

  videoInput.addEventListener("change", () => {
    const file = videoInput.files?.[0];
    if (!file) return;
    videoPreview.innerHTML = `<p class="truncate text-xs text-mist" title="${escapeHtml(file.name)}">${escapeHtml(file.name)} · ${formatBytes(file.size)}</p>`;
  });

  function validate(values) {
    const errors = {};
    const title = String(values.title || "").trim();
    const description = String(values.description || "").trim();
    const status = String(values.status || "");
    const categoryId = String(values.category_id || "");
    const thumbFile = thumbInput.files?.[0] || null;
    const videoFile = videoInput.files?.[0] || null;

    if (!title) errors.title = ["Judul konten wajib diisi."];
    else if (title.length > 200) errors.title = ["Judul konten maksimal 200 karakter."];

    if (!description) errors.description = ["Deskripsi wajib diisi."];

    if (!status) errors.status = ["Status wajib dipilih."];
    if (!categoryId) errors.category_id = ["Kategori wajib dipilih."];

    if (!isEdit && !thumbFile) {
      errors.thumbnail = ["Thumbnail wajib diunggah."];
    } else if (thumbFile) {
      if (!THUMB_TYPES.includes(thumbFile.type)) {
        errors.thumbnail = ["Thumbnail harus berupa gambar JPG, PNG, GIF, atau SVG."];
      } else if (thumbFile.size > THUMB_MAX_BYTES) {
        errors.thumbnail = [`Thumbnail terlalu besar (${formatBytes(thumbFile.size)}). Maksimal 2 MB.`];
      }
    }

    if (!isEdit && !videoFile) {
      errors.url = ["File video wajib diunggah."];
    } else if (videoFile) {
      if (!VIDEO_TYPES.includes(videoFile.type)) {
        errors.url = ["File video harus berformat MP4, MOV, AVI, atau WMV."];
      } else if (videoFile.size > VIDEO_MAX_BYTES) {
        errors.url = [`File video terlalu besar (${formatBytes(videoFile.size)}). Maksimal 100 MB.`];
      }
    }

    return errors;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    clearFieldErrors(form);
    const values = Object.fromEntries(new FormData(form).entries());
    const localErrors = validate(values);

    if (Object.keys(localErrors).length) {
      showFieldErrors(form, localErrors);
      summary.textContent = "Periksa kembali isian yang ditandai.";
      summary.hidden = false;
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const formData = new FormData();
    formData.append("title", String(values.title || "").trim());
    formData.append("description", String(values.description || "").trim());
    formData.append("status", String(values.status || ""));
    formData.append("category_id", String(values.category_id || ""));

    const thumbFile = thumbInput.files?.[0];
    if (thumbFile) formData.append("thumbnail", thumbFile);
    const videoFile = videoInput.files?.[0];
    if (videoFile) formData.append("url", videoFile);
    if (isEdit) formData.append("_method", "PUT");

    setBusy(true, isEdit ? "Menyimpan…" : "Mengunggah…");

    try {
      if (isEdit) {
        await api.updateMedia(mediaId, formData);
      } else {
        await api.createMedia(formData);
      }

      toast(
        isEdit
          ? `"${values.title.trim()}" berhasil diperbarui.`
          : `"${values.title.trim()}" berhasil diunggah. Konten langsung tampil di halaman utama.`,
        { tone: "ok" }
      );
      nav("/studio");
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      const leftovers = apiError?.errors ? showFieldErrors(form, apiError.errors) : [];
      const hasFieldNotes = Boolean(form.querySelector("[data-error-for]:not([hidden])"));

      if (!hasFieldNotes) {
        summary.textContent = apiError?.message || "Permintaan gagal. Silakan coba lagi.";
        summary.hidden = false;
      } else if (leftovers.length) {
        summary.textContent = leftovers[0];
        summary.hidden = false;
      }

      if (apiError?.status === 403) {
        summary.textContent =
          "Anda tidak memiliki akses untuk tindakan ini. Hanya akun creator yang bisa mengelola konten.";
        summary.hidden = false;
      }

      const firstInvalid = form.querySelector("[aria-invalid='true']");
      if (firstInvalid) firstInvalid.focus();
    } finally {
      setBusy(false);
    }
  });

  return () => {
    releasePreviews();
  };
}
