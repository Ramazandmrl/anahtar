/* Hızlı Bilgi: şahsi künye, şirket künyesi (altında fatura bilgileri) ve IBAN kartları; hepsi tek dokunuşla
   kopyalanır ya da WhatsApp / e-posta ile paket hâlinde paylaşılır.
   Kayıtlar şifrelerle aynı şifreli dosyada, "hb-" ile başlayan kimliklerle durur; alanlar eski sürümlerin de
   koruduğu "notlar" alanında tutulur. Bu dosyada hiçbir gerçek bilgi yoktur. */
(() => {
  'use strict';
  let api = null;
  let acikId = null; // ayrıntısı açık olan kayıt
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad); s.appendChild(u); return s;
  };
  const dugme = (sinif, ad, fn) => { const b = el('button', sinif); b.type = 'button'; if (ad) b.setAttribute('aria-label', ad); b.addEventListener('click', fn); return b; };

  const TURLER = {
    kisi: { ad: 'Şahsi Künye', yeni: 'Künyemi oluştur', alanlar: [
      ['ad', 'Ad Soyad', { zorunlu: 1 }], ['unvan', 'Unvan / Görev'], ['sirket', 'Şirket'], ['tel', 'Cep Telefonu', { tur: 'tel' }],
      ['eposta', 'E-posta', { tur: 'email' }], ['adres', 'Adres', { cok: 1 }], ['web', 'Web / LinkedIn']] },
    sirket: { ad: 'Şirket Künyesi', yeni: 'Şirket ekle', alanlar: [
      ['ad', 'Ticari Unvan', { zorunlu: 1 }], ['kisa', 'Kısa Ad (kutuda görünür)'], ['vd', 'Vergi Dairesi'], ['vno', 'Vergi No', { sayi: 1 }],
      ['mersis', 'MERSİS No', { sayi: 1 }], ['sicil', 'Ticaret Sicil No'], ['adres', 'Adres', { cok: 1 }], ['tel', 'Telefon', { tur: 'tel' }],
      ['eposta', 'E-posta', { tur: 'email' }], ['kep', 'KEP Adresi'], ['web', 'Web Sitesi'],
      ['_fatura', 'Fatura Bilgileri', { baslik: 1 }], ['f_unvan', 'Fatura Unvanı', { ipucu: 'Boşsa ticari unvan' }], ['f_adres', 'Fatura Adresi', { cok: 1, ipucu: 'Boşsa şirket adresi' }],
      ['f_eposta', 'e-Fatura / e-Arşiv E-postası', { tur: 'email' }], ['f_not', 'Fatura Notu', { cok: 1 }]] },
    iban: { ad: 'IBAN', yeni: 'IBAN ekle', alanlar: [
      ['ad', 'Hesap Sahibi', { zorunlu: 1 }], ['iban', 'IBAN', { zorunlu: 1, iban: 1 }], ['banka', 'Banka', { liste: 'banka-listesi' }], ['sube', 'Şube'],
      ['doviz', 'Para Birimi', { secim: ['TL', 'USD', 'EUR', 'GBP'] }], ['ait', 'Kime Ait', { ait: 1 }], ['aciklama', 'Açıklama']] },
  };

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith('hb-')) return null;
    try {
      const d = JSON.parse(e.notes);
      if (d && d.hb === 1 && TURLER[d.tur]) return { id: e.id, tur: d.tur, alan: d.alan || {}, ek: Array.isArray(d.ek) ? d.ek : [], sira: e.createdAt || 0 };
    } catch { /* tanınmayan kayıt */ }
    return null;
  }
  const tumu = () => api.kayitlar().map(oku).filter(Boolean).sort((a, b) => a.sira - b.sira);
  const turden = (t) => tumu().filter((r) => r.tur === t);
  const bul = (id) => tumu().find((r) => r.id === id) || null;
  const gorunenAd = (r) => (r.tur === 'sirket' ? r.alan.kisa || r.alan.ad : r.tur === 'iban' ? r.alan.banka || r.alan.ad : r.alan.ad) || TURLER[r.tur].ad;

  // ---------------------------------------------------------------- IBAN
  const ibanTemiz = (s) => String(s || '').replace(/[\s-]/g, '').toUpperCase();
  const ibanYaz = (s) => ibanTemiz(s).replace(/(.{4})/g, '$1 ').trim();
  function ibanGecerli(s) {
    const v = ibanTemiz(s);
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v) || (v.startsWith('TR') && v.length !== 26)) return false;
    const rakam = (v.slice(4) + v.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
    let kalan = 0;
    for (const c of rakam) kalan = (kalan * 10 + Number(c)) % 97;
    return kalan === 1;
  }

  // ---------------------------------------------------------------- paylaşım metni (WhatsApp'ta *başlık* kalın görünür)
  const blok = (baslik, satirlar) => {
    const dolu = satirlar.filter(([, v]) => v);
    return dolu.length ? [`*${baslik}*`, ...dolu.map(([k, v]) => (k ? `${k}: ${v}` : v))].join('\n') : '';
  };
  const ibanSatirlari = (r) => [['Hesap Sahibi', r.alan.ad], ['Banka', [r.alan.banka, r.alan.sube].filter(Boolean).join(' / ')], ['IBAN', ibanYaz(r.alan.iban)], ['Para Birimi', r.alan.doviz], ['Açıklama', r.alan.aciklama], ...r.ek];
  const bagliIbanlar = (r) => turden('iban').filter((x) => (x.alan.ait || 'sahsi') === (r.tur === 'kisi' ? 'sahsi' : r.id));
  function bolumler(r) {
    const a = r.alan;
    if (r.tur === 'kisi') {
      return [{ anahtar: 'kunye', baslik: a.ad, satirlar: [['', [a.unvan, a.sirket].filter(Boolean).join(' · ')], ['Cep', a.tel], ['E-posta', a.eposta], ['Adres', a.adres], ['Web', a.web], ...r.ek] }];
    }
    if (r.tur === 'sirket') {
      const fatura = [['Fatura Unvanı', a.f_unvan || a.ad], ['Vergi Dairesi', a.vd], ['Vergi No', a.vno], ['Fatura Adresi', a.f_adres || a.adres], ['e-Fatura E-postası', a.f_eposta], ['Not', a.f_not]];
      return [
        { anahtar: 'kunye', baslik: 'ŞİRKET KÜNYESİ', satirlar: [['Ticari Unvan', a.ad], ['Vergi Dairesi', a.vd], ['Vergi No', a.vno], ['MERSİS No', a.mersis], ['Ticaret Sicil No', a.sicil], ['Adres', a.adres], ['Telefon', a.tel], ['E-posta', a.eposta], ['KEP', a.kep], ['Web', a.web], ...r.ek] },
        { anahtar: 'fatura', baslik: 'FATURA BİLGİLERİ', satirlar: fatura },
      ];
    }
    return [{ anahtar: 'iban', baslik: 'IBAN BİLGİSİ', satirlar: ibanSatirlari(r) }];
  }
  function paket(r, secili, ibanEkle) {
    const parcalar = bolumler(r).filter((b) => !secili || secili.includes(b.anahtar)).map((b) => blok(b.baslik, b.satirlar));
    if (ibanEkle) {
      for (const x of bagliIbanlar(r)) parcalar.push(blok(x.alan.doviz ? `IBAN (${x.alan.doviz})` : 'IBAN', ibanSatirlari(x).filter(([k]) => k !== 'Para Birimi')));
    }
    return parcalar.filter(Boolean).join('\n\n');
  }
  const duz = (t) => t.replace(/^\*(.*)\*$/gm, '$1');

  // ---------------------------------------------------------------- paylaşım düğmeleri (Excel özeti de kullanır)
  function baglantiAc(url, yeniSekme) {
    const a = el('a');
    a.href = url;
    if (yeniSekme) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    document.body.appendChild(a); a.click(); a.remove();
  }
  async function cihazlaPaylas(konu, metin) {
    try { await navigator.share({ title: konu, text: metin }); } catch (e) { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); }
  }
  function paylasCubugu(metinVer, konu) {
    const cubuk = el('div', 'hb-share');
    const ekle = (ikon, yazi, sinif, fn) => { const b = dugme('hb-sbtn ' + sinif, null, fn); b.append(simge(ikon), el('span', '', yazi)); cubuk.appendChild(b); };
    ekle('copy', 'Kopyala', 'ana', () => api.paketKopyala(duz(metinVer()), 'Bilgiler'));
    ekle('chat', 'WhatsApp', 'wa', () => baglantiAc('https://wa.me/?text=' + encodeURIComponent(metinVer()), true));
    ekle('mail', 'E-posta', '', () => baglantiAc(`mailto:?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(duz(metinVer()))}`, false));
    if (typeof navigator.share === 'function') ekle('share', 'Paylaş', '', () => cihazlaPaylas(konu, duz(metinVer())));
    return cubuk;
  }

  // ---------------------------------------------------------------- ana görünüm
  const basHarfler = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((s) => s[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toLocaleUpperCase('tr');
  function kisiKarti(r) {
    const a = r.alan;
    const kart = el('article', 'hb-vcard');
    const ust = el('div', 'hb-v-top');
    const metin = el('div', 'hb-v-who');
    metin.append(el('b', 'hb-v-name', a.ad), el('span', 'hb-v-title', [a.unvan, a.sirket].filter(Boolean).join(' · ')));
    const imza = el('img', 'hb-v-sign'); imza.src = 'img/rade.svg'; imza.alt = 'RaDe';
    const ac = dugme('hb-v-open', 'Künyemi aç', () => ayrintiAc(r.id));
    ac.append(el('span', 'hb-v-mono', basHarfler(a.ad)), metin);
    ust.append(ac, imza);
    const iletisim = el('div', 'hb-v-lines');
    for (const [ikon, deger, ad] of [['phone', a.tel, 'Cep telefonu'], ['mail', a.eposta, 'E-posta'], ['pin', a.adres, 'Adres'], ['globe', a.web, 'Web adresi']]) {
      if (!deger) continue;
      const b = dugme('hb-v-line', ad + ' kopyala', () => api.paketKopyala(deger, ad));
      b.append(simge(ikon), el('span', '', deger), simge('copy'));
      iletisim.appendChild(b);
    }
    const ibanlar = bagliIbanlar(r);
    for (const x of ibanlar) {
      const b = dugme('hb-v-line iban', 'IBAN kopyala', () => api.paketKopyala(ibanTemiz(x.alan.iban), 'IBAN'));
      b.append(simge('bank'), el('span', '', ibanYaz(x.alan.iban)), simge('copy'));
      iletisim.appendChild(b);
    }
    kart.append(ust, iletisim, paylasCubugu(() => paket(r, null, true), a.ad));
    return kart;
  }
  function kutu(r) {
    const b = dugme('hb-tile hb-' + r.tur, null, () => ayrintiAc(r.id));
    const ic = el('span', 'hb-tile-ic'); ic.appendChild(simge(r.tur === 'sirket' ? 'building' : 'bank'));
    const alt = r.tur === 'sirket' ? 'Künye + Fatura' : `•••• ${ibanTemiz(r.alan.iban).slice(-4)}${r.alan.doviz ? ' · ' + r.alan.doviz : ''}`;
    b.append(ic, el('b', '', gorunenAd(r)), el('small', '', alt));
    return b;
  }
  function ekleKutusu(tur) {
    const b = dugme('hb-tile hb-add', null, () => formAc(tur, null));
    const ic = el('span', 'hb-tile-ic'); ic.appendChild(simge('plus'));
    b.append(ic, el('b', '', TURLER[tur].yeni));
    return b;
  }
  function ciz() {
    const kok = $('hb-root');
    if (!kok || !api || !api.acik()) return;
    const kisiler = turden('kisi');
    const dugumler = [];
    if (kisiler.length) dugumler.push(...kisiler.map(kisiKarti));
    else {
      const bos = dugme('hb-vcard hb-empty', null, () => formAc('kisi', null));
      bos.append(el('span', 'hb-v-mono', '+'), el('b', '', TURLER.kisi.yeni), el('small', '', 'Ad, unvan, telefon, e-posta… tek kartta'));
      dugumler.push(bos);
    }
    for (const [baslik, tur] of [['Şirket Künyesi', 'sirket'], ['IBAN', 'iban']]) {
      const izgara = el('div', 'hb-grid');
      izgara.append(...turden(tur).map(kutu), ekleKutusu(tur));
      dugumler.push(el('h3', 'hb-h', baslik), izgara);
    }
    dugumler.push(el('p', 'hb-note', 'Bu bilgiler şifrelerinle birlikte şifreli saklanır. Yalnızca sen paylaşırsan dışarı çıkar.'));
    kok.replaceChildren(...dugumler);
    if (acikId && $('dlg-hb').open) ayrintiCiz();
  }

  // ---------------------------------------------------------------- ayrıntı
  function ayrintiAc(id) {
    acikId = id;
    $('hb-d-iban').checked = true;
    ayrintiCiz();
    if (!$('dlg-hb').open) $('dlg-hb').showModal();
  }
  function ayrintiCiz() {
    const r = acikId && bul(acikId);
    if (!r) { if ($('dlg-hb').open) $('dlg-hb').close(); return; }
    $('hb-d-title').textContent = r.tur === 'kisi' ? 'Şahsi Künye' : gorunenAd(r);
    $('dlg-hb').dataset.tur = r.tur;
    const govde = $('hb-d-body');
    const dugumler = [];
    if (r.tur === 'iban') {
      const buyuk = dugme('hb-bigiban', 'IBAN kopyala', () => api.paketKopyala(ibanTemiz(r.alan.iban), 'IBAN'));
      buyuk.append(el('small', '', [r.alan.banka, r.alan.doviz].filter(Boolean).join(' · ') || 'IBAN'), el('b', '', ibanYaz(r.alan.iban)), el('span', '', 'Dokun, kopyala'));
      dugumler.push(buyuk);
    }
    for (const b of bolumler(r)) {
      const satirlar = b.satirlar.filter(([, v]) => v);
      if (!satirlar.length) continue;
      const kutuB = el('section', 'hb-sec');
      const bas = el('div', 'hb-sec-h');
      bas.appendChild(el('h3', '', r.tur === 'kisi' ? 'Bilgiler' : b.anahtar === 'fatura' ? 'Fatura Bilgileri' : b.anahtar === 'iban' ? 'Hesap' : 'Künye'));
      const kopya = dugme('hb-mini', null, () => api.paketKopyala(duz(blok(b.baslik, b.satirlar)), b.anahtar === 'fatura' ? 'Fatura bilgileri' : 'Bölüm'));
      kopya.append(simge('copy'), el('span', '', b.anahtar === 'fatura' ? 'Faturayı kopyala' : 'Kopyala'));
      bas.appendChild(kopya);
      const liste = el('div', 'hb-rows');
      for (const [k, v] of satirlar) {
        const sade = k === 'IBAN' ? ibanTemiz(v) : v;
        const s = dugme('hb-row', (k || 'Satır') + ' kopyala', () => api.paketKopyala(sade, k || 'Bilgi'));
        const m = el('span', 'hb-row-t');
        if (k) m.appendChild(el('small', '', k));
        m.appendChild(el('span', '', v));
        s.append(m, simge('copy'));
        liste.appendChild(s);
      }
      kutuB.append(bas, liste);
      dugumler.push(kutuB);
    }
    govde.replaceChildren(...dugumler);
    const baglilar = r.tur === 'iban' ? [] : bagliIbanlar(r);
    $('hb-d-iban-wrap').hidden = !baglilar.length;
    $('hb-d-iban-say').textContent = baglilar.length ? `IBAN'ları da ekle (${baglilar.length})` : '';
    const ibanEkle = () => baglilar.length > 0 && $('hb-d-iban').checked;
    $('hb-d-share').replaceChildren(el('p', 'hb-share-h', r.tur === 'sirket' ? 'Paket: künye + fatura' : 'Paylaş'), paylasCubugu(() => paket(r, null, ibanEkle()), gorunenAd(r)));
  }

  // ---------------------------------------------------------------- ekle / düzenle
  let form = null; // { tur, id, onay }
  function ekSatirEkle(ad, deger) {
    const s = el('div', 'hb-ek');
    const a = el('input'); a.type = 'text'; a.placeholder = 'Başlık (ör. Faks)'; a.value = ad || ''; a.autocomplete = 'off';
    const d = el('input'); d.type = 'text'; d.placeholder = 'Bilgi'; d.value = deger || ''; d.autocomplete = 'off';
    const sil = dugme('icon-btn', 'Satırı sil', () => s.remove()); sil.appendChild(simge('x'));
    s.append(a, d, sil);
    $('hb-f-ek').appendChild(s);
    return a;
  }
  function formAc(tur, r) {
    form = { tur, id: r ? r.id : null, onay: '' };
    const t = TURLER[tur];
    $('hb-f-title').textContent = r ? `${t.ad} düzenle` : t.yeni;
    $('hb-f-err').textContent = '';
    $('hb-f-delete').hidden = !r;
    $('hb-f-save').textContent = 'Kaydet';
    const dugumler = [];
    for (const [anahtar, etiket, o = {}] of t.alanlar) {
      if (o.baslik) { dugumler.push(el('h3', 'hb-f-h', etiket)); continue; }
      const lbl = el('label');
      lbl.appendChild(el('span', '', etiket + (o.zorunlu ? ' *' : '')));
      let g;
      if (o.secim || o.ait) {
        g = el('select');
        const secenekler = o.ait ? [['sahsi', 'Şahsi'], ...turden('sirket').map((s) => [s.id, gorunenAd(s)])] : o.secim.map((x) => [x, x]);
        for (const [v, ad] of secenekler) { const op = el('option', '', ad); op.value = v; g.appendChild(op); }
      } else if (o.cok) { g = el('textarea'); g.rows = 2; }
      else { g = el('input'); g.type = o.tur || 'text'; if (o.liste) g.setAttribute('list', o.liste); }
      g.id = 'hb-f-' + anahtar;
      g.autocomplete = 'off';
      if (o.sayi) g.inputMode = 'numeric';
      if (o.ipucu) g.placeholder = o.ipucu;
      if (o.iban) { g.placeholder = 'TR00 0000 0000 0000 0000 0000 00'; g.spellcheck = false; g.setAttribute('autocapitalize', 'characters'); }
      const mevcut = r ? r.alan[anahtar] : '';
      if (mevcut) g.value = o.iban ? ibanYaz(mevcut) : mevcut;
      lbl.appendChild(g);
      dugumler.push(lbl);
      if (o.iban) {
        const ipucu = el('p', 'tc-hint'); ipucu.id = 'hb-f-iban-ipucu'; dugumler.push(ipucu);
        const guncelle = () => {
          const v = ibanTemiz(g.value);
          const tam = v.startsWith('TR') ? v.length >= 26 : v.length >= 15;
          ipucu.textContent = !v ? '' : ibanGecerli(v) ? '✓ IBAN doğru görünüyor' : tam ? 'IBAN kontrolü tutmuyor, bir daha bak.' : `${v.length} karakter`;
          ipucu.className = 'tc-hint' + (!v ? '' : ibanGecerli(v) ? ' ok' : tam ? ' warn' : '');
          form.onay = '';
          $('hb-f-save').textContent = 'Kaydet';
        };
        g.addEventListener('input', guncelle);
        guncelle();
      }
    }
    $('hb-f-fields').replaceChildren(...dugumler);
    $('hb-f-ek').replaceChildren();
    for (const [k, v] of r ? r.ek : []) ekSatirEkle(k, v);
    $('dlg-hb-form').showModal();
    $('dlg-hb-form').scrollTop = 0;
  }
  async function kaydet(ev) {
    ev.preventDefault();
    if (!form || !api.acik()) return;
    const t = TURLER[form.tur], alan = {};
    for (const [anahtar, , o = {}] of t.alanlar) {
      if (o.baslik) continue;
      let v = $('hb-f-' + anahtar).value.trim();
      if (o.iban) v = ibanTemiz(v);
      if (v) alan[anahtar] = v;
    }
    const eksik = t.alanlar.find(([k, , o = {}]) => o.zorunlu && !alan[k]);
    if (eksik) { $('hb-f-err').textContent = `${eksik[1]} boş olamaz.`; $('hb-f-' + eksik[0]).focus(); return; }
    if (form.tur === 'iban' && !ibanGecerli(alan.iban) && form.onay !== alan.iban) {
      form.onay = alan.iban;
      $('hb-f-err').textContent = 'IBAN kontrolü tutmuyor. Doğruysa kaydetmek için bir kez daha bas.';
      $('hb-f-save').textContent = 'Yine de kaydet';
      return;
    }
    const ek = Array.from($('hb-f-ek').children).map((s) => Array.from(s.querySelectorAll('input')).map((i) => i.value.trim())).filter(([k, v]) => k && v);
    const id = form.id || 'hb-' + crypto.randomUUID();
    const baslik = `${t.ad}: ${(form.tur === 'sirket' ? alan.kisa || alan.ad : form.tur === 'iban' ? alan.banka || alan.ad : alan.ad)}`;
    $('dlg-hb-form').close();
    await api.yaz({ id, title: baslik, notes: JSON.stringify({ hb: 1, tur: form.tur, alan, ek }) });
    ciz();
    api.bildir('Kaydedildi');
  }
  async function sil() {
    if (!form || !form.id) return;
    const r = bul(form.id);
    if (!r || !confirm(`"${gorunenAd(r)}" silinsin mi?`)) return;
    $('dlg-hb-form').close();
    if ($('dlg-hb').open) $('dlg-hb').close();
    acikId = null;
    await api.sil(form.id);
    ciz();
    api.bildir('Silindi');
  }

  // ---------------------------------------------------------------- bağlantı
  function temizle() {
    acikId = null; form = null;
    for (const id of ['hb-root', 'hb-d-body', 'hb-d-share', 'hb-f-fields', 'hb-f-ek']) if ($(id)) $(id).replaceChildren();
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    $('hb-form').addEventListener('submit', kaydet);
    $('hb-f-delete').addEventListener('click', sil);
    $('hb-f-add-line').addEventListener('click', () => ekSatirEkle('', '').focus());
    $('hb-d-edit').addEventListener('click', () => { const r = acikId && bul(acikId); if (r) formAc(r.tur, r); });
    $('dlg-hb').addEventListener('close', () => { acikId = null; $('hb-d-body').replaceChildren(); $('hb-d-share').replaceChildren(); });
  }

  window.AnahtarHizli = Object.freeze({ baslat, ciz, temizle, ibanGecerli, paylasCubugu: (v, k) => paylasCubugu(v, k) });
})();
