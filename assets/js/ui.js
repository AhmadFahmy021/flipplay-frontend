// Utilitas tampilan: ikon SVG, peta status, toast, format tanggal, error per field.
import { CONFIG } from "./config.js";

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

// ------------------------------------------------------------------
// Ikon: satu keluarga (lucide-style), stroke 1.75, ukuran 1em
// ------------------------------------------------------------------
const ICONS = {
  play: '<path d="M6 4.5 19 12 6 19.5Z"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
  studio:
    '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/><path d="M8 11h4M15 11h1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  login:
    '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
  pencil:
    '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash:
    '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
  upload:
    '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  image:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-5 6-3-3-5 5"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  alert:
    '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 17.3A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.7L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  refresh:
    '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M3 3l18 18"/><path d="M10.6 6.2A9.7 9.7 0 0 1 12 6c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 7.6A17 17 0 0 0 2 13s3.6 7 10 7a9.6 9.6 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  inbox:
    '<path d="M3 12h5l1.5 3h5L16 12h5"/><path d="M5.5 4.5h13L21 12v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z"/>',
  shield:
    '<path d="M12 3 4.5 6v6c0 4.2 3.1 7.6 7.5 9 4.4-1.4 7.5-4.8 7.5-9V6Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  external:
    '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>',
};

export function icon(name, className = "w-4 h-4") {
  const path = ICONS[name] || ICONS.info;
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
}

// ------------------------------------------------------------------
// Status media — nilai backend dipertahankan apa adanya (enum ejaan backend)
// ------------------------------------------------------------------
export const STATUS = {
  upcoming: { value: "upcoming", label: "Segera Hadir", ink: "ink-cobalt" },
  "on going": { value: "on going", label: "Sedang Berjalan", ink: "ink-amber" },
  finshed: { value: "finshed", label: "Selesai", ink: "ink-jade" },
};

export const STATUS_ORDER = ["upcoming", "on going", "finshed"];

export function statusMeta(status) {
  return (
    STATUS[status] || { value: status, label: status || "Tanpa status", ink: "ink-mist" }
  );
}

export function statusChip(status) {
  const meta = statusMeta(status);
  return `<span class="line-chip ${meta.ink}">${escapeHtml(meta.label)}</span>`;
}

// ------------------------------------------------------------------
// Format
// ------------------------------------------------------------------
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

export function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function mediaTitle(item) {
  return item?.title || "Tanpa judul";
}

export function categoryName(item) {
  return item?.category?.name || "Tanpa kategori";
}

// ------------------------------------------------------------------
// Terjemahan pesan validasi Laravel → bahasa Indonesia
// ------------------------------------------------------------------
const RULE_ID = {
  required: (label) => `${label} wajib diisi.`,
  string: (label) => `${label} harus berupa teks.`,
  email: (label) => `${label} harus berupa alamat email yang valid.`,
  numeric: (label) => `${label} harus berupa angka.`,
  file: (label) => `${label} harus berupa berkas.`,
  image: (label) => `${label} harus berupa gambar.`,
  "unique:users,email": () => "Email sudah terdaftar. Gunakan email lain.",
  "unique:users,username": () => "Username sudah dipakai. Gunakan username lain.",
  "exists:category,id": () => "Kategori yang dipilih tidak tersedia.",
};

const FIELD_LABELS = {
  name: "Nama",
  username: "Username",
  email: "Email",
  password: "Kata sandi",
  title: "Judul",
  description: "Deskripsi",
  thumbnail: "Thumbnail",
  url: "File video",
  status: "Status",
  category_id: "Kategori",
  role: "Role",
};

function labelFor(field) {
  return FIELD_LABELS[field] || field;
}

// Mengubah pesan Laravel (Inggris) menjadi kalimat Indonesia yang ramah.
export function translateFieldError(field, message) {
  const label = labelFor(field);
  const raw = String(message || "");
  const text = raw.toLowerCase();

  if (text.includes("field is required") || text.includes("must be provided")) {
    return RULE_ID.required(label);
  }
  if (text.includes("must be a string")) return RULE_ID.string(label);
  if (text.includes("must be a valid email")) return RULE_ID.email(label);
  if (text.includes("has already been taken")) {
    if (field === "username") return RULE_ID["unique:users,username"]();
    if (field === "email") return RULE_ID["unique:users,email"]();
    return `${label} sudah dipakai.`;
  }
  if (text.includes("must be at least 8 characters")) {
    return `${label} minimal 8 karakter.`;
  }
  if (text.includes("must not be greater than")) {
    const match = raw.match(/(\d+)\s+characters/i);
    return match ? `${label} maksimal ${match[1]} karakter.` : `${label} terlalu panjang.`;
  }
  if (text.includes("must be a file of type")) {
    const match = raw.match(/type:\s*([^.]+)/i);
    const types = match ? match[1].replace(/,/g, ", ").toUpperCase() : "";
    return types
      ? `${label} harus berupa berkas ${types}.`
      : `${label} memiliki tipe berkas yang tidak diizinkan.`;
  }
  if (text.includes("may not be greater than")) {
    const match = raw.match(/(\d+)\s+kilobytes/i);
    return match
      ? `${label} maksimal ${formatBytes(Number(match[1]) * 1024)}.`
      : `${label} terlalu besar.`;
  }
  if (text.includes("selected status is invalid")) {
    return "Status tidak dikenali. Pilih salah satu status yang tersedia.";
  }
  if (text.includes("selected category_id is invalid")) {
    return "Kategori yang dipilih tidak ditemukan.";
  }
  if (text.includes("failed to upload")) {
    return `${label} gagal diunggah. Periksa ukuran berkas lalu coba lagi.`;
  }
  return raw || `${label} tidak valid.`;
}

