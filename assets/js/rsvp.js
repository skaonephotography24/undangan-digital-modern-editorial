/**
 * RSVP / Buku Ucapan
 * Mode: Supabase (jika config.supabase.url & anonKey diisi) atau localStorage (demo).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "undangan_wishes_v1";

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(d) + " WIB";
    } catch (_) {
      return "";
    }
  }

  function attendanceLabel(value) {
    const map = {
      hadir: "Hadir",
      tidak_hadir: "Tidak Hadir",
      masih_ragu: "Masih Ragu",
    };
    return map[value] || value;
  }

  function isSupabaseEnabled(config) {
    return !!(
      config &&
      config.supabase &&
      config.supabase.url &&
      config.supabase.anonKey &&
      config.supabase.url.indexOf("SUPABASE") === -1
    );
  }

  // ---------- Storage adapters ----------
  function createLocalAdapter() {
    function read() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }
    function write(items) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
    return {
      mode: "local",
      async list() {
        return read().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      },
      async add(item) {
        const items = read();
        const record = {
          id: Date.now() + Math.random(),
          name: item.name,
          message: item.message,
          attendance: item.attendance,
          created_at: new Date().toISOString(),
        };
        items.push(record);
        write(items);
        return record;
      },
    };
  }

  function createSupabaseAdapter(config) {
    const base = config.supabase.url.replace(/\/$/, "");
    const key = config.supabase.anonKey;
    const endpoint = base + "/rest/v1/wishes";

    async function request(url, options) {
      const res = await fetch(url, {
        ...options,
        headers: {
          apikey: key,
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          Prefer: "return=representation",
          ...(options && options.headers ? options.headers : {}),
        },
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error("Supabase error " + res.status + (text ? ": " + text : ""));
      }
      const ct = res.headers.get("content-type") || "";
      if (ct.indexOf("application/json") !== -1) return res.json();
      return null;
    }

    return {
      mode: "supabase",
      async list() {
        const url = endpoint + "?select=id,name,message,attendance,created_at&order=created_at.desc&limit=200";
        const data = await request(url, { method: "GET" });
        return Array.isArray(data) ? data : [];
      },
      async add(item) {
        const data = await request(endpoint, {
          method: "POST",
          body: JSON.stringify({
            name: item.name,
            message: item.message,
            attendance: item.attendance,
          }),
        });
        return Array.isArray(data) ? data[0] : data;
      },
    };
  }

  // ---------- UI ----------
  function initRSVP(config) {
    const form = document.getElementById("wishForm");
    const listEl = document.getElementById("wishList");
    const countHadir = document.getElementById("countHadir");
    const countTidak = document.getElementById("countTidak");
    const countRagu = document.getElementById("countRagu");
    const wishCount = document.getElementById("wishCount");
    const errorEl = document.getElementById("wishError");
    const noteEl = document.getElementById("storageModeNote");
    const submitBtn = document.getElementById("wishSubmit");
    const nameInput = document.getElementById("wishName");

    if (!form || !listEl) return;

    const adapter = isSupabaseEnabled(config) ? createSupabaseAdapter(config) : createLocalAdapter();

    if (noteEl) {
      noteEl.textContent =
        adapter.mode === "local"
          ? "Mode demo: ucapan tersimpan di browser ini saja. Isi config Supabase untuk menyimpan online."
          : "Ucapan tersimpan online dan dapat dilihat semua tamu.";
    }

    // Prefill name from guest param
    try {
      const params = new URLSearchParams(window.location.search);
      const guest = (params.get("to") || "").trim();
      if (guest && nameInput && !nameInput.value) nameInput.value = guest;
    } catch (_) {}

    let items = [];

    function render() {
      const counts = { hadir: 0, tidak_hadir: 0, masih_ragu: 0 };
      items.forEach((it) => {
        if (counts[it.attendance] !== undefined) counts[it.attendance] += 1;
      });
      if (countHadir) countHadir.textContent = String(counts.hadir);
      if (countTidak) countTidak.textContent = String(counts.tidak_hadir);
      if (countRagu) countRagu.textContent = String(counts.masih_ragu);
      if (wishCount) wishCount.textContent = items.length + " ucapan";

      if (!items.length) {
        listEl.innerHTML = '<p class="wish-empty">Belum ada ucapan. Jadilah yang pertama mengirim doa.</p>';
        return;
      }

      listEl.innerHTML = items
        .map((it) => {
          const name = escapeHTML(it.name || "Tamu");
          const msg = escapeHTML(it.message || "");
          const badgeClass = escapeHTML(it.attendance || "");
          const badgeText = escapeHTML(attendanceLabel(it.attendance));
          const time = escapeHTML(formatDate(it.created_at));
          return (
            '<article class="wish-card">' +
              '<div class="wish-card-top">' +
                '<p class="wish-name">' + name + "</p>" +
                '<span class="wish-badge ' + badgeClass + '">' + badgeText + "</span>" +
              "</div>" +
              '<p class="wish-message">' + msg + "</p>" +
              (time ? '<p class="wish-time">' + time + "</p>" : "") +
            "</article>"
          );
        })
        .join("");
    }

    async function load() {
      try {
        items = await adapter.list();
      } catch (err) {
        console.error(err);
        items = [];
        if (errorEl) errorEl.textContent = "Gagal memuat ucapan. Coba muat ulang halaman.";
      }
      render();
    }

    function showError(msg) {
      if (errorEl) errorEl.textContent = msg || "";
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      showError("");

      const name = (form.elements["name"].value || "").trim();
      const message = (form.elements["message"].value || "").trim();
      const attendance = (form.elements["attendance"].value || "hadir").trim();

      if (name.length < 2) {
        showError("Nama minimal 2 karakter.");
        form.elements["name"].focus();
        return;
      }
      if (message.length < 3) {
        showError("Ucapan terlalu singkat.");
        form.elements["message"].focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.querySelector("span").textContent = "Mengirim...";

      try {
        const saved = await adapter.add({ name, message, attendance });
        // prepend
        if (saved) {
          items.unshift(saved);
        } else {
          items.unshift({
            id: Date.now(),
            name,
            message,
            attendance,
            created_at: new Date().toISOString(),
          });
        }
        render();
        form.reset();
        // keep name prefilled
        if (nameInput) nameInput.value = name;
        // restore attendance default
        const hadir = form.querySelector('input[name="attendance"][value="hadir"]');
        if (hadir) hadir.checked = true;
        showError("");
        if (typeof window.showToast === "function") window.showToast("Ucapan berhasil dikirim. Terima kasih!");
      } catch (err) {
        console.error(err);
        showError("Gagal mengirim ucapan. Periksa koneksi lalu coba lagi.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector("span").textContent = "Kirim ucapan";
      }
    });

    load();
  }

  window.initRSVP = initRSVP;
})();
