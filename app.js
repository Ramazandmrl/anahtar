/*
 * Anahtar — basit, uçtan uca şifreli şifre yöneticisi (PWA)
 *
 * Güvenlik modeli
 *  - Giriş şifresi hiçbir yerde saklanmaz. PBKDF2-SHA256 (600.000 tur) ile 256 bit anahtar türetilir.
 *  - Kayıtlar AES-256-GCM ile şifrelenir; her kayıtta yeni rastgele IV kullanılır.
 *  - Cihazda (localStorage) ve GitHub Gist'te yalnızca şifreli "zarf" bulunur.
 *  - GitHub token'ı da aynı anahtarla şifrelenip bu cihazda tutulur.
 *  - Senkron: kayıt bazında birleştirme (en son güncellenen kazanır, silmeler "mezar taşı" ile taşınır).
 */
'use strict';
(() => {
  const APP = 'anahtar';
  const OLD_APP = 'kasa'; // önceki sürümün dosyaları da açılabilsin
  const FORMAT_V = 1;
  const KDF_ITER = 600000;
  const MIN_ITER = 100000;
  const GIST_FILE = 'sifreler.json';
  const LS_VAULT = 'anahtar.vault';
  const LS_SYNC = 'anahtar.sync';
  const LS_PREFS = 'anahtar.prefs';
  const LS_TRY = 'anahtar.deneme';  // yanlış giriş denemeleri (bekleme süresi için)
  const LS_PINKB = 'anahtar.pin';   // bu cihazda şifre rakamlardan oluşuyorsa sayı klavyesi açılır
  const LS_DEVICE = 'anahtar.cihaz'; // bu cihazın kimliği (Şirketsel dosya anahtarı için)
  const CLIP_CLEAR_MS = 30000;
  const SYNC_DEBOUNCE_MS = 1500;

  // Önceki sürümde ("kasa.*") oluşturulmuş verileri yeni adlara taşı.
  for (const k of ['vault', 'sync', 'prefs']) {
    const oldVal = localStorage.getItem(OLD_APP + '.' + k);
    if (oldVal !== null && localStorage.getItem(APP + '.' + k) === null) {
      localStorage.setItem(APP + '.' + k, oldVal);
      localStorage.removeItem(OLD_APP + '.' + k);
    }
  }

  const $ = (id) => document.getElementById(id);
  const te = new TextEncoder();
  const td = new TextDecoder();

  // ---------------------------------------------------------------- kripto
  function toB64(buf) {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(s);
  }
  function fromB64(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function deriveKey(password, salt, iterations) {
    const base = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      base,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }
  async function encryptJSON(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)));
    return { iv: toB64(iv), ct: toB64(ct) };
  }
  async function decryptJSON(key, box) {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) }, key, fromB64(box.ct));
    return JSON.parse(td.decode(pt));
  }
  function isEnvelope(x) {
    return !!x && (x.app === APP || x.app === OLD_APP) && x.v === FORMAT_V && !!x.kdf &&
      typeof x.kdf.salt === 'string' && Number.isInteger(x.kdf.iter) && x.kdf.iter >= MIN_ITER &&
      typeof x.iv === 'string' && typeof x.ct === 'string';
  }
  /* Sağlam dosyada tuz 16 bayttır. Boş ya da kısa tuz dosyanın bozuk yazıldığını gösterir: hiçbir şifre açamaz. */
  const saltOk = (env) => { try { return fromB64(env.kdf.salt).length >= 16; } catch { return false; } };
  const WRONG_PW = 'Şifre yanlış.';
  /** Zarfı parolayla açar. Yanlış parolada hata fırlatır. */
  async function openEnvelope(env, password) {
    if (!saltOk(env)) throw new Error('Bu şifre dosyası bozulmuş.');
    const salt = fromB64(env.kdf.salt);
    const key = await deriveKey(password, salt, env.kdf.iter);
    let data;
    try {
      data = await decryptJSON(key, env);
    } catch {
      throw new Error(WRONG_PW);
    }
    return { key, salt, iter: env.kdf.iter, data };
  }

  // ---------------------------------------------------------------- durum
  const S = {
    key: null, salt: null, iter: KDF_ITER,
    vault: null,            // { entries: [...] } — yalnızca kilit açıkken bellekte
    token: null,            // çözülmüş GitHub token'ı — yalnızca kilit açıkken
    sync: loadJSON(LS_SYNC, { gistId: null, token: null, lastSync: 0 }),
    prefs: loadJSON(LS_PREFS, { autolock: 5, len: 10 }),
    lastActivity: Date.now(),
    syncing: false, syncAgain: false, syncHold: false, syncTimer: null,
    editingId: null, clipTimer: null, toastTimer: null,
  };

  function loadJSON(k, def) {
    try { return Object.assign({}, def, JSON.parse(localStorage.getItem(k)) || {}); } catch { return def; }
  }
  const saveSyncCfg = () => localStorage.setItem(LS_SYNC, JSON.stringify(S.sync));
  const savePrefs = () => localStorage.setItem(LS_PREFS, JSON.stringify(S.prefs));
  const unlocked = () => !!S.key;

  /* Kayıtlar iki bölümde gösterilir: Diğer Şifreler (iç adı 'diger') ve Kişiler (iç adı 'tc'); ikisi de Hızlı
     Bilgi'den açılır. Eski sürümlerin 'banka' kayıtları silinmez, türü korunur ve Diğer Şifreler içinde görünür.
     Kişi kaydında TC numarası "username", ad soyad "title" alanındadır; doğum tarihi, telefon, kan grubu ve listedeki
     sabit yer "url" alanında "kisi:{…}" olarak durur. Eski sürümler bu alanı olduğu gibi korur: güncellenmemiş bir
     cihaz kaydı düzenlese de bilgiler silinmez. */
  const KINDS = ['diger', 'banka', 'tc'];
  const kindOf = (e) => (e.kind === 'tc' || e.kind === 'banka' ? e.kind : 'diger');
  const grupOf = (e) => (e.kind === 'tc' ? 'tc' : 'diger'); // kaydın türü: kişi ya da şifre
  /* ekranda göründüğü bölüm: kişiler Kişiler'de, bütün şifreler Diğer Şifreler'de. Aile Şifreleri bölümü kaldırıldı;
     eskiden Aile'ye alınan şifreler de Diğer Şifreler'de görünür (işaretleri zararsızdır, düzenlenince silinir). */
  const bolumOf = (e) => (grupOf(e) === 'tc' ? 'tc' : 'diger');
  const GRUPLAR = ['diger', 'tc']; // aramada bölümlerin sırası
  const KAN_GRUPLARI = ['0 Rh+', '0 Rh−', 'A Rh+', 'A Rh−', 'B Rh+', 'B Rh−', 'AB Rh+', 'AB Rh−'];
  function kisiBilgi(e) {
    const url = String((e && e.url) || '');
    if (url.startsWith('kisi:')) {
      try {
        const b = JSON.parse(url.slice(5));
        if (b && typeof b === 'object') return { dt: String(b.dt || ''), tel: String(b.tel || ''), kan: String(b.kan || ''), sira: String(b.sira || ''), u: String(b.u || '') };
      } catch { /* bozuk kayıt: düz adres sayılır */ }
    }
    return { dt: '', tel: '', kan: '', sira: '', u: url };
  }
  function kisiUrl({ dt, tel, kan, sira, u }) {
    const b = Object.fromEntries(Object.entries({ dt, tel, kan, sira, u }).filter(([, v]) => v));
    return Object.keys(b).some((k) => k !== 'u') ? 'kisi:' + JSON.stringify(b) : u || '';
  }
  /* "Listede yeri" seçenekleri: en üste sabitlenecekler 1, 2, 3… */
  const KISI_SIRALARI = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  /* TC numarası 3-3-2-3 boşluklu gösterilir (kopyalanınca boşluksuz gider) */
  const tcYaz = (no) => { const d = String(no || '').replace(/\D/g, ''); return d ? [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(' ') : ''; };
  /* "gg.aa.yyyy" → tarih; geçersiz, gelecekte ya da 1900'den eski ise null */
  function dogumOku(s) {
    const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(String(s || '').trim());
    if (!m) return null;
    const g = +m[1], a = +m[2], y = +m[3], t = new Date(y, a - 1, g);
    return y >= 1900 && t.getFullYear() === y && t.getMonth() === a - 1 && t.getDate() === g && t <= new Date() ? t : null;
  }
  function yasHesapla(t) {
    const b = new Date();
    return b.getFullYear() - t.getFullYear() - (b.getMonth() < t.getMonth() || (b.getMonth() === t.getMonth() && b.getDate() < t.getDate()) ? 1 : 0);
  }
  /* yaşa göre renk grubu: listede isim, rozet ve çerçeve bu renge boyanır */
  const YAS_GRUPLARI = [
    { sinif: 'cocuk', ust: 12, ad: '0–12', simge: '🧒' }, { sinif: 'genc', ust: 17, ad: '13–17', simge: '🎒' },
    { sinif: 'yirmi', ust: 29, ad: '18–29', simge: '🌱' }, { sinif: 'otuz', ust: 44, ad: '30–44', simge: '💼' },
    { sinif: 'orta', ust: 59, ad: '45–59', simge: '⭐' }, { sinif: 'buyuk', ust: 200, ad: '60+', simge: '🌳' },
  ];
  const yasGrubu = (yas) => (yas == null ? null : YAS_GRUPLARI.find((g) => yas <= g.ust));
  /* "hb-" Hızlı Bilgi kartları, "dek-" cihaz dosya anahtarlarıdır; şifre listelerinde görünmez. */
  const isExtra = (e) => e.id.startsWith('hb-') || e.id.startsWith('dek-');
  /* Aile Şifreleri ayrı bir bölümdür. Aileye alınan kayıt "hb-ai-<kayıt kimliği>" işaretiyle belirtilir; kaydın
     kendisi değişmez, eski sürümler de işareti gizli tutar ve korur. */
  const AILE_ON = 'hb-ai-';
  const aileKumesi = () => new Set(unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith(AILE_ON)).map((e) => e.id.slice(AILE_ON.length)) : []);
  /* yalnızca bellekteki listeyi değiştirir; kaydetmek çağırana aittir */
  function aileIsaretle(id, durum) {
    const aid = AILE_ON + id;
    const old = S.vault.entries.find((x) => x.id === aid);
    if (!!(old && !old.deleted) === !!durum) return false;
    const now = Math.max(Date.now(), old ? old.updatedAt + 1 : 0);
    const yeni = durum ? normEntry({ id: aid, title: 'Aile işareti', notes: '{"ai":1}', createdAt: now, updatedAt: now }) : { id: aid, deleted: true, updatedAt: now };
    S.vault.entries = S.vault.entries.filter((x) => x.id !== aid).concat(yeni);
    return true;
  }

  function normEntry(e) {
    if (e.deleted) return { id: e.id, deleted: true, updatedAt: Number(e.updatedAt) || 0 };
    return {
      id: e.id,
      title: String(e.title || ''),
      username: String(e.username || ''),
      password: String(e.password || ''),
      url: String(e.url || ''),
      notes: String(e.notes || ''),
      createdAt: Number(e.createdAt) || 0,
      updatedAt: Number(e.updatedAt) || 0,
      ...(KINDS.includes(e.kind) ? { kind: e.kind } : {}),
    };
  }
  function normalizeVault(d) {
    const list = d && Array.isArray(d.entries) ? d.entries : [];
    return { entries: list.filter((e) => e && typeof e.id === 'string').map(normEntry) };
  }

  async function sealVault() {
    // Anahtar, tuz ve kayıtlar beklemeden ÖNCE birlikte alınır: şifreleme sürerken uygulama kilitlenir
    // ya da şifre değişirse bile birbirine uymayan (hiçbir şifrenin açamadığı) bir dosya yazılmaz.
    const { key, salt, iter, vault } = S;
    if (!key || !salt || !vault) throw new Error('Uygulama kilitli, kaydedilmedi.');
    const { iv, ct } = await encryptJSON(key, vault);
    return { app: APP, v: FORMAT_V, kdf: { name: 'PBKDF2-SHA256', iter, salt: toB64(salt) }, iv, ct };
  }
  async function saveLocal() {
    const env = await sealVault();
    localStorage.setItem(LS_VAULT, JSON.stringify(env));
    return env;
  }
  function adopt(opened) {
    S.key = opened.key;
    S.salt = opened.salt;
    S.iter = opened.iter;
    S.vault = normalizeVault(opened.data);
  }

  // ---------------------------------------------------------------- birleştirme
  const canonEntry = (e) => JSON.stringify(e);
  /* En son güncellenen kazanır; eşitlikte iki cihaz da aynı sonuca varır. Bölümleri tanımayan eski bir
     sürüm kaydı yazdıysa bölüm bilgisi silinmiş gelir: o zaman bölüm bilgisi diğer kopyadan korunur. */
  function pickEntry(x, y) {
    const ux = x.updatedAt || 0, uy = y.updatedAt || 0;
    const yBetter = uy > ux || (uy === ux && ((!!y.kind && !x.kind) || (!!y.kind === !!x.kind && canonEntry(y) > canonEntry(x))));
    const win = yBetter ? y : x, lose = yBetter ? x : y;
    return !win.deleted && !win.kind && lose.kind ? normEntry({ ...win, kind: lose.kind }) : win;
  }
  function mergeEntries(a, b) {
    const m = new Map();
    for (const e of a) m.set(e.id, e);
    for (const e of b) {
      const cur = m.get(e.id);
      m.set(e.id, cur ? pickEntry(cur, e) : e);
    }
    return [...m.values()];
  }
  function canon(entries) {
    return JSON.stringify([...entries].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)));
  }

  // ---------------------------------------------------------------- GitHub Gist
  async function gh(path, token, { method = 'GET', body } = {}) {
    let res;
    try {
      res = await fetch('https://api.github.com' + path, {
        method,
        cache: 'no-store',
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new Error('GitHub\'a ulaşılamadı. İnternet bağlantını kontrol et.');
    }
    if (!res.ok) {
      if (res.status === 401) throw new Error('GitHub token geçersiz ya da süresi dolmuş.');
      if (res.status === 404) throw new Error('Gist bulunamadı (ID yanlış ya da token bu gist\'e erişemiyor).');
      if (res.status === 403 || res.status === 429) throw new Error('GitHub isteği reddetti (token yetkisi ya da istek limiti).');
      throw new Error('GitHub hatası: ' + res.status);
    }
    return res.json();
  }
  async function remoteRead(gistId, token) {
    const g = await gh('/gists/' + gistId, token);
    const f = g.files && g.files[GIST_FILE];
    if (!f) return null;
    let text = f.content;
    if (f.truncated) {
      const r = await fetch(f.raw_url, { cache: 'no-store' });
      if (!r.ok) throw new Error('Gist dosyası indirilemedi: ' + r.status);
      text = await r.text();
    }
    let env;
    try { env = JSON.parse(text); } catch { throw new Error('Gist\'teki şifre dosyası bozuk.'); }
    if (!isEnvelope(env)) throw new Error('Gist\'teki dosya bu uygulamaya ait değil.');
    return env;
  }
  async function remoteCreate(env, token) {
    const g = await gh('/gists', token, {
      method: 'POST',
      body: {
        description: 'RaDe — şifrelenmiş şifreler (elle düzenleme)',
        public: false,
        files: { [GIST_FILE]: { content: JSON.stringify(env) } },
      },
    });
    return g.id;
  }
  async function remoteWrite(gistId, env, token) {
    await gh('/gists/' + gistId, token, {
      method: 'PATCH',
      body: { files: { [GIST_FILE]: { content: JSON.stringify(env) } } },
    });
  }
  function parseGistId(s) {
    const m = String(s || '').trim().match(/([0-9a-f]{5,})\/?(?:[?#].*)?$/i);
    return m ? m[1] : null;
  }
  const syncConfigured = () => !!(S.token && S.sync.gistId);

  // ---------------------------------------------------------------- senkron
  function setSyncStatus(kind, detail) {
    const chip = $('sync-status');
    chip.className = 'chip';
    if (kind === 'off') { chip.textContent = 'Senkron kapalı'; chip.title = 'Ayarlardan aç'; }
    if (kind === 'busy') { chip.textContent = 'Eşitleniyor…'; chip.classList.add('busy'); }
    if (kind === 'ok') {
      chip.textContent = '✓ Senkron';
      chip.classList.add('ok');
      chip.title = 'Son senkron: ' + new Date(S.sync.lastSync).toLocaleString('tr-TR');
    }
    if (kind === 'err') { chip.textContent = '⚠ Senkron hatası'; chip.classList.add('err'); chip.title = detail || ''; }
    if (kind === 'off') chip.classList.add('off');
    /* düğme yalnız bulut simgesidir: durum çevresinin renginden okunur (yeşil eşit, sarı kapalı ya da eşitleniyor,
       kırmızı hata); dokununca durum yazısı kısa bir süre üstünde belirir */
    chip.dataset.yazi = chip.textContent;
    chip.setAttribute('aria-label', chip.textContent);
    if (S.esitYazi) chip.classList.add('yazili');
    if (window.AnahtarTakvim) window.AnahtarTakvim.esitlemeCiz(); // takvimdeki eşitleme satırı da güncellenir
  }
  function refreshSyncChip() {
    if (!syncConfigured()) setSyncStatus('off');
    else if (S.sync.lastSync) setSyncStatus('ok');
    else setSyncStatus('busy');
  }

  /** Uzak kasayla birleştirir ve gerekirse yükler. Hata mesajı ya da null döner.
      Giriş şifresi değiştirilirken diğer senkronlar bekletilir; yalnızca değiştiren (owner) çağırabilir.
      arka: dakikada bir yapılan sessiz denetim; üstteki rozet yanıp sönmez. */
  async function syncNow({ silent = false, owner = false, arka = false } = {}) {
    if (!unlocked() || !syncConfigured() || (S.syncHold && !owner)) return null;
    if (S.syncing) { S.syncAgain = true; return null; }
    S.syncing = true;
    if (!arka) setSyncStatus('busy');
    const gistId = S.sync.gistId;
    const token = S.token;
    try {
      const remoteEnv = await remoteRead(gistId, token);
      if (!unlocked()) return null;
      let needPush = !remoteEnv;
      let newSyncToken = null; // şifre değiştiyse: ancak yeni dosya cihaza yazıldıktan sonra saklanır
      if (remoteEnv) {
        let data;
        if (!saltOk(remoteEnv)) {
          // GitHub'daki kopya bozuk yazılmış: okunabiliyorsa kayıtları alınır, üzerine sağlam kopya yazılır
          try { data = await decryptJSON(S.key, remoteEnv); } catch { data = null; }
          needPush = true;
        } else if (remoteEnv.kdf.salt === toB64(S.salt) && remoteEnv.kdf.iter === S.iter) {
          try { data = await decryptJSON(S.key, remoteEnv); } catch { throw new Error('GitHub\'daki kopya çözülemedi (dosya bozulmuş olabilir).'); }
        } else {
          // Giriş şifresi başka bir cihazda değişmiş: yeni şifreyi sor ve onu benimse.
          const opened = await askPassword(
            'Giriş şifresi değişmiş',
            'Şifrelerin başka bir cihazda yeni bir giriş şifresiyle kaydedilmiş. Yeni giriş şifresini gir; bu cihaz da ona geçecek.',
            (pw) => openEnvelope(remoteEnv, pw)
          );
          if (!opened) throw new Error('Senkron yapılmadı: yeni giriş şifresi girilmedi.');
          if (!unlocked()) return null;
          S.key = opened.key; S.salt = opened.salt; S.iter = opened.iter;
          newSyncToken = await encryptJSON(opened.key, { token });
          data = opened.data;
        }
        if (!unlocked()) return null;
        const remoteEntries = normalizeVault(data).entries;
        const merged = mergeEntries(S.vault.entries, remoteEntries);
        needPush = needPush || canon(merged) !== canon(remoteEntries);
        const degisti = canon(merged) !== canon(S.vault.entries);
        S.vault.entries = merged;
        if (degisti) render(); // uzaktan yeni bir şey gelmediyse ekran yerinden oynamaz
      }
      const env = await saveLocal();
      if (newSyncToken) { S.sync.token = newSyncToken; saveSyncCfg(); } // dosya ve token birlikte yeni şifreye geçer
      if (needPush) await remoteWrite(gistId, env, token);
      S.sync.lastSync = Date.now();
      saveSyncCfg();
      S.esitHata = '';
      setSyncStatus('ok');
      return null;
    } catch (err) {
      if (unlocked()) {
        S.esitHata = err.message;
        setSyncStatus('err', err.message);
        if (!silent) toast(err.message);
      }
      return err.message;
    } finally {
      S.syncing = false;
      if (S.syncAgain && unlocked() && !S.syncHold) { S.syncAgain = false; syncNow({ silent: true }); }
    }
  }
  function scheduleSync() {
    clearTimeout(S.syncTimer);
    if (syncConfigured()) S.syncTimer = setTimeout(() => syncNow({ silent: true }), SYNC_DEBOUNCE_MS);
  }
  /* Öteki cihazda yazılan kısa sürede gelsin: uygulama açıkken dakikada bir (ve pencereye dönünce) yalnızca
     gist'in son sürüm numarasına bakılır; değişmişse eşitlenir. Otomatik kilit sayacını etkilemez. */
  async function uzakDegisimi() {
    if (!unlocked() || !syncConfigured() || S.syncing || S.syncHold || document.visibilityState !== 'visible' || navigator.onLine === false) return;
    if (Date.now() - (S.sonBakis || 0) < 15000) return;
    S.sonBakis = Date.now();
    try {
      const gecmis = await gh(`/gists/${S.sync.gistId}/commits?per_page=1`, S.token);
      const surum = Array.isArray(gecmis) && gecmis[0] ? gecmis[0].version : '';
      if (!surum || surum === S.surum || !unlocked()) return;
      if (!(await syncNow({ silent: true, arka: true }))) S.surum = surum;
    } catch { /* bir sonraki turda yine denenir */ }
  }

  // ---------------------------------------------------------------- ekranlar
  function show(name) {
    for (const s of ['setup', 'lock', 'main']) $('screen-' + s).hidden = s !== name;
    // Kurulum ve giriş kartları "açılış defteri" sayfasının ortasında durur
    const auth = name !== 'main';
    $('screen-auth').hidden = !auth;
    document.body.classList.toggle('journal-open', auth);
    if (window.AnahtarJournal) { if (auth) window.AnahtarJournal.start(); else window.AnahtarJournal.stop(); }
    if (name === 'lock') { applyUnlockKeyboard(); applyUnlockHelp(); if (waitSeconds()) startWaitCountdown(); }
    if (window.AnahtarTakvim) window.AnahtarTakvim.ekran(); // giriş ekranındaki "Hatırlatman var" uyarısı
  }
  function closeDialogs() {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  }

  // ---------------------------------------------------------------- bölümler: Hızlı Bilgi / Şirketsel / Notlar / Hikâyeler
  const YM_URL = 'ym/index.html';
  const MODES = ['hizli', 'sifreler', 'sirketler', 'notlar', 'hikayeler']; // girişte ilki açılır
  const isPhone = () => window.innerWidth < 760;
  function setMode(mode) {
    let yeni = MODES.includes(mode) ? mode : MODES[0];
    // 'sifreler' ayrı bir kutu değil, Hızlı Bilgi'nin alt görünümüdür: seçili bölüm ya da arama yoksa Hızlı Bilgi
    if (yeni === 'sifreler' && !S.sec && !$('search').value.trim()) yeni = MODES[0];
    const evden = S.ev !== false;
    S.ev = false; // bir bölüm açık: sahne üstte ince şeride küçülür
    document.body.classList.remove('ev');
    if (evden) window.scrollTo(0, 0);
    S.mode = yeni;
    const ym = S.mode === 'sirketler', list = S.mode === 'sifreler', stories = S.mode === 'hikayeler';
    if (!list) { S.sec = null; $('search').value = ''; }
    if (!list && S.mode !== 'hizli' && window.AnahtarHizli) { window.AnahtarHizli.benKapat(); window.AnahtarHizli.kutulariKapat(); } // başka bölüme geçilince Hızlı Bilgi yine üç kutuyla açılır
    if (window.AnahtarSamuray) window.AnahtarSamuray.evDuraklat(true); // bölüm açık: ana ekrandaki hikâye bekler
    document.querySelectorAll('.mode').forEach((b) => {
      const on = b.dataset.mode === (list ? 'hizli' : S.mode);
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $('panel-sifreler').hidden = !list;
    $('panel-hizli').hidden = S.mode !== 'hizli';
    $('panel-sirketler').hidden = !ym;
    $('panel-notlar').hidden = S.mode !== 'notlar';
    $('panel-hikayeler').hidden = !stories;
    $('searchbar').hidden = !list && S.mode !== 'hizli';
    if (!list && history.state && history.state.bolum) history.back(); // bölümden çıkılır
    document.body.classList.toggle('ym-open', ym);
    if (!ym) document.body.classList.remove('ym-sunum');
    document.body.classList.toggle('stories-open', stories); // takvim ekrana sığsın diye üst şerit kısalır
    document.body.dataset.mod = S.mode; // bölümün zemin rengi
    render();
    ustOlc();
    if (stories && window.AnahtarHikaye) window.AnahtarHikaye.render($('story-grid'));
    if (ym) {
      // Şirketsel Merkez sayfasıyla açılır; telefonda bölüme yeniden dokunmak da Merkez'e döndürür.
      const f = $('ym-frame');
      if (f.dataset.loaded !== '1') {
        f.src = YM_URL + (notPen() ? '#notlarim' : '#home');
        f.dataset.loaded = '1';
      } else if (isPhone()) {
        try { f.contentWindow.location.hash = '#home'; } catch { /* yok say */ }
      }
      sizeFrame();
    }
    S.prefs.mode = S.mode;
    savePrefs();
  }
  /* Ana ekran: hiçbir bölüm açık değildir, sahne (hikâye) ekranı doldurur; altında bugünün hikâyesi, ikon sırası ve
     bölüm düğmeleri durur. Açık bölümün düğmesine yeniden basınca buraya dönülür. */
  function evAc() {
    S.ev = true;
    S.sec = null;
    $('search').value = '';
    if (window.AnahtarHizli) { window.AnahtarHizli.benKapat(); window.AnahtarHizli.kutulariKapat(); }
    document.querySelectorAll('.mode').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    for (const id of ['panel-sifreler', 'panel-hizli', 'panel-sirketler', 'panel-notlar', 'panel-hikayeler', 'searchbar']) $(id).hidden = true;
    if (history.state && history.state.bolum) history.back();
    document.body.classList.remove('ym-open', 'ym-sunum', 'stories-open');
    delete document.body.dataset.mod;
    document.body.classList.add('ev');
    /* v62: ana ekranda hikâye ön izlemesi yoktur; hikâyelere üst sıradaki ▶ götürür. EV_HIKAYE açılırsa giriş ekranındaki hikâye
       burada da durur (sesli.js › afis); kurulamazsa samuray hikâyesi oynar: düğmeleri ses, sonraki perde, tam ekran */
    const afis = EV_HIKAYE && !!window.AnahtarSesli && window.AnahtarSesli.afis({ yuva: $('evSamuray'), alan: afisYeri });
    document.body.classList.toggle('sesli-ev', afis);
    document.body.classList.toggle('ev-sade', !EV_HIKAYE);
    if (EV_HIKAYE && !afis && window.AnahtarSamuray) {
      window.AnahtarSamuray.evBasla({ yuva: $('evSamuray'), ses: $('ev-ses'), ileri: $('ev-ileri'), tam: $('banner-izle') });
      window.AnahtarSamuray.evDuraklat(false);
    }
    window.scrollTo(0, 0);
    ustOlc();
  }
  /* ana ekrandaki hikâyenin sığacağı yer: sahnenin üstünden altına (ikon sırası sahnenin üstündedir) */
  const EV_HIKAYE = false;
  function afisYeri() {
    const b = $('banner').getBoundingClientRect();
    return { left: b.left, width: b.width, top: b.top + 10, bottom: b.bottom - 12 };
  }
  /* Hikâye bitince “Diğer hikâyeler”: Hikâyeler bölümünün Sesli sekmesi. Kilitliyken şifre istenmez: hikâye listesi açılır (sesli.js › secici). */
  function hikayelereGit() {
    if (!unlocked()) { window.AnahtarSesli.secici(); return; }
    setMode('hikayeler');
    if (window.AnahtarHikaye) window.AnahtarHikaye.sekmeAc('sesli');
    window.scrollTo(0, 0);
  }
  /* Bölüm düğmeleri: açık bölümün düğmesi kapatır (ana ekrana döner). Kişiler ya da şifre listesi açıkken
     Hızlı Bilgi düğmesi önce Hızlı Bilgi'ye döndürür. */
  function bolumDugmesi(mode) {
    if (!S.ev && S.mode === 'sifreler' && mode === 'hizli') { S.sec = null; $('search').value = ''; setMode('hizli'); }
    else if (!S.ev && S.mode === mode) evAc();
    else setMode(mode);
  }
  /* Alttaki düğme çubuğunun ve ana ekranda sahnenin altında kalanların yüksekliği ölçülüp sade.css'e verilir:
     --alt-yuk (düğme çubuğu), --ev-alt (ikon sırası + düğme çubuğu). */
  function ustOlc() {
    const m = document.querySelector('#screen-main .modes'), t = document.querySelector('#screen-main .topbar');
    if (!m || !m.offsetHeight) return;
    const kok = document.documentElement.style;
    kok.setProperty('--alt-yuk', m.offsetHeight + 'px');
    kok.setProperty('--ev-alt', (m.offsetHeight + t.offsetHeight) + 'px');
  }
  function sizeFrame() {
    ustOlc();
    if (S.ev || S.mode !== 'sirketler') return;
    const t = document.querySelector('#screen-main .topbar'), m = document.querySelector('#screen-main .modes');
    /* sahne şeridi küçülürken ölçülmesin diye üst sınır, şeridin son yüksekliğinden hesaplanır */
    const top = (parseFloat(getComputedStyle(t).top) || 0) + t.offsetHeight;
    $('panel-sirketler').style.height = Math.max(280, Math.round(window.innerHeight - top - m.offsetHeight)) + 'px';
  }
  function unloadFrame() {
    const f = $('ym-frame');
    f.src = 'about:blank';
    f.dataset.loaded = '';
  }

  function lock() {
    closeDialogs();
    clearTimeout(S.syncTimer);
    if (window.AnahtarHikaye) window.AnahtarHikaye.close(); // açık hikâye ve müziği kapanır
    if (window.AnahtarOzdeyis) window.AnahtarOzdeyis.temizle();
    if (window.AnahtarOyun) window.AnahtarOyun.kapat();
    if (window.AnahtarSamuray) window.AnahtarSamuray.temizle();
    if (window.AnahtarSoy) window.AnahtarSoy.temizle(); // soyağacı: adlar, fotoğraflar ve çizim silinir
    if (window.AnahtarButce) window.AnahtarButce.temizle(); // kişisel bütçe: tutarlar ve form silinir
    if (window.AnahtarSeslendir) window.AnahtarSeslendir.dur();
    unloadFrame();
    document.body.classList.remove('ym-sunum'); // Şirketsel sunumu açıkken kilitlenirse
    S.key = null; S.salt = null; S.vault = null; S.token = null; S.editingId = null; S.sec = null;
    if (history.state && history.state.bolum) history.replaceState(null, '');
    $('list').replaceChildren();
    for (const id of ['search', 'e-title', 'e-user', 'e-pass', 'e-url', 'e-notes', 'tc-no', 'tc-name', 'tc-dt', 'tc-tel', 'tc-kan', 'tc-sira', 'tc-notes', 's-token', 'unlock-pw']) $(id).value = '';
    $('tc-yas').textContent = '';
    $('tc-hint').textContent = '';
    $('tc-err').textContent = '';
    $('unlock-err').textContent = '';
    $('unlock-pw').type = 'password';
    $('toast').classList.remove('show');
    delete document.body.dataset.mod;
    if (window.AnahtarHizli) window.AnahtarHizli.temizle();
    if (window.AnahtarDosya) window.AnahtarDosya.temizle();
    if (window.AnahtarNot) window.AnahtarNot.temizle();
    if (window.AnahtarTakvim) window.AnahtarTakvim.kilitlendi();
    if (window.AnahtarSor) window.AnahtarSor.temizle();
    if (window.AnahtarFoto) window.AnahtarFoto.temizle();
    if (window.AnahtarSerit) window.AnahtarSerit.temizle();
    if (window.AnahtarSpotify) window.AnahtarSpotify.temizle(); // çalan müzik de durur
    if (window.AnahtarPersonel) window.AnahtarPersonel.temizle();
    if (window.AnahtarTakip) window.AnahtarTakip.temizle();
    if (window.AnahtarYasal) window.AnahtarYasal.temizle();
    show('lock');
    surumYenile(); // kasa açıkken yeni sürüm indiyse şimdi geçilir
    $('unlock-pw').focus();
  }

  const notPen = () => !!(window.AnahtarNotPen && window.AnahtarNotPen.aktif);
  async function enterMain() {
    if (S.sync.token && S.sync.gistId) {
      try { S.token = (await decryptJSON(S.key, S.sync.token)).token; } catch { S.token = null; }
    }
    S.lastActivity = Date.now();
    S.sec = null;
    show('main');
    setMode(MODES[0]); // Hızlı Bilgi hazırlanır
    if (notPen()) setMode('sirketler'); // ayrı not penceresi: doğrudan Notlarım
    else evAc(); // girişte ana ekran: sahne büyük, bölümler kapalı
    if (window.AnahtarTakvim) window.AnahtarTakvim.girildi(); // bekleyen hatırlatma varsa uyarır
    if (window.AnahtarSerit) window.AnahtarSerit.girildi();
    refreshSyncChip();
    syncNow({ silent: true });
  }

  async function withBusy(btn, fn) {
    btn.disabled = true;
    try { return await fn(); } finally { btn.disabled = false; }
  }

  // ---------------------------------------------------------------- liste
  function hue(str) {
    let h = 0;
    for (const c of str) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return h % 360;
  }
  function hostOf(url) {
    try { return new URL(/^[a-z]+:\/\//i.test(url) ? url : 'https://' + url).host; } catch { return url; }
  }
  // ---------------------------------------------------------------- bölümler: Diğer Şifreler ve Kişiler (aile artık kullanılmaz)
  const SECTIONS = {
    diger: { name: 'Diğer Şifreler', ikon: 'key', search: 'Şifrelerde ara…', empty: 'Henüz kayıt yok.', add: 'Yeni şifre kaydı' },
    aile: { name: 'Aile Şifreleri', ikon: 'aile', search: 'Aile şifrelerinde ara…', empty: 'Aile bölümünde henüz kayıt yok.', add: 'Yeni aile kaydı' },
    tc: { name: 'Kişiler', ikon: 'user', search: 'Kişilerde ara: isim, TC, telefon, kan grubu…', empty: 'Henüz kişi yok.', add: 'Yeni kişi' },
  };
  const HOME_SEARCH = 'Şifre ya da kişi ara…';
  const byTitle = (a, b) => a.title.localeCompare(b.title, 'tr', { sensitivity: 'base' });
  /* Kişiler: önce "Listede yeri" verilenler (1, 2, 3…), sonra yaşa göre büyükten küçüğe; doğum tarihi olmayanlar
     en sonda, ada göre */
  function kisiAnahtari(e) {
    const b = kisiBilgi(e), t = dogumOku(b.dt);
    return [Number(b.sira) || 99, t ? t.getTime() : 8.64e15];
  }
  function kisiSirasi(a, b) {
    const x = kisiAnahtari(a), y = kisiAnahtari(b);
    return x[0] - y[0] || x[1] - y[1] || byTitle(a, b);
  }
  const sirala = (liste, kind) => liste.sort(kind === 'tc' ? kisiSirasi : byTitle);
  /* Aramada büyük/küçük ve Türkçe harf farkı gözetilmez: "GMAIL" = "gmail" (Türkçe kuralda büyük I küçülünce "ı"
     olur; yalnız küçültmek yetmez), "sifre" = "şifre". Boşluk, nokta ve tire de sayılmaz: "g mail" = "gmail". */
  const sade = (s) => String(s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  const bitisik = (s) => s.replace(/[\s._-]+/g, '');
  /** q: sade() ile hazırlanmış arama. Her kelime bir alanda geçmelidir. */
  function matches(e, q) {
    const kisi = kindOf(e) === 'tc';
    const b = kisi ? kisiBilgi(e) : null;
    const alanlar = (kisi ? [e.title, e.username, e.notes, b.dt, b.tel, b.kan, b.u] : [e.title, e.username, e.url, e.notes]).map(sade);
    const bitisikler = alanlar.map(bitisik);
    const gecer = (k) => alanlar.some((f) => f.includes(k)) || (!!bitisik(k) && bitisikler.some((f) => f.includes(bitisik(k))));
    if (gecer(q) || q.split(/\s+/).filter(Boolean).every(gecer)) return true;
    const digits = q.replace(/\s/g, '');
    return kisi && /^\d+$/.test(digits) && (e.username.includes(digits) || b.tel.replace(/\D/g, '').includes(digits));
  }
  function groupHead(kind, n) {
    const li = document.createElement('li');
    li.className = 'group-head sec-' + kind;
    li.textContent = `${SECTIONS[kind].name} · ${n}`;
    return li;
  }
  /** Liste ancak bölüm seçiliyken ya da arama yazılıyken görünür; bölüm yokken bütün bölümlerde aranır.
      Bir bölümün içinde yalnızca o bölümün kayıtları görünür; öbürlerine Geri ile Hızlı Bilgi'den geçilir. */
  function render() {
    if (!unlocked()) return;
    if (window.AnahtarSoy && window.AnahtarSoy.rozet) window.AnahtarSoy.rozet(); // damganın altındaki kişi sayısı
    const sec = S.sec || null;
    const q = sade($('search').value.trim());
    const home = !sec && !q;
    const live = S.vault.entries.filter((e) => !e.deleted && !isExtra(e));
    const aile = aileKumesi();
    const pool = sec ? live.filter((e) => bolumOf(e, aile) === sec) : live;
    const items = home ? [] : pool.filter((e) => !q || matches(e, q));
    aramaGorunumu();

    $('sec-bar').hidden = !sec;
    $('panel-sifreler').dataset.sec = sec || '';
    if (sec) {
      $('sec-ad').textContent = SECTIONS[sec].name;
      $('sec-ad-ikon').setAttribute('href', '#i-' + SECTIONS[sec].ikon);
    }
    $('btn-add').hidden = S.mode !== 'sifreler' || !sec;
    $('btn-add').setAttribute('aria-label', sec ? SECTIONS[sec].add : 'Yeni kayıt');
    $('search').placeholder = sec ? SECTIONS[sec].search : HOME_SEARCH;
    $('aile-bar').hidden = !(sec === 'aile' && live.some((e) => grupOf(e) === 'diger'));

    const gruplu = (liste) => {
      const dugumler = [];
      for (const g of GRUPLAR) {
        const found = sirala(liste.filter((e) => bolumOf(e, aile) === g), g);
        if (found.length) dugumler.push(groupHead(g, found.length), ...found.map(itemEl));
      }
      return dugumler;
    };
    const nodes = !sec ? gruplu(items) : sirala(items, sec).map(itemEl);
    $('list').replaceChildren(...nodes);
    $('count').textContent = home || !pool.length ? '' : !sec ? `${items.length} sonuç` : q ? `${items.length} / ${pool.length} kayıt` : `${items.length} kayıt`;
    $('empty').hidden = home || items.length > 0;
    $('empty-title').textContent = q ? (sec ? 'Bu bölümde sonuç yok.' : 'Sonuç bulunamadı.') : sec ? SECTIONS[sec].empty : 'Sonuç bulunamadı.';
    $('empty-hint').hidden = !sec || sec === 'aile' || pool.length > 0 || !!q;
    $('empty-aile').hidden = !(sec === 'aile' && !pool.length && !q);
    if (S.mode === 'hizli' && window.AnahtarHizli) window.AnahtarHizli.ciz();
    if (S.mode === 'notlar' && window.AnahtarNot) window.AnahtarNot.ciz();
    if (S.mode === 'hikayeler' && window.AnahtarOzdeyis) window.AnahtarOzdeyis.yenile();
    if (S.mode === 'hikayeler' && window.AnahtarHikaye) window.AnahtarHikaye.sayilar();
    if (S.mode === 'hikayeler' && window.AnahtarSamuray) window.AnahtarSamuray.yenile();
    if (window.AnahtarTakvim) window.AnahtarTakvim.ciz();
    if (window.AnahtarPersonel) window.AnahtarPersonel.ciz();
    if (window.AnahtarTakip) window.AnahtarTakip.ciz(); // Şirketsel › Notlarım (eşitlemeden gelenler de)
    if (window.AnahtarYasal) window.AnahtarYasal.ciz(); // açık yasal rakam penceresi yenilenir
    if (S.mode === 'sirketler') refreshYmCompanies(); // Şirketsel'deki şirket kartları da güncellenir
  }
  /* Telefonda arama yazarken üstteki sahne gizlenir ki sonuçlar klavyenin üstünde görünsün */
  function aramaGorunumu() {
    const i = $('search');
    document.body.classList.toggle('ara-acik', (S.mode === 'sifreler' || S.mode === 'hizli') && (document.activeElement === i || !!i.value.trim()));
  }
  /* Hızlı Bilgi'de yazmaya başlayınca sonuç listesi açılır, arama silinince Hızlı Bilgi geri gelir */
  function aramaYazildi() {
    const dolu = !!$('search').value.trim();
    if (S.mode === 'hizli' && dolu) setMode('sifreler');
    else if (S.mode === 'sifreler' && !dolu && !S.sec) setMode('hizli');
    else render();
  }
  function refreshYmCompanies() {
    try {
      const w = $('ym-frame').contentWindow;
      if (w && typeof w.ymSirketlerCiz === 'function') w.ymSirketlerCiz();
      if (w && typeof w.ymYasalCiz === 'function') w.ymYasalCiz();
    } catch { /* yok say */ }
  }

  // ---------------------------------------------------------------- Hızlı Bilgi ve Şirketsel dosyaları için
  /* Hızlı Bilgi kartları ya da dosya anahtarı yazar; toplu eklemede tek seferde kaydedilir, sıra korunur */
  async function upsertMany(list) {
    if (!unlocked()) return 0;
    const start = Date.now();
    let n = 0;
    for (const fields of list) {
      if (!isExtra(fields)) continue;
      const old = S.vault.entries.find((x) => x.id === fields.id);
      const now = Math.max(start + n, old ? old.updatedAt + 1 : 0);
      const entry = normEntry({ ...fields, createdAt: old && !old.deleted ? old.createdAt : now, updatedAt: now });
      S.vault.entries = S.vault.entries.filter((x) => x.id !== entry.id).concat(entry);
      n++;
    }
    if (n) await commit();
    return n;
  }
  const upsertExtra = async (fields) => { await upsertMany([fields]); };
  async function removeExtra(id) {
    const old = unlocked() && S.vault.entries.find((x) => x.id === id && isExtra(x));
    if (!old) return;
    S.vault.entries = S.vault.entries.filter((x) => x.id !== id).concat({ id, deleted: true, updatedAt: Math.max(Date.now(), old.updatedAt + 1) });
    await commit();
  }
  /* Her cihazın dosya anahtarı rastgeledir ve şifrelerle birlikte şifreli saklanır: giriş şifresi değişse de
     yüklenen Excel dosyaları açılmaya devam eder. */
  async function deviceKey(create) {
    if (!unlocked()) throw new Error('Uygulama kilitli.');
    let dev = localStorage.getItem(LS_DEVICE);
    if (!dev) {
      if (!create) return null;
      dev = crypto.randomUUID();
      localStorage.setItem(LS_DEVICE, dev);
    }
    const id = 'dek-' + dev;
    let entry = S.vault.entries.find((x) => x.id === id && !x.deleted);
    if (!entry) {
      if (!create) return null;
      await upsertExtra({ id, title: 'Dosya anahtarı (silmeyin)', notes: toB64(crypto.getRandomValues(new Uint8Array(32))) });
      entry = S.vault.entries.find((x) => x.id === id);
    }
    return crypto.subtle.importKey('raw', fromB64(entry.notes), 'AES-GCM', false, ['encrypt', 'decrypt']);
  }
  /* Paylaşmak için kopyalanan bilgi panodan silinmez (az önceki şifre kopyasının silme sayacı da iptal edilir) */
  async function copyForShare(text, label) {
    clearTimeout(S.clipTimer);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast('Panoya kopyalanamadı.');
      return false;
    }
    toast(label + ' kopyalandı');
    return true;
  }
  /* E-postaya yapışan renkli kartvizit: biçimli (HTML) ve düz yazı birlikte panoya, dokunuşla aynı anda yazılır */
  async function copyRichForShare(html, text) {
    clearTimeout(S.clipTimer);
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
    } catch {
      return false;
    }
    return true;
  }
  /* Kartvizit görseli: dokunuşla aynı anda panoya yazılır; sonra WhatsApp'a ya da e-postaya yapıştırılır */
  async function copyImageForShare(canvas) {
    clearTimeout(S.clipTimer);
    try {
      await window.AnahtarPost.panoya(canvas);
    } catch {
      toast('Bu cihazda görsel kopyalanamadı. “Paylaş” ya da “İndir” kullan.');
      return false;
    }
    toast('Görsel kopyalandı: sohbete ya da e-postaya yapıştır');
    return true;
  }
  /* Modüllere yalnızca gereken kadarı verilir: şifreler değil, yalnızca Hızlı Bilgi kartları okunur */
  function connectModules() {
    /* Şirketsel sayfasının uygulamadan istediği işler: tam ekran sunum, PDF ve dosya hazırlama, paylaşma */
    window.AnahtarSirketsel = Object.freeze({
      tamEkran(ac) { document.body.classList.toggle('ym-sunum', !!ac && unlocked()); sizeFrame(); },
      pdf(tuvaller, ad, baslik) {
        if (!unlocked() || !window.AnahtarPdf) throw new Error('PDF hazırlanamadı.');
        return window.AnahtarPdf.dosya(tuvaller, ad, baslik);
      },
      dosya(ad, tur, baytlar) {
        if (!unlocked()) throw new Error('Uygulama kilitli.');
        return new File([new Uint8Array(baytlar)], ad, { type: tur });
      },
      paylasilir(f) {
        try { return !!f && window.matchMedia('(pointer: coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [f] }); } catch { return false; }
      },
      paylas(f, baslik) {
        if (!unlocked() || !f) return;
        navigator.share({ files: [f], title: baslik || f.name }).catch((e) => { if (!e || e.name !== 'AbortError') toast('Paylaşılamadı. “İndir” ile kaydedebilirsin.'); });
      },
      indir(f) {
        if (!unlocked() || !f || !window.AnahtarPost) return;
        window.AnahtarPost.indir(f);
        toast('Dosya indirildi: ' + f.name);
      },
      kopyalaResim: (tuval) => (unlocked() ? copyImageForShare(tuval) : Promise.resolve(false)),
    });
    if (window.AnahtarHizli) {
      window.AnahtarHizli.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-') && !e.id.startsWith('hb-nt-') && !e.id.startsWith('hb-tk-') && !e.id.startsWith('hb-pr-') && !e.id.startsWith('hb-kh-') && !e.id.startsWith('hb-sy-') && !e.id.startsWith('hb-bt-') && !e.id.startsWith('hb-tn-')) : []),
        yaz: upsertExtra,
        topluYaz: upsertMany,
        sil: removeExtra,
        bildir: toast,
        paketKopyala: copyForShare,
        zenginKopyala: copyRichForShare,
        resimKopyala: copyImageForShare,
        bolumAc: openSection, // kartvizitin altındaki Kişiler ve Diğer Şifreler
      }));
    }
    if (window.AnahtarDosya) {
      window.AnahtarDosya.baslat(Object.freeze({ acik: unlocked, cihazAnahtari: deviceKey, bildir: toast, paketKopyala: copyForShare }));
    }
    /* Not Defteri: notlar "hb-nt-…" kayıtlarıdır (eski sürümler de gizli tutar); ses dosyaları cihaz anahtarıyla şifrelenir */
    if (window.AnahtarNot) {
      window.AnahtarNot.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-nt-')) : []),
        yaz: upsertExtra,
        topluYaz: upsertMany,
        sil: removeExtra,
        bildir: toast,
        paketKopyala: copyForShare,
        cihazAnahtari: deviceKey,
        cihazKimligi: () => localStorage.getItem(LS_DEVICE),
        dokun: touch,
      }));
    }
    /* Takvim: hatırlatmalar "hb-tk-…" kayıtlarıdır (eski sürümler gizli tutar) */
    if (window.AnahtarTakvim) {
      window.AnahtarTakvim.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-tk-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
        notaGit: (id) => { setMode('notlar'); if (window.AnahtarNot) window.AnahtarNot.ac(id); },
        kopyala: copyForShare,
        esitleme: () => ({ acik: syncConfigured(), son: S.sync.lastSync, hata: S.esitHata || '' }),
        esitle: async () => { const hata = await syncNow(); if (!hata) toast('Eşitlendi'); },
        ayarlar: openSettings,
      }));
    }
    /* Öğle yemeği günlüğü: "hb-tk-ogle-…" kayıtları; büyük fotoğraf cihaz anahtarıyla şifrelenir */
    if (window.AnahtarOgle) {
      window.AnahtarOgle.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-tk-ogle-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
        cihazAnahtari: deviceKey,
        cihazKimligi: () => localStorage.getItem(LS_DEVICE),
      }));
    }
    /* Claude'a sor: yalnızca kilit açıkken; hiçbir kayda erişmez, yalnızca seçilen yazıyı alır */
    if (window.AnahtarSor) window.AnahtarSor.baslat(Object.freeze({ acik: unlocked, bildir: toast, dokun: touch, kopyala: copyForShare }));
    /* Spotify: kayıtlı listeler "hb-sp-…" kayıtlarıdır */
    if (window.AnahtarSpotify) {
      window.AnahtarSpotify.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-sp-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
      }));
    }
    /* Personel listesi ve doğum günleri: "hb-pr-…" kayıtlarıdır */
    if (window.AnahtarPersonel) {
      window.AnahtarPersonel.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-pr-')) : []),
        yaz: upsertExtra,
        topluYaz: upsertMany,
        sil: removeExtra,
        bildir: toast,
        kopyala: copyForShare,
        dokun: touch,
        notEkle: async (n) => { if (window.AnahtarNot) await window.AnahtarNot.ekle(n); },
      }));
    }
    /* Şirketsel › Notlarım: takip notları "hb-tn-…" kayıtlarıdır */
    if (window.AnahtarTakip) {
      window.AnahtarTakip.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-tn-')) : []),
        topluYaz: upsertMany,
        sil: removeExtra,
        bildir: toast,
        kopyala: copyForShare,
        dokun: touch,
      }));
    }
    /* Özdeyişler: kendi yazdığın sözler "hb-oz-…" kayıtlarıdır */
    if (window.AnahtarOzdeyis) {
      window.AnahtarOzdeyis.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-oz-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
        kopyala: copyForShare,
      }));
    }
    /* Beyaz At’ın Yolu: deftere kaydedilen samuray hikâyeleri "hb-hk-…" kayıtlarıdır */
    if (window.AnahtarSamuray) {
      window.AnahtarSamuray.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-hk-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
        kopyala: copyForShare,
      }));
    }
    /* Soyağacı (v41): kişiler "hb-sy-…" kayıtlarıdır; küçültülmüş fotoğraf kaydın içindedir */
    if (window.AnahtarSoy) {
      window.AnahtarSoy.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-sy-')) : []),
        topluYaz: upsertMany,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
      }));
    }
    /* Kişisel Bütçe (v41): gelir ve giderler "hb-bt-…" kayıtlarıdır */
    if (window.AnahtarButce) {
      window.AnahtarButce.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-bt-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
      }));
    }
    /* Yasal Rakamlar: elle güncellenen rakamlar "hb-ys-<yıl>" kayıtlarıdır */
    if (window.AnahtarYasal) {
      window.AnahtarYasal.baslat(Object.freeze({
        acik: unlocked,
        kayitlar: () => (unlocked() ? S.vault.entries.filter((e) => !e.deleted && e.id.startsWith('hb-ys-')) : []),
        yaz: upsertExtra,
        sil: removeExtra,
        bildir: toast,
        dokun: touch,
      }));
    }
    /* üst şerit: hava, saat, tarih ve kapasite pili */
    if (window.AnahtarSerit) {
      window.AnahtarSerit.baslat(Object.freeze({
        acik: unlocked,
        bildir: toast,
        kayitlar: () => (unlocked() ? S.vault.entries : []),
        ayarHava: () => { openSettings(); $('s-wx-city').scrollIntoView({ block: 'center' }); $('s-wx-city').focus(); },
        esitleme: () => ({ acik: syncConfigured(), son: S.sync.lastSync, hata: S.esitHata || '' }),
        esitle: async () => { for (let i = 0; S.syncing && i < 100; i++) await new Promise((r) => setTimeout(r, 100)); return syncNow({ silent: true }); }, // süren eşitleme beklenir
      }));
    }
  }
  /* telefonun geri tuşu bölümden Hızlı Bilgi'ye döner */
  function openSection(sec) {
    if (!unlocked() || !SECTIONS[sec]) return;
    if (history.state && history.state.bolum) history.replaceState({ bolum: sec }, '');
    else history.pushState({ bolum: sec }, '');
    S.sec = sec;
    $('search').value = '';
    if (S.mode !== 'sifreler') setMode('sifreler'); else render();
    window.scrollTo(0, 0);
  }
  function closeSection() {
    if (history.state && history.state.bolum) history.back();
    else { S.sec = null; $('search').value = ''; setMode('hizli'); }
  }
  // Karma palet: lale kırmızısı, indigo, zeytin, kehribar ve sisli tonlar
  const AVATAR_COLORS = ['#a8322d', '#3a3866', '#5d6b4a', '#c88a1e', '#3f5a63', '#8a5a3c', '#6a4fb0', '#2f2d25'];
  function svgIcon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'i');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }
  /* Kart düzeni: solda büyük kopyala düğmeleri (şifre, kullanıcı adı) · harf rozeti · isim ve kullanıcı adı */
  function ogeTikla(li, id) {
    li.addEventListener('click', () => openEntry(id));
    li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target === li) openEntry(id); });
    return li;
  }
  const yeniEl = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  function itemEl(e) {
    const li = yeniEl('li', 'item sec-' + grupOf(e));
    li.tabIndex = 0;
    if (kindOf(e) === 'tc') return ogeTikla(kisiOgesi(e, li), e.id);
    const acts = yeniEl('div', 'item-actions');
    acts.append(
      actionBtn('key', 'Şifreyi kopyala', () => copyText(e.password, 'Şifre'), 'copy-pw'),
      actionBtn('user', 'Kullanıcı adını kopyala', () => copyText(e.username, 'Kullanıcı adı'), 'copy-user'));
    const av = yeniEl('div', 'avatar', (e.title.trim()[0] || '?').toLocaleUpperCase('tr'));
    av.style.background = AVATAR_COLORS[hue(e.title.toLocaleLowerCase('tr')) % AVATAR_COLORS.length];
    const txt = yeniEl('div', 'item-text');
    txt.append(yeniEl('div', 'item-title', e.title)); // şifre kayıtlarında isim altında ek bilgi gösterilmez
    li.append(acts, av, txt);
    return ogeTikla(li, e.id);
  }
  /* Kişi: yaşa göre renkli baş harf rozeti ve isim; ismin altında boşluklu TC; sağda yaş, altında doğum tarihi */
  function kisiOgesi(e, li) {
    const b = kisiBilgi(e), t = dogumOku(b.dt), yas = t ? yasHesapla(t) : null, g = yasGrubu(yas);
    li.classList.add('kisi', 'yas-' + (g ? g.sinif : 'yok'));
    const acts = yeniEl('div', 'item-actions');
    acts.append(
      actionBtn('id', 'TC numarasını kopyala', () => copyText(e.username, 'TC numarası'), 'copy-pw'),
      actionBtn('user', 'İsmi kopyala', () => copyText(e.title, 'İsim'), 'copy-user'));
    const parcalar = e.title.trim().split(/\s+/);
    const av = yeniEl('div', 'avatar kisi-av', ((parcalar[0] || '?')[0] + (parcalar.length > 1 ? parcalar[parcalar.length - 1][0] : '')).toLocaleUpperCase('tr'));
    const txt = yeniEl('div', 'item-text');
    txt.append(yeniEl('div', 'item-title', e.title));
    if (yas != null) txt.append(yeniEl('span', 'kisi-yasi', yas + ' yaş'));
    txt.append(yeniEl('span', 'item-tc', e.username ? tcYaz(e.username) : 'TC yok'));
    if (b.dt) txt.append(yeniEl('span', 'kisi-dt', b.dt));
    li.append(acts, av, txt);
    return li;
  }
  function actionBtn(icon, title, fn, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-btn' + (extraClass ? ' ' + extraClass : '');
    b.appendChild(svgIcon(icon));
    b.title = title;
    b.setAttribute('aria-label', title);
    b.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); });
    return b;
  }

  // ---------------------------------------------------------------- pano / bildirim
  async function copyText(text, label) {
    if (!text) { toast(label + ' boş.'); return; }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast('Panoya kopyalanamadı.');
      return;
    }
    toast(label + ' kopyalandı · 30 sn sonra panodan silinir');
    clearTimeout(S.clipTimer);
    S.clipTimer = setTimeout(() => navigator.clipboard.writeText('').catch(() => {}), CLIP_CLEAR_MS);
  }
  function toast(msg, sure = 2800) {
    const t = $('toast');
    const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body; // üst üste iki pencerede bildirim üsttekinde
    if (t.parentNode !== host) host.appendChild(t);
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(S.toastTimer);
    S.toastTimer = setTimeout(() => t.classList.remove('show'), sure);
  }

  // ---------------------------------------------------------------- kayıt düzenleme
  /* Eski banka kayıtları da bu formda düzenlenir; türleri korunur, yalnızca etiketler banka adlarıyla görünür */
  function setEntryKind(kind) {
    S.editingKind = kind === 'banka' ? 'banka' : 'diger';
    const bank = S.editingKind === 'banka';
    $('e-title-label').textContent = bank ? 'Banka' : 'Başlık';
    $('e-title').placeholder = bank ? 'ör. Ziraat Bankası' : 'ör. Gmail';
    if (bank) $('e-title').setAttribute('list', 'banka-listesi'); else $('e-title').removeAttribute('list');
    $('e-user-label').textContent = bank ? 'Müşteri no / kullanıcı adı' : 'Kullanıcı adı / e-posta';
    $('dlg-entry').dataset.sec = S.editingKind;
  }
  function setEntryAile(durum) {
    S.editingAile = !!durum;
    document.querySelectorAll('#e-aile [data-aile]').forEach((b) => {
      const on = (b.dataset.aile === '1') === S.editingAile;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    });
  }

  // ---------------------------------------------------------------- aile kayıtlarını toplu seçme
  let aileSecim = null; // seçim penceresindeki işaretler
  const sifreKayitlari = () => sirala(S.vault.entries.filter((e) => !e.deleted && !isExtra(e) && grupOf(e) === 'diger'), 'diger');
  function aileAc() {
    if (!unlocked()) return;
    aileSecim = aileKumesi();
    $('aile-ara').value = '';
    aileListele();
    $('dlg-aile').showModal();
    $('dlg-aile').scrollTop = 0;
  }
  function aileListele() {
    if (!aileSecim || !unlocked()) return;
    const q = sade($('aile-ara').value.trim());
    const liste = sifreKayitlari().filter((e) => !q || matches(e, q));
    $('aile-liste').replaceChildren(...(liste.length ? liste.map((e) => {
      const li = yeniEl('li'), satir = yeniEl('label', 'aile-satir'), c = document.createElement('input');
      c.type = 'checkbox';
      c.checked = aileSecim.has(e.id);
      c.addEventListener('change', () => { if (c.checked) aileSecim.add(e.id); else aileSecim.delete(e.id); aileSay(); });
      const t = yeniEl('span', 'aile-satir-t');
      t.append(yeniEl('b', '', e.title));
      if (e.username) t.appendChild(yeniEl('small', '', e.username)); // aynı adlı kayıtlar ayırt edilsin
      satir.append(c, t);
      li.appendChild(satir);
      return li;
    }) : [yeniEl('li', 'aile-yok', q ? 'Sonuç bulunamadı.' : 'Henüz şifre kaydı yok.')]));
    aileSay();
  }
  function aileSay() {
    const n = sifreKayitlari().filter((e) => aileSecim.has(e.id)).length;
    $('aile-say').textContent = `${n} kayıt Aile’de`;
  }
  async function aileKaydet() {
    if (!aileSecim || !unlocked()) return;
    let n = 0;
    for (const e of sifreKayitlari()) if (aileIsaretle(e.id, aileSecim.has(e.id))) n++;
    $('dlg-aile').close();
    if (!n) return;
    await commit();
    toast(`${n} kayıt güncellendi`);
  }

  // ---------------------------------------------------------------- TC kayıtları
  /* T.C. kimlik numarasının denetim basamakları: 11 rakam, ilk rakam 0 değil; 10. ve 11. rakam hesapla doğrulanır.
     Kurala uyması numaranın gerçekten o kişiye ait olduğunu göstermez; yalnızca yazım hatasını yakalar. */
  function tcValid(no) {
    if (!/^[1-9]\d{10}$/.test(no)) return false;
    const d = Array.from(no, Number);
    const odd = d[0] + d[2] + d[4] + d[6] + d[8], even = d[1] + d[3] + d[5] + d[7];
    return (((odd * 7 - even) % 10) + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
  }
  window.AnahtarTc = { gecerli: tcValid };
  const tcSameAs = (no) => (no ? S.vault.entries.find((x) => !x.deleted && x.id !== S.editingId && kindOf(x) === 'tc' && x.username === no) : null);
  const tcRakam = () => $('tc-no').value.replace(/\D/g, '');
  function updateTcHint() {
    const no = tcRakam(), hint = $('tc-hint'), same = tcSameAs(no);
    let text = '11 rakam', state = '';
    if (same) { text = `Bu numara zaten kayıtlı: ${same.title}`; state = 'warn'; }
    else if (no.length === 11) {
      if (tcValid(no)) { text = '✓ Numara TC kuralına uyuyor'; state = 'ok'; }
      else { text = 'Bu numara TC kuralına uymuyor, bir daha kontrol et.'; state = 'warn'; }
    } else if (no.length) text = `${no.length} / 11 rakam`;
    hint.textContent = text;
    hint.className = 'tc-hint ' + state;
  }
  function updateYasHint() {
    const s = $('tc-dt').value.trim(), t = dogumOku(s), g = t ? yasGrubu(yasHesapla(t)) : null;
    $('tc-yas').textContent = t ? `${g.simge} ${yasHesapla(t)} yaşında` : s.length >= 10 ? 'Tarihi gg.aa.yyyy olarak kontrol et.' : '';
    $('tc-yas').className = 'tc-hint tc-yas' + (t ? ' yas-' + g.sinif : s.length >= 10 ? ' warn' : '');
  }
  /* yazarken biçimlenir (TC: 3-3-2-3, tarih: gg.aa.yyyy); imleç yazılan yerde kalır */
  function bicimle(i, ayir) {
    const sonda = i.selectionStart == null || i.selectionStart >= i.value.length;
    const once = i.value.slice(0, i.selectionStart || 0).replace(/\D/g, '').length;
    const yeni = ayir(i.value);
    if (yeni === i.value) return;
    i.value = yeni;
    let k = sonda ? yeni.length : 0, sayac = 0;
    while (!sonda && k < yeni.length && sayac < once) { if (/\d/.test(yeni[k])) sayac++; k++; }
    i.setSelectionRange(k, k);
  }
  const tcBicim = (v) => tcYaz(v.replace(/\D/g, '').slice(0, 11));
  /* rakamlar yazıldıkça noktalar kendiliğinden gelir; elle "1.1.1990" yazılırsa gün ve ay iki rakama tamamlanır */
  const tarihBicim = (v) => {
    const parcalar = v.replace(/[^\d./-]/g, '').split(/[./-]+/);
    let d = '';
    parcalar.forEach((p, i) => { d += i < 2 && i < parcalar.length - 1 && p.length === 1 && d.length % 2 === 0 ? '0' + p : p; });
    d = d.slice(0, 8);
    const ayracKalsin = /\d[./-]$/.test(v) && (d.length === 2 || d.length === 4);
    return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('.') + (ayracKalsin ? '.' : '');
  };
  function openTc(e) {
    S.editingId = e ? e.id : null;
    S.tcConfirm = '';
    const b = kisiBilgi(e);
    $('tc-title-h').textContent = e ? 'Kişiyi düzenle' : 'Yeni kişi';
    $('tc-no').value = e ? tcYaz(e.username) : '';
    $('tc-name').value = e ? e.title : '';
    $('tc-dt').value = e ? b.dt : '';
    $('tc-tel').value = e ? b.tel : '';
    const kan = e ? b.kan : '';
    $('tc-kan').replaceChildren(...['', ...KAN_GRUPLARI, ...(kan && !KAN_GRUPLARI.includes(kan) ? [kan] : [])].map((k) => { const o = yeniEl('option', '', k || 'Seçilmedi'); o.value = k; return o; }));
    $('tc-kan').value = kan;
    $('tc-sira').replaceChildren(...KISI_SIRALARI.map((s) => { const o = yeniEl('option', '', !s ? 'Yaşa göre' : s === '1' ? '1. sırada (en üstte)' : `${s}. sırada`); o.value = s; return o; }));
    $('tc-sira').value = e && KISI_SIRALARI.includes(b.sira) ? b.sira : '';
    $('tc-notes').value = e ? e.notes : '';
    $('tc-delete').hidden = !e;
    $('tc-save').textContent = e ? 'Kaydet' : 'Oluştur';
    $('tc-err').textContent = '';
    $('tc-meta').textContent = e && e.updatedAt ? 'Son değişiklik: ' + new Date(e.updatedAt).toLocaleString('tr-TR') : '';
    updateTcHint();
    updateYasHint();
    $('dlg-tc').showModal();
    if (!e) $('tc-name').focus();
  }
  async function saveTc(ev) {
    ev.preventDefault();
    const no = tcRakam(), name = $('tc-name').value.trim();
    if (!name) { $('tc-err').textContent = 'Ad soyadı yaz.'; $('tc-name').focus(); return; }
    let dt = $('tc-dt').value.trim();
    if (dt) {
      const t = dogumOku(dt);
      if (!t) { $('tc-err').textContent = 'Doğum tarihini gg.aa.yyyy olarak yaz (ör. 05.03.1990).'; $('tc-dt').focus(); return; }
      dt = [t.getDate(), t.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('.') + '.' + t.getFullYear();
    }
    // kurala uymayan ya da tekrar eden numara, ikinci "Kaydet" ile yine de saklanabilir;
    // numarası değişmeyen kayıtta (yalnızca öbür bilgiler düzenleniyorsa) yeniden sorulmaz
    const old = S.editingId ? S.vault.entries.find((x) => x.id === S.editingId) : null;
    const problem = !no || (old && old.username === no) ? '' : tcSameAs(no) ? 'Bu numara başka bir kayıtta da var.' : !tcValid(no) ? 'Numara TC kuralına uymuyor.' : '';
    if (problem && S.tcConfirm !== no) {
      S.tcConfirm = no;
      $('tc-err').textContent = problem + ' Doğruysa yine de kaydetmek için bir kez daha bas.';
      $('tc-save').textContent = 'Yine de kaydet';
      return;
    }
    /* doğum tarihi, telefon, kan grubu ve listedeki yer "url" alanında; eski adres varsa o da korunur */
    const url = kisiUrl({ dt, tel: $('tc-tel').value.trim(), kan: $('tc-kan').value, sira: $('tc-sira').value, u: kisiBilgi(old).u });
    await putEntry($('dlg-tc'), { title: name, username: no, password: old ? old.password : '', url, notes: $('tc-notes').value, kind: 'tc' });
  }

  function openEntry(id) {
    const e = id ? S.vault.entries.find((x) => x.id === id && !x.deleted) : null;
    if (e ? kindOf(e) === 'tc' : S.sec === 'tc') { openTc(e); return; }
    S.editingId = e ? e.id : null;
    setEntryKind(e ? kindOf(e) : S.sec);
    setEntryAile(false); // Aile bölümü yok: kaydedilen şifre Diğer Şifreler'de kalır
    $('entry-title-h').textContent = e ? 'Kaydı düzenle' : 'Yeni kayıt';
    $('e-title').value = e ? e.title : '';
    $('e-user').value = e ? e.username : '';
    $('e-url').value = e ? e.url : '';
    $('e-notes').value = e ? e.notes : '';
    $('e-delete').hidden = !e;
    $('e-save').textContent = e ? 'Kaydet' : 'Oluştur';
    $('e-meta').textContent = e && e.updatedAt ? 'Son değişiklik: ' + new Date(e.updatedAt).toLocaleString('tr-TR') : '';
    updateLengthUi();
    if (e) {
      $('e-pass').value = e.password;
      $('e-pass').type = 'password';
    } else {
      fillGenerated(); // yeni kayıtta şifre baştan hazır gelsin
    }
    $('dlg-entry').showModal();
    if (!e) $('e-title').focus();
  }
  function fillGenerated() {
    $('e-pass').value = generatePassword(S.prefs.len);
    $('e-pass').type = 'text';
  }
  function updateLengthUi() {
    S.prefs.len = Math.min(MAX_LEN, Math.max(MIN_LEN, Number(S.prefs.len) || MAX_LEN));
    $('gen-count').textContent = String(S.prefs.len);
    $('gen-minus').disabled = S.prefs.len <= MIN_LEN;
    $('gen-plus').disabled = S.prefs.len >= MAX_LEN;
  }
  function changeLength(delta) {
    S.prefs.len = Math.min(MAX_LEN, Math.max(MIN_LEN, S.prefs.len + delta));
    savePrefs();
    updateLengthUi();
    fillGenerated();
  }
  async function saveEntry(ev) {
    ev.preventDefault();
    const title = $('e-title').value.trim();
    if (!title) { $('e-title').focus(); return; }
    await putEntry($('dlg-entry'), {
      title,
      username: $('e-user').value.trim(),
      password: $('e-pass').value,
      url: $('e-url').value.trim(),
      notes: $('e-notes').value,
      kind: S.editingKind,
    }, S.editingAile);
  }
  /** Formdaki kaydı yazar; kayıt başka bölüme gittiyse o bölüm açılır. aile: şifre kaydında Aile işareti. */
  async function putEntry(dlg, fields, aile) {
    const old = S.editingId ? S.vault.entries.find((x) => x.id === S.editingId) : null;
    const ayni = !!old && Object.keys(fields).every((k) => (k === 'kind' ? kindOf(old) : old[k]) === fields[k]);
    const aileDegisti = aile !== undefined && !!old && aileKumesi().has(old.id) !== aile;
    if (ayni && !aileDegisti) { dlg.close(); return; }
    const eskiBolum = old ? bolumOf(old, aileKumesi()) : null;
    let entry = old;
    if (!ayni) {
      const now = Math.max(Date.now(), old ? old.updatedAt + 1 : 0);
      entry = normEntry({ id: old ? old.id : crypto.randomUUID(), ...fields, createdAt: old ? old.createdAt : now, updatedAt: now });
      S.vault.entries = S.vault.entries.filter((x) => x.id !== entry.id).concat(entry);
    }
    if (aile !== undefined) aileIsaretle(entry.id, aile);
    dlg.close();
    const bolum = bolumOf(entry, aileKumesi());
    const tasindi = !!old && eskiBolum !== bolum;
    await commit();
    if (S.sec && S.sec !== bolum && (!old || tasindi)) openSection(bolum); // kayıt göründüğü bölümde kalsın
    toast(tasindi ? `${SECTIONS[bolum].name} bölümüne taşındı` : 'Kaydedildi');
  }
  async function deleteEntry() {
    const old = S.vault.entries.find((x) => x.id === S.editingId);
    if (!old || !confirm(`"${old.title}" silinsin mi?`)) return;
    const tomb = { id: old.id, deleted: true, updatedAt: Math.max(Date.now(), old.updatedAt + 1) };
    S.vault.entries = S.vault.entries.filter((x) => x.id !== old.id).concat(tomb);
    aileIsaretle(old.id, false);
    closeDialogs();
    await commit();
    toast('Silindi');
  }
  async function commit() {
    await saveLocal();
    render();
    scheduleSync();
  }
  /* Aynı bilgisayarda iki RaDe penceresi açık olabilir (ana uygulama ve "RaDe Notlarım" penceresi); ikisi aynı şifreli
     dosyayı paylaşır. Biri kaydedince öteki hemen birleştirir: yazılan öteki pencerede de görünür ve birinin eski
     kopyası ötekinde yazılanı silmez. */
  addEventListener('storage', (e) => { if (e.key === LS_VAULT && e.newValue) kasaDegisti(e.newValue); });
  async function kasaDegisti(yazi) {
    if (!unlocked()) return;
    let env;
    try { env = JSON.parse(yazi); } catch { return; }
    if (!isEnvelope(env) || env.kdf.salt !== toB64(S.salt) || env.kdf.iter !== S.iter) return; // şifre değişmiş: eşitleme halleder
    let data;
    try { data = await decryptJSON(S.key, env); } catch { return; }
    if (!unlocked()) return;
    const gelen = normalizeVault(data).entries;
    const once = canon(S.vault.entries);
    S.vault.entries = mergeEntries(S.vault.entries, gelen);
    const sonra = canon(S.vault.entries);
    if (sonra !== once) render();
    if (sonra !== canon(gelen)) await saveLocal(); // bu pencerede daha yeni olan da dosyaya geri yazılır
  }

  // ---------------------------------------------------------------- şifre üretici / güç
  function randInt(n) {
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    let x;
    do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
    return x % n;
  }
  /*
   * 8–10 karakterlik şifre: okunabilir hecelerden oluşan harf kısmı (ilk harf büyük),
   * 2 rakam ve 1 işaret. Örnek: "Karemo47!", "Tunavel#38".
   * Her sitede sorunsuz yazılsın diye ç, ğ, ı, ö, ş, ü kullanılmaz; karışan harfler (I/l, O/0) yoktur.
   */
  const CONSONANTS = 'bcdfghkmnprstvyz';
  const VOWELS = 'aeiou';
  const SYMBOLS = '!?#*+=@%';
  const MIN_LEN = 8, MAX_LEN = 10;
  const pick = (s) => s[randInt(s.length)];
  function generatePassword(len) {
    len = Math.min(MAX_LEN, Math.max(MIN_LEN, len));
    let letters = '';
    while (letters.length < len - 3) {
      letters += letters.length % 2 === 0 ? pick(CONSONANTS) : pick(VOWELS);
    }
    letters = letters[0].toUpperCase() + letters.slice(1);
    const digits = pick('23456789') + pick('0123456789');
    const symbol = pick(SYMBOLS);
    return randInt(2) ? letters + digits + symbol : letters + symbol + digits;
  }
  // ---------------------------------------------------------------- giriş PIN'i (4–10 rakam)
  const PIN_MIN = 4, PIN_MAX = 10;
  const PIN_HINT = '4–10 rakam. En az 8 rakam önerilir.';
  /** Yeni PIN kurallara uyuyorsa null, uymuyorsa açıklama döner. Eski (harfli) şifreler girişte aynen geçerlidir. */
  function pinError(pin) {
    if (!/^\d*$/.test(pin)) return 'PIN yalnızca rakamlardan oluşmalı.';
    if (pin.length < PIN_MIN || pin.length > PIN_MAX) return `PIN ${PIN_MIN} ile ${PIN_MAX} rakam arasında olmalı.`;
    if (/^(\d)\1+$/.test(pin)) return 'Aynı rakamın tekrarı çok kolay tahmin edilir.';
    if ('01234567890123456789'.includes(pin) || '98765432109876543210'.includes(pin)) return 'Sıralı rakamlar çok kolay tahmin edilir.';
    return null;
  }
  function suggestPin() {
    let pin;
    do { pin = Array.from({ length: 8 }, () => randInt(10)).join(''); } while (pinError(pin));
    return pin;
  }
  function updateStrength() {
    const pw = $('new-pw').value;
    const bar = $('new-pw-bar');
    const n = pw.length;
    const [label, color] = n < 6 ? ['Çok zayıf', 'var(--danger)'] : n < 8 ? ['Zayıf', 'var(--danger)'] : n < 10 ? ['Orta', 'var(--warn)'] : ['İyi', 'var(--ok)'];
    bar.style.width = Math.min(100, n * 10) + '%';
    bar.style.background = color;
    const bad = pw ? pinError(pw) : null;
    $('new-pw-hint').textContent = !pw ? PIN_HINT : bad && (n >= PIN_MIN || /\D/.test(pw)) ? bad : `PIN gücü: ${label}${n < 8 ? ' · en az 8 rakam önerilir' : ''}`;
  }

  // ---------------------------------------------------------------- yanlış denemede bekleme (cihaz başında tahmin etmeyi yavaşlatır)
  const tryState = () => loadJSON(LS_TRY, { n: 0, until: 0 });
  const waitSeconds = () => Math.max(0, Math.ceil((tryState().until - Date.now()) / 1000));
  function noteWrongTry() {
    const t = tryState();
    t.n += 1;
    if (t.n >= 5) t.until = Date.now() + Math.min(15 * 60000, 30000 * 2 ** (t.n - 5));
    localStorage.setItem(LS_TRY, JSON.stringify(t));
  }
  const waitMessage = (left) => `Çok fazla yanlış deneme. ${left >= 60 ? Math.ceil(left / 60) + ' dakika' : left + ' saniye'} bekle.`;
  function startWaitCountdown() {
    clearInterval(S.waitTimer);
    const tick = () => {
      const left = waitSeconds();
      $('unlock-btn').disabled = left > 0;
      $('unlock-err').textContent = left > 0 ? waitMessage(left) : '';
      if (!left) clearInterval(S.waitTimer);
    };
    tick();
    S.waitTimer = setInterval(tick, 1000);
  }

  // ---------------------------------------------------------------- giriş klavyesi
  function setUnlockKeyboard(numeric) {
    $('unlock-pw').setAttribute('inputmode', numeric ? 'numeric' : 'text');
    $('unlock-kb').textContent = numeric ? 'ABC' : '123';
    $('unlock-kb').dataset.numeric = numeric ? '1' : '';
  }
  function applyUnlockKeyboard() {
    const pin = localStorage.getItem(LS_PINKB) === '1';
    $('unlock-kb').hidden = !pin;
    setUnlockKeyboard(pin);
  }
  function rememberKeyboard(pw) {
    if (/^\d+$/.test(pw)) localStorage.setItem(LS_PINKB, '1'); else localStorage.removeItem(LS_PINKB);
  }

  // ---------------------------------------------------------------- parola sorma diyaloğu
  /** tryFn(parola) başarılıysa sonucunu döner; vazgeçilirse null. */
  function askPassword(title, msg, tryFn) {
    return new Promise((resolve) => {
      const dlg = $('dlg-prompt');
      const form = $('form-prompt');
      let result = null;
      $('prompt-title').textContent = title;
      $('prompt-msg').textContent = msg;
      $('prompt-pw').value = '';
      $('prompt-err').textContent = '';
      const onSubmit = async (ev) => {
        ev.preventDefault();
        const pw = $('prompt-pw').value;
        if (!pw) return;
        const btn = form.querySelector('[type=submit]');
        try {
          result = await withBusy(btn, () => tryFn(pw));
          dlg.close();
        } catch (e) {
          $('prompt-err').textContent = e.message;
        }
      };
      const onCancel = () => dlg.close();
      const onClose = () => {
        form.removeEventListener('submit', onSubmit);
        $('prompt-cancel').removeEventListener('click', onCancel);
        dlg.removeEventListener('close', onClose);
        $('prompt-pw').value = '';
        $('prompt-pw').type = 'password';
        resolve(result);
      };
      form.addEventListener('submit', onSubmit);
      $('prompt-cancel').addEventListener('click', onCancel);
      dlg.addEventListener('close', onClose);
      dlg.showModal();
      $('prompt-pw').focus();
    });
  }

  // ---------------------------------------------------------------- kurulum / kilit
  async function createVault(ev) {
    ev.preventDefault();
    const pw = $('new-pw').value, pw2 = $('new-pw2').value;
    const err = $('new-err');
    err.textContent = '';
    const bad = pinError(pw);
    if (bad) { err.textContent = bad; return; }
    if (pw !== pw2) { err.textContent = 'PIN\'ler eşleşmiyor.'; return; }
    rememberKeyboard(pw);
    localStorage.removeItem(LS_TRY);
    await withBusy(ev.submitter || $('form-new').querySelector('button'), async () => {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      S.key = await deriveKey(pw, salt, KDF_ITER);
      S.salt = salt;
      S.iter = KDF_ITER;
      S.vault = { entries: [] };
      S.sync = { gistId: null, token: null, lastSync: 0 };
      saveSyncCfg();
      await saveLocal();
    });
    $('new-pw').value = $('new-pw2').value = '';
    await enterMain();
  }

  async function joinVault(ev) {
    ev.preventDefault();
    const err = $('join-err');
    err.textContent = '';
    const gistId = parseGistId($('join-gist').value);
    const token = $('join-token').value.trim();
    const pw = $('join-pw').value;
    if (!gistId) { err.textContent = 'Gist ID geçersiz.'; return; }
    try {
      await withBusy($('form-join').querySelector('button'), async () => {
        const env = await remoteRead(gistId, token);
        if (!env) throw new Error('Bu gist\'te şifre dosyası yok.');
        adopt(await openEnvelope(env, pw));
        localStorage.setItem(LS_VAULT, JSON.stringify(env));
        S.sync = { gistId, token: await encryptJSON(S.key, { token }), lastSync: Date.now() };
        saveSyncCfg();
      });
    } catch (e) {
      S.key = null; S.vault = null;
      err.textContent = e.message;
      return;
    }
    for (const id of ['join-gist', 'join-token', 'join-pw']) $(id).value = '';
    await enterMain();
  }

  async function unlock(ev) {
    ev.preventDefault();
    const pw = $('unlock-pw').value;
    const err = $('unlock-err');
    if (waitSeconds()) { startWaitCountdown(); return; }
    err.textContent = '';
    const env = localEnvelope();
    if (!env || !saltOk(env)) { err.textContent = damagedMessage(); return; }
    try {
      const opened = await withBusy($('unlock-btn'), () => openEnvelope(env, pw));
      adopt(opened);
    } catch (e) {
      noteWrongTry();
      applyUnlockHelp();
      $('unlock-pw').select();
      if (waitSeconds()) { startWaitCountdown(); return; }
      // Başka cihazda şifre değiştiyse bu cihaz önce eskisiyle açılır, sonra yenisini sorar.
      err.textContent = e.message + (S.sync.gistId ? ' Başka cihazda değiştirdiysen önce eskisiyle gir; o da olmazsa “Açamıyorum”a dokun.' : '');
      return;
    }
    await finishUnlock(pw);
  }
  async function finishUnlock(pw) {
    localStorage.removeItem(LS_TRY);
    clearInterval(S.waitTimer);
    $('unlock-btn').disabled = false;
    rememberKeyboard(pw);
    $('unlock-pw').value = '';
    $('unlock-pw').type = 'password';
    await enterMain();
  }
  function localEnvelope() {
    try { const env = JSON.parse(localStorage.getItem(LS_VAULT)); return isEnvelope(env) ? env : null; } catch { return null; }
  }
  const damagedMessage = () => 'Bu cihazdaki şifre dosyası bozulmuş.' + (S.sync.gistId ? ' “Açamıyorum”a dokunup GitHub\'daki kopyadan aç.' : '');

  // ---------------------------------------------------------------- açılamayan cihaz: GitHub'daki kopyadan açma
  /* "Açamıyorum" yalnızca gerektiğinde görünür: yanlış bir denemeden sonra ya da cihazdaki dosya bozuksa */
  function applyUnlockHelp() {
    const env = localEnvelope();
    const damaged = !env || !saltOk(env);
    if (damaged) $('unlock-err').textContent = damagedMessage();
    $('unlock-help').hidden = !S.sync.gistId || !(damaged || tryState().n > 0);
  }
  /** Bu cihazdaki dosya açılmıyorsa, başka cihazda çalışan şifreyle GitHub'daki kopya açılır. Gizli gist
      token'sız okunabilir; içeriği yine yalnızca şifreyle çözülür. Cihazdaki eski dosya silinmez, kenara alınır. */
  async function openFromGitHub() {
    const found = await askPassword(
      'GitHub\'daki kopyadan aç',
      'Bilgisayarında şu anda çalışan giriş şifresini yaz. Bu cihazdaki eski kayıt silinmez, ayrıca saklanır.',
      async (pw) => {
        const left = waitSeconds();
        if (left) throw new Error(waitMessage(left));
        const env = await remoteRead(S.sync.gistId, null);
        if (!env) throw new Error('GitHub\'da şifre dosyası bulunamadı.');
        try {
          return { pw, opened: await openEnvelope(env, pw) };
        } catch (e) {
          if (e.message !== WRONG_PW) throw new Error('GitHub\'daki kopya bozuk. Önce bilgisayarda uygulamayı açıp “✓ Senkron” yazmasını bekle.');
          noteWrongTry(); // yanlış deneme bekletmesi burada da geçerli
          throw new Error('Bu şifre GitHub\'daki kopyayı açmıyor.');
        }
      }
    );
    if (!found || unlocked()) return;
    const { pw, opened } = found;
    const oldVault = localStorage.getItem(LS_VAULT) || '';
    const stamp = Date.now();
    localStorage.setItem(`${LS_VAULT}.eski.${stamp}`, oldVault);
    localStorage.setItem(`${LS_SYNC}.eski.${stamp}`, localStorage.getItem(LS_SYNC) || '');
    // Eski dosya aynı anahtarla yazılmışsa (yalnızca tuzu bozulmuşsa) içindeki kayıtlar ve token da kurtulur
    let rescued = [], token = null;
    try { rescued = normalizeVault(await decryptJSON(opened.key, JSON.parse(oldVault))).entries; } catch { /* eski dosya başka anahtarla */ }
    try { token = (await decryptJSON(opened.key, S.sync.token)).token; } catch { /* token yeniden girilir */ }
    const syncToken = token ? await encryptJSON(opened.key, { token }) : null;
    adopt(opened);
    S.vault.entries = mergeEntries(S.vault.entries, rescued);
    await saveLocal();
    S.sync = { gistId: S.sync.gistId, token: syncToken, lastSync: 0 };
    saveSyncCfg();
    await finishUnlock(pw);
    if (!token) alert('Şifrelerin açıldı.\n\nBu cihaz şimdilik eşitlenmiyor. Eşitlemek için Ayarlar > Senkronizasyon bölümüne bir GitHub token gir ve “Kaydet ve bağlan”a dokun.');
  }

  // ---------------------------------------------------------------- ayarlar
  function openSettings() {
    $('s-token').value = S.token || '';
    $('s-gist').value = S.sync.gistId || '';
    $('s-autolock').value = String(S.prefs.autolock);
    $('s-sync-err').textContent = '';
    for (const id of ['chpw-old', 'chpw-new', 'chpw-new2']) $(id).value = '';
    $('chpw-err').textContent = '';
    updateSyncInfo();
    updateWxInfo();
    surumYaz();
    $('dlg-settings').showModal();
  }
  /* Sürüm numarası: ayrı bir sabit tutulmaz; bu cihazdaki önbelleğin adından (anahtar-vNN) okunur.
     Önbellek yoksa (ilk açılış, özel sekme) sw.js'in kendisine bakılır. */
  async function surumYaz() {
    const yaz = (n) => { $('s-surum').textContent = n ? `RaDe · sürüm ${n}` : ''; };
    const bul = (s) => { const m = /anahtar-v(\d+)/.exec(s); return m ? Number(m[1]) : 0; };
    yaz(0);
    try {
      let n = 0;
      if (window.caches) for (const k of await caches.keys()) n = Math.max(n, bul(k));
      if (!n) n = bul(await (await fetch('sw.js')).text());
      yaz(n);
    } catch { /* sürüm okunamadı: satır boş kalır */ }
  }
  // Açılış ekranı hava durumu (isteğe bağlı): şehir adı yalnızca bu cihazda tutulur
  function updateWxInfo() {
    const c = window.AnahtarJournal && window.AnahtarJournal.getCity();
    $('s-wx-city').value = c ? c.name : '';
    $('s-wx-info').textContent = c
      ? `Açılış ekranı ${c.name}${c.country ? ', ' + c.country : ''} havasına göre şekilleniyor.`
      : 'Kapalı. Açılış ekranı yalnızca tarihe ve günün saatine göre şekilleniyor.';
    $('s-wx-off').hidden = !c;
    $('s-wx-err').textContent = '';
  }
  async function saveWxCity() {
    $('s-wx-err').textContent = '';
    try {
      const c = await withBusy($('s-wx-save'), () => window.AnahtarJournal.setCity($('s-wx-city').value));
      toast(`${c.name} kaydedildi`);
      updateWxInfo();
      if (window.AnahtarSerit) window.AnahtarSerit.sehirDegisti();
    } catch (e) {
      $('s-wx-err').textContent = e.message || 'Şehir kaydedilemedi.';
    }
  }
  function updateSyncInfo() {
    $('s-sync-info').textContent = syncConfigured()
      ? 'Senkron açık.' + (S.sync.lastSync ? ' Son senkron: ' + new Date(S.sync.lastSync).toLocaleString('tr-TR') : '')
      : 'Senkron kapalı. Bu cihazdaki şifreler yalnızca burada.';
    $('s-sync-now').disabled = !syncConfigured();
    $('s-sync-off').hidden = !syncConfigured();
  }

  async function saveSyncSettings() {
    const err = $('s-sync-err');
    err.textContent = '';
    const token = $('s-token').value.trim();
    const rawGist = $('s-gist').value.trim();
    if (!token) { err.textContent = 'GitHub token gerekli.'; return; }
    let gistId = null;
    if (rawGist) {
      gistId = parseGistId(rawGist);
      if (!gistId) { err.textContent = 'Gist ID geçersiz.'; return; }
    }
    await withBusy($('s-sync-save'), async () => {
      try {
        if (gistId) {
          await remoteRead(gistId, token); // token ve gist erişimini doğrula
        } else {
          gistId = await remoteCreate(await sealVault(), token);
        }
      } catch (e) {
        err.textContent = e.message;
        return;
      }
      S.token = token;
      S.sync = { gistId, token: await encryptJSON(S.key, { token }), lastSync: 0 };
      saveSyncCfg();
      $('s-gist').value = gistId;
      const syncErr = await syncNow({ silent: true });
      if (syncErr) err.textContent = syncErr;
      else toast(rawGist ? 'Bağlandı ve senkronize edildi' : 'Senkron açıldı. Diğer cihazda bu Gist ID\'yi kullan.');
      updateSyncInfo();
    });
  }
  function disableSync() {
    if (!confirm('Bu cihazda senkron kapatılsın mı? (GitHub\'daki şifreli kopya silinmez.)')) return;
    clearTimeout(S.syncTimer);
    S.token = null;
    S.sync = { gistId: null, token: null, lastSync: 0 };
    saveSyncCfg();
    $('s-token').value = $('s-gist').value = '';
    refreshSyncChip();
    updateSyncInfo();
  }

  async function changeMasterPassword(ev) {
    ev.preventDefault();
    const err = $('chpw-err');
    err.textContent = '';
    const oldPw = $('chpw-old').value, pw = $('chpw-new').value, pw2 = $('chpw-new2').value;
    const bad = pinError(pw);
    if (bad) { err.textContent = bad; return; }
    if (pw !== pw2) { err.textContent = 'Yeni PIN\'ler eşleşmiyor.'; return; }
    const btn = $('form-chpw').querySelector('button');
    await withBusy(btn, async () => {
      try {
        await openEnvelope(await sealVault(), oldPw); // mevcut şifreyi doğrula
      } catch {
        err.textContent = 'Şu anki giriş şifresi yanlış.';
        return;
      }
      // Şifre değişirken arka planda başka senkron çalışmaz; süren varsa bitmesi beklenir.
      S.syncHold = true;
      clearTimeout(S.syncTimer);
      try {
        for (let i = 0; S.syncing && i < 200; i++) await new Promise((r) => setTimeout(r, 100));
        if (S.syncing) { err.textContent = 'Senkron hâlâ sürüyor. Biraz sonra tekrar dene.'; return; }
        if (syncConfigured()) {
          // Önce uzak değişiklikleri al ki yeni anahtarla yüklerken hiçbir şey kaybolmasın.
          const syncErr = await syncNow({ silent: true, owner: true });
          if (syncErr) { err.textContent = 'Önce senkron başarılı olmalı: ' + syncErr; return; }
        }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const key = await deriveKey(pw, salt, KDF_ITER);
        if (!unlocked()) return; // bu arada kilitlendiyse hiçbir şey değişmez
        const prev = { key: S.key, salt: S.salt, iter: S.iter, syncToken: S.sync.token };
        S.key = key;
        S.salt = salt;
        S.iter = KDF_ITER;
        try {
          if (S.token) S.sync.token = await encryptJSON(key, { token: S.token });
          const env = await sealVault();
          if (syncConfigured()) await remoteWrite(S.sync.gistId, env, S.token);
          localStorage.setItem(LS_VAULT, JSON.stringify(env));
          saveSyncCfg();
        } catch (e) {
          if (unlocked()) Object.assign(S, { key: prev.key, salt: prev.salt, iter: prev.iter });
          S.sync.token = prev.syncToken;
          err.textContent = 'Giriş şifresi değiştirilemedi: ' + e.message;
          return;
        }
        rememberKeyboard(pw);
        for (const id of ['chpw-old', 'chpw-new', 'chpw-new2']) $(id).value = '';
        $('form-chpw').closest('details').open = false;
        toast(syncConfigured() ? 'Giriş şifresi değişti. Diğer cihazlar yeni şifreyi soracak.' : 'Giriş şifresi değişti.');
      } finally {
        S.syncHold = false;
        S.syncAgain = false;
        scheduleSync();
      }
    });
  }

  async function exportBackup() {
    const env = await saveLocal();
    const blob = new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sifre-yedek-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  async function importBackup(ev) {
    const file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    let env;
    try { env = JSON.parse(await file.text()); } catch { env = null; }
    if (!isEnvelope(env)) { toast('Bu dosya geçerli bir yedek değil.'); return; }
    let data = null;
    if (env.kdf.salt === toB64(S.salt) && env.kdf.iter === S.iter) {
      try { data = await decryptJSON(S.key, env); } catch { data = null; }
    }
    if (!data) {
      const opened = await askPassword('Yedeğin şifresi', 'Bu yedek farklı bir giriş şifresiyle oluşturulmuş. O şifreyi gir.', (pw) => openEnvelope(env, pw));
      if (!opened) return;
      data = opened.data;
    }
    const before = canon(S.vault.entries);
    const incoming = normalizeVault(data).entries;
    S.vault.entries = mergeEntries(S.vault.entries, incoming);
    if (canon(S.vault.entries) === before) { toast('Yedekte yeni bir şey yok.'); return; }
    await commit();
    toast('Yedek içe aktarıldı.');
  }

  function wipeDevice() {
    const warn = syncConfigured()
      ? 'Bu cihazdaki şifreler silinecek. GitHub\'daki şifreli kopya durur; tekrar bağlanabilirsin.'
      : 'DİKKAT: Senkron kapalı. Yedeğin yoksa TÜM şifrelerin kalıcı olarak silinir.';
    if (!confirm(warn + '\n\nŞirketsel’e yüklediğin Excel dosyaları ve Not Defteri’ndeki ses kayıtları yalnızca bu cihazdadır; onlar da silinir.\n\nDevam edilsin mi?')) return;
    if (!confirm('Emin misin? Bu işlem geri alınamaz.')) return;
    const kept = Object.keys(localStorage).filter((k) => k.startsWith(LS_VAULT + '.eski.') || k.startsWith(LS_SYNC + '.eski.'));
    [LS_VAULT, LS_SYNC, LS_PREFS, LS_TRY, LS_PINKB, LS_DEVICE, ...kept].forEach((k) => localStorage.removeItem(k));
    if (window.AnahtarTakvim) window.AnahtarTakvim.cihazdanSil(); // hatırlatma saatleri ve simgedeki sayı
    if (window.AnahtarNot) window.AnahtarNot.cihazdanSil(); // yazılmakta olan not taslağı
    const sil = (ad) => new Promise((tamam) => {
      try { const q = indexedDB.deleteDatabase(ad); q.onsuccess = q.onerror = q.onblocked = tamam; } catch { tamam(); }
    });
    Promise.all([sil('anahtar-dosya'), sil('anahtar-ses'), sil('anahtar-ogle'), sil('anahtar-kisa')]).then(() => location.reload());
  }

  // ---------------------------------------------------------------- otomatik kilit
  function touch() { S.lastActivity = Date.now(); }
  function checkIdle() {
    if (unlocked() && Date.now() - S.lastActivity > S.prefs.autolock * 60000) lock();
  }

  // ---------------------------------------------------------------- olaylar
  function bind() {
    // kurulum sekmeleri
    document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
      $('form-new').hidden = t.dataset.tab !== 'new';
      $('form-join').hidden = t.dataset.tab !== 'join';
    }));
    $('new-pw').addEventListener('input', () => {
      $('new-suggestion').hidden = $('new-pw').value === $('new-suggestion').textContent;
      updateStrength();
    });
    $('form-new').addEventListener('submit', createVault);
    $('form-join').addEventListener('submit', joinVault);
    $('form-unlock').addEventListener('submit', unlock);

    // ana ekran
    $('search').addEventListener('input', aramaYazildi);
    $('search').addEventListener('focus', () => { aramaGorunumu(); if (isPhone()) window.scrollTo(0, 0); });
    $('search').addEventListener('blur', () => setTimeout(aramaGorunumu, 150));
    /* klavyedeki büyüteç / "Ara" tuşu: klavye kapanır, sonuçlar görünür */
    $('search').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); render(); $('search').blur(); } });
    $('searchbar').querySelector('.search-i').addEventListener('click', () => $('search').focus());
    $('btn-add').addEventListener('click', () => openEntry(null));

    // Diğer Şifreler ve Kişiler (Hızlı Bilgi'nin alt görünümleri)
    $('sec-back').addEventListener('click', closeSection);
    addEventListener('sesli:kapandi', (e) => { if (e.detail.diger) hikayelereGit(); surumYenile(); });
    addEventListener('popstate', (ev) => {
      if (!unlocked()) return;
      const sec = (ev.state && ev.state.bolum) || null;
      if (sec === (S.sec || null)) return;
      S.sec = sec;
      $('search').value = '';
      if (sec) setMode('sifreler'); else if (S.mode === 'sifreler') setMode('hizli'); else render();
    });

    // ana kutular
    document.querySelectorAll('.mode').forEach((b) => b.addEventListener('click', () => bolumDugmesi(b.dataset.mode)));

    // TC kaydı
    $('form-tc').addEventListener('submit', saveTc);
    $('tc-delete').addEventListener('click', deleteEntry);
    $('tc-no').addEventListener('input', () => {
      bicimle($('tc-no'), tcBicim);
      $('tc-err').textContent = '';
      $('tc-save').textContent = S.editingId ? 'Kaydet' : 'Oluştur';
      S.tcConfirm = '';
      updateTcHint();
    });
    // boşluklu ya da tireli yapıştırılan numara da tam girer
    $('tc-no').addEventListener('paste', (ev) => {
      const text = ev.clipboardData && ev.clipboardData.getData('text');
      if (!text) return;
      ev.preventDefault();
      $('tc-no').value = tcBicim(text);
      $('tc-no').dispatchEvent(new Event('input'));
    });
    $('tc-dt').addEventListener('input', () => { bicimle($('tc-dt'), tarihBicim); $('tc-err').textContent = ''; updateYasHint(); });

    // Aile
    document.querySelectorAll('#e-aile [data-aile]').forEach((b) => b.addEventListener('click', () => setEntryAile(b.dataset.aile === '1')));
    $('aile-sec-btn').addEventListener('click', aileAc);
    $('aile-ara').addEventListener('input', aileListele);
    $('aile-kaydet').addEventListener('click', aileKaydet);
    $('dlg-aile').addEventListener('close', () => { aileSecim = null; $('aile-liste').replaceChildren(); $('aile-ara').value = ''; });
    addEventListener('resize', sizeFrame);
    // YM programı içindeki hareketler de otomatik kilit sayacını sıfırlasın
    $('ym-frame').addEventListener('load', () => {
      try {
        const w = $('ym-frame').contentWindow;
        for (const evName of ['pointerdown', 'keydown', 'touchstart', 'wheel']) {
          w.addEventListener(evName, touch, { passive: true, capture: true });
        }
        if (window.AnahtarSor) window.AnahtarSor.cerceve(w); // Şirketsel'de seçilen yazı da Claude'a sorulabilir
      } catch { /* farklı kökenli sayfa: yok say */ }
    });
    $('btn-lock').addEventListener('click', lock);
    $('btn-settings').addEventListener('click', openSettings);
    $('sync-status').addEventListener('click', () => {
      /* durum yazısı (Senkron, Eşitleniyor…, Senkron kapalı) bulutun üstünde birkaç saniye görünür */
      clearTimeout(S.esitYazi);
      $('sync-status').classList.add('yazili');
      S.esitYazi = setTimeout(() => { S.esitYazi = 0; $('sync-status').classList.remove('yazili'); }, 4000);
      if (syncConfigured()) syncNow(); else openSettings();
    });

    // kayıt diyaloğu
    $('form-entry').addEventListener('submit', saveEntry);
    $('e-delete').addEventListener('click', deleteEntry);
    $('e-pass-toggle').addEventListener('click', () => {
      const i = $('e-pass');
      i.type = i.type === 'password' ? 'text' : 'password';
    });
    $('gen-btn').addEventListener('click', fillGenerated);
    $('gen-minus').addEventListener('click', () => changeLength(-1));
    $('gen-plus').addEventListener('click', () => changeLength(1));

    // kurulumda şifre önerisi
    $('new-pw-toggle').addEventListener('click', () => {
      const i = $('new-pw');
      i.type = i.type === 'password' ? 'text' : 'password';
    });
    $('new-suggest').addEventListener('click', () => {
      const pw = suggestPin();
      $('new-pw').value = pw;
      $('new-pw').type = 'text';
      $('new-pw2').value = '';
      $('new-suggestion').textContent = pw;
      $('new-suggestion').hidden = false;
      updateStrength();
      $('new-pw-hint').textContent = 'Bu PIN\'i bir kağıda yaz, sonra aşağıya bir kez daha yaz.';
      $('new-pw2').focus();
    });
    $('unlock-kb').addEventListener('click', () => { setUnlockKeyboard($('unlock-kb').dataset.numeric !== '1'); $('unlock-pw').focus(); });
    $('unlock-help').addEventListener('click', openFromGitHub);
    // yazılanı göster/gizle (telefon klavyesinde ne yazıldığını görmek için)
    for (const [btn, input] of [['unlock-eye', 'unlock-pw'], ['prompt-eye', 'prompt-pw']]) {
      $(btn).addEventListener('click', () => {
        const i = $(input);
        i.type = i.type === 'password' ? 'text' : 'password';
        i.focus();
      });
    }

    // ortak
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
    document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.preventDefault();
      const id = b.dataset.copy;
      const deger = id === 'tc-no' ? $(id).value.replace(/\D/g, '') : $(id).value; // TC boşluksuz kopyalanır
      copyText(deger, { 'e-pass': 'Şifre', 'tc-no': 'TC numarası', 'tc-name': 'İsim', 'tc-dt': 'Doğum tarihi', 'tc-tel': 'Telefon', 'tc-kan': 'Kan grubu' }[id] || 'Metin');
    }));

    // ayarlar
    $('s-sync-save').addEventListener('click', saveSyncSettings);
    $('s-sync-now').addEventListener('click', async () => {
      const e = await withBusy($('s-sync-now'), () => syncNow({ silent: true }));
      $('s-sync-err').textContent = e || '';
      if (!e) toast('Senkronize edildi');
      updateSyncInfo();
    });
    $('s-sync-off').addEventListener('click', disableSync);
    $('s-autolock').addEventListener('change', () => { S.prefs.autolock = Number($('s-autolock').value); savePrefs(); });
    $('form-chpw').addEventListener('submit', changeMasterPassword);
    $('s-export').addEventListener('click', exportBackup);
    $('s-import').addEventListener('change', importBackup);
    $('s-wipe').addEventListener('click', wipeDevice);
    $('s-wx-save').addEventListener('click', saveWxCity);
    $('s-wx-off').addEventListener('click', () => { window.AnahtarJournal.clearCity(); updateWxInfo(); if (window.AnahtarSerit) window.AnahtarSerit.sehirDegisti(); toast('Hava durumu kapatıldı'); });

    // otomatik kilit ve arka plan senkronu
    for (const evName of ['pointerdown', 'keydown', 'touchstart', 'wheel']) {
      addEventListener(evName, touch, { passive: true, capture: true });
    }
    setInterval(checkIdle, 10000);
    document.addEventListener('visibilitychange', () => {
      checkIdle();
      if (document.visibilityState === 'visible' && unlocked()) syncNow({ silent: true });
    });
    addEventListener('online', () => { if (unlocked()) syncNow({ silent: true }); });
    setInterval(uzakDegisimi, 60000);
    addEventListener('focus', uzakDegisimi);
  }

  /* Yeni sürüm: arka planda inen sürüm açık ekranı kendiliğinden değiştirmez. Giriş ekranındayken sayfa yenilenir;
     kasa açıksa dokunulmaz, kilitlenince yenilenir. Uygulamaya dönünce de yeni sürüm var mı diye bakılır. */
  let yeniSurum = false; // hikâye dinlenirken ya da hikâye listesi açıkken yenilenmez, kapanınca yenilenir
  function surumYenile() {
    if (!yeniSurum) return;
    setTimeout(() => { if (yeniSurum && !unlocked() && !(window.AnahtarSesli && window.AnahtarSesli.mesgul()) && !$('screen-lock').hidden && !$('unlock-pw').value) { yeniSurum = false; location.reload(); } }, 1200);
  }
  function surumIzle() {
    const sw = navigator.serviceWorker;
    if (sw.controller) sw.addEventListener('controllerchange', () => { yeniSurum = true; surumYenile(); });
    sw.register('sw.js').then((kayit) => {
      let son = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        surumYenile();
        if (Date.now() - son > 60000) { son = Date.now(); kayit.update().catch(() => {}); }
      });
    }).catch(() => {});
  }

  function init() {
    if (!window.isSecureContext || !crypto.subtle) {
      document.body.textContent = 'Bu uygulama yalnızca HTTPS (ya da localhost) üzerinden çalışır.';
      return;
    }
    bind();
    connectModules();
    let hasVault = false;
    try { hasVault = isEnvelope(JSON.parse(localStorage.getItem(LS_VAULT))); } catch { hasVault = false; }
    if (hasVault) { show('lock'); $('unlock-pw').focus(); } else { show('setup'); }
    if ('serviceWorker' in navigator) surumIzle();
  }

  init();
})();