// ------------------------------------------------------------------
// Error per field
// ------------------------------------------------------------------
export function clearFieldErrors(form) {
  if (!form) return;
  form.querySelectorAll("[data-error-for]").forEach((node) => {
    node.textContent = "";
    node.hidden = true;
  });
  form.querySelectorAll("[aria-invalid='true']").forEach((node) => {
    node.removeAttribute("aria-invalid");
  });
  const summary = form.querySelector("[data-error-summary]");
  if (summary) {
    summary.hidden = true;
    summary.textContent = "";
  }
}

// errors: { field: [pesan, ...] }. Mengembalikan daftar field yang tidak dikenal form.
export function showFieldErrors(form, errors, knownFields = []) {
  if (!form || !errors) return [];
  const leftovers = [];

  for (const [field, messages] of Object.entries(errors)) {
    const raw = Array.isArray(messages) ? messages[0] : String(messages);
    const note = form.querySelector(`[data-error-for="${field}"]`);
    const input = form.querySelector(`[name="${field}"]`);
    const known = knownFields.includes(field) || Boolean(note) || Boolean(input);

    if (!known) {
      leftovers.push(translateFieldError(field, raw));
      continue;
    }

    const message = translateFieldError(field, raw);
    if (note) {
      note.textContent = message;
      note.hidden = false;
    }
    if (input) input.setAttribute("aria-invalid", "true");
  }

  return leftovers;
}

// ------------------------------------------------------------------
// Toast
// ------------------------------------------------------------------
function toastRegion() {
  let region = document.querySelector("[data-toast-region]");
  if (!region) {
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("data-toast-region", "");
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  return region;
}

let lastToast = { message: "", tone: "", at: 0 };

export function toast(message, { tone = "info", duration = 4200 } = {}) {
  // Handler 401 global dan catch di view bisa sama-sama menampilkan pesan yang
  // identik dalam rentang waktu singkat; dedupe agar toast tidak menumpuk.
  const now = Date.now();
  if (lastToast.message === message && lastToast.tone === tone && now - lastToast.at < 900) {
    return;
  }
  lastToast = { message, tone, at: now };

  const region = toastRegion();
  const node = document.createElement("div");
  node.className = "toast";
  node.dataset.tone = tone;
  node.setAttribute("role", tone === "danger" ? "alert" : "status");
  const glyph = tone === "ok" ? "check" : tone === "danger" ? "alert" : "info";
  node.innerHTML = `<span class="mt-0.5 shrink-0">${icon(glyph, "w-4 h-4")}</span><span class="min-w-0">${escapeHtml(message)}</span>`;
  region.appendChild(node);

  const leave = () => {
    if (!node.isConnected) return;
    node.dataset.leaving = "true";
    node.addEventListener("animationend", () => node.remove(), { once: true });
    setTimeout(() => node.remove(), 400);
  };
  setTimeout(leave, duration);
  node.addEventListener("click", leave);
}

// ------------------------------------------------------------------
// Dialog konfirmasi (memakai <dialog> native)
// ------------------------------------------------------------------
export function confirmAction({
  title = "Konfirmasi",
  body = "",
  confirmLabel = "Lanjutkan",
  cancelLabel = "Batal",
  tone = "danger",
} = {}) {
  return new Promise((resolve) => {
    const sheet = document.createElement("dialog");
    sheet.className = "sheet";
    const toneClass = tone === "danger" ? "btn-danger" : "btn-primary";
    sheet.innerHTML = `
      <form method="dialog" class="p-5 sm:p-6">
        <h2 class="text-lg font-bold text-porcelain">${escapeHtml(title)}</h2>
        <p class="mt-2 text-sm leading-relaxed text-mist">${escapeHtml(body)}</p>
        <div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="submit" value="cancel" class="btn btn-secondary" data-cancel>${escapeHtml(cancelLabel)}</button>
          <button type="submit" value="confirm" class="btn ${toneClass}" data-confirm>${escapeHtml(confirmLabel)}</button>
        </div>
      </form>`;

    sheet.addEventListener("close", () => {
      const confirmed = sheet.returnValue === "confirm";
      sheet.remove();
      resolve(confirmed);
    });

    document.body.appendChild(sheet);
    sheet.querySelector("[data-confirm]")?.focus();
    sheet.showModal();
  });
}

// Mengisi ulang src gambar lewat URL storage API.
export function storagePath(path) {
  if (!path) return "";
  const base = CONFIG.STORAGE_BASE_URL;
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${base}/${String(path).replace(/^\/+/, "").replace(/^storage\//, "")}`;
}
