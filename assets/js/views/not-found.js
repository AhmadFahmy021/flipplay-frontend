// Halaman 404 di dalam shell aplikasi.
import { icon } from "../ui.js";

export async function renderNotFound({ outlet }) {
  outlet.innerHTML = `
    <div class="mx-auto max-w-[92rem] px-4 py-16 sm:px-6">
      <div class="panel-quiet measure px-6 py-10">
        <p class="rail-heading">Jalur tidak dikenal</p>
        <h1 class="mt-2 text-[2rem] leading-tight font-extrabold">Halaman tidak ditemukan</h1>
        <p class="mt-2 text-sm leading-relaxed text-mist">
          Alamat yang Anda buka tidak ada di peta FlipPlay. Periksa kembali tautannya, atau kembali
          ke halaman utama untuk menjelajahi konten.
        </p>
        <div class="mt-6 flex flex-wrap gap-2">
          <a class="btn btn-primary" href="#/">${icon("compass", "w-4 h-4")}<span>Jelajahi FlipPlay</span></a>
          <a class="btn btn-secondary" href="#/studio">${icon("studio", "w-4 h-4")}<span>Creator Studio</span></a>
        </div>
      </div>
    </div>`;
}
