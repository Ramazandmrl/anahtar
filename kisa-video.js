/* Anahtar · Kısa Hikâyeler video motoru
 * Görselleri yavaş kamera hareketiyle, anlatım sesini, fon müziğini ve altyazıyı bu cihazda tek videoda birleştirir:
 * tuval + Web Audio; MediaRecorder ile gerçek zamanlı kaydedilir. Hiçbir şey internete gönderilmez. */
'use strict';
window.AnahtarKisaVideo = (() => {
  const GECIS = 0.6;   // bölümler arası yumuşak geçiş (sn)
  const ES = 0.4;      // bölüm başında sesten önceki es (sn)
  const SERIF = '"Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';
  const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const SARI = '#ffd58a';

  const SesMotoru = () => window.AudioContext || window.webkitAudioContext;
  const destekli = () => typeof window.MediaRecorder === 'function' && typeof HTMLCanvasElement.prototype.captureStream === 'function' && !!SesMotoru();
  const sinirla = (x) => Math.min(1, Math.max(0, x));
  const yumusak = (x) => 0.5 - Math.cos(Math.PI * sinirla(x)) / 2;

  const sesCoz = (ses, ham) => new Promise((tamam, hata) => {
    const p = ses.decodeAudioData(ham, tamam, hata);
    if (p && p.catch) p.catch(hata);
  });

  /* görsel, videonun ihtiyacından büyükse küçültülür: telefonda bellek yetsin */
  async function resimHazirla(blob, en, boy) {
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, Math.max((en * 1.2) / bmp.width, (boy * 1.2) / bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k));
    c.height = Math.max(1, Math.round(bmp.height * k));
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return c;
  }

  // ---------------------------------------------------------------- yazıyı parçalara bölme
  const cumleBol = (m) => (String(m).replace(/\s+/g, ' ').match(/[^.!?…]+(?:[.!?…]+[”"’)]*|$)/g) || [String(m)]).map((s) => s.trim()).filter(Boolean);
  /* altyazı: cümle cümle; uzun cümle önce virgüllerden, gerekirse sözcüklerden bölünür */
  function altyazilar(metin, enCok = 84) {
    const cikti = [];
    for (const c of cumleBol(metin)) {
      if (c.length <= enCok) { cikti.push(c); continue; }
      let s = '';
      const ekle = (parca) => {
        if (s && `${s} ${parca}`.length > enCok) { cikti.push(s); s = ''; }
        s = s ? `${s} ${parca}` : parca;
      };
      for (const bolum of (c.match(/[^,;:—–]+[,;:—–]*/g) || [c]).map((x) => x.trim()).filter(Boolean)) {
        if (bolum.length <= enCok) ekle(bolum); else bolum.split(' ').forEach(ekle);
      }
      if (s) cikti.push(s);
    }
    return cikti;
  }
  /* şiir: kıta kıta; uzun kıtalar dört dizelik sayfalara ayrılır */
  function sayfalar(metin) {
    const cikti = [];
    for (const kita of String(metin).split(/\n\s*\n/)) {
      const s = kita.split('\n').map((x) => x.trim()).filter(Boolean);
      const adim = s.length <= 6 ? s.length : 4;
      for (let i = 0; i < s.length; i += adim) cikti.push(s.slice(i, i + adim));
    }
    return cikti;
  }
  /* parçaların ekranda kalma süresi yazının uzunluğuyla orantılıdır */
  function zamanla(liste, sure, yazi = (x) => x) {
    const agirlik = liste.map((x) => yazi(x).length + 6);
    const toplam = agirlik.reduce((a, c) => a + c, 0) || 1;
    let t = ES;
    return liste.map((x, i) => { const bas = t; t += (Math.max(1, sure) * agirlik[i]) / toplam; return { x, bas }; });
  }
  const siradaki = (liste, z) => { let s = liste[0] || null; for (const a of liste) if (z >= a.bas) s = a; return s; };

  // ---------------------------------------------------------------- ses düzeyi
  function tepe(buf) {
    let m = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i += 7) { const a = Math.abs(d[i]); if (a > m) m = a; }
    }
    return m;
  }
  const kazanc = (buf, hedef) => { const t = tepe(buf); return t > 0.001 ? Math.min(6, hedef / t) : 1; };

  function turSec(en, boy) {
    const adaylar = [en * boy > 2.5e6 ? 'video/mp4;codecs=avc1.640033,mp4a.40.2' : 'video/mp4;codecs=avc1.640028,mp4a.40.2',
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    return adaylar.find((t) => window.MediaRecorder.isTypeSupported(t)) || '';
  }
  const bitHizi = (en, boy) => (en * boy > 4e6 ? 24e6 : en * boy > 1.5e6 ? 9e6 : 5e6);

  async function uyandir(ses) {
    await Promise.race([ses.resume(), new Promise((r) => setTimeout(r, 1500))]);
    if (ses.state !== 'running') throw new Error('ses');
  }

  /**
   * o: { en, boy, renk, altyazi, filigran, muzik, genel: { ses, ilk } | null,
   *      parcalar: [{ tur: 'baslik' | 'sahne' | 'siir' | 'kunye', sure, gorsel, ses, … }] }
   */
  function kur(tuval, o) {
    const { en, boy } = o;
    if (tuval.width !== en) tuval.width = en;
    if (tuval.height !== boy) tuval.height = boy;
    const ct = tuval.getContext('2d', { alpha: false });
    const b = Math.min(en, boy) / 100; // yazı ölçeği
    let t = 0;
    const liste = o.parcalar.map((p) => {
      const q = { ...p, bas: t };
      t += p.sure;
      const konusma = p.ses ? p.ses.duration : p.sure - 2 * ES;
      if (p.tur === 'sahne') q.alt = zamanla(altyazilar(p.metin), konusma);
      if (p.tur === 'siir') q.alt = zamanla(sayfalar(p.metin), konusma, (x) => x.join(' '));
      return q;
    });
    const toplam = t;

    // ------------------------------------------------------------ yazı yardımcıları
    const font = (s) => `${s.italik ? 'italic ' : ''}${s.agirlik || 500} ${Math.round(s.boyut)}px ${s.aile || SANS}`;
    function satirla(metin, genislik) {
      const satirlar = [];
      let s = '';
      for (const soz of String(metin).split(/\s+/).filter(Boolean)) {
        const d = s ? `${s} ${soz}` : soz;
        if (s && ct.measureText(d).width > genislik) { satirlar.push(s); s = soz; } else s = d;
      }
      if (s) satirlar.push(s);
      return satirlar;
    }
    function olc(metin, stil, bosluk = 0) {
      ct.font = font(stil);
      const satirlar = satirla(metin, stil.genislik || en * 0.86);
      return { satirlar, stil, bosluk, yukseklik: satirlar.length * stil.boyut * (stil.aralik || 1.3) };
    }
    function yaz(k, y) {
      ct.font = font(k.stil);
      ct.fillStyle = k.stil.renk || '#fff';
      ct.textAlign = 'center';
      ct.textBaseline = 'middle';
      ct.shadowColor = 'rgba(0,0,0,.65)';
      ct.shadowBlur = b;
      const h = k.stil.boyut * (k.stil.aralik || 1.3);
      k.satirlar.forEach((s, i) => ct.fillText(s, en / 2, y + h * i + h / 2));
      ct.shadowBlur = 0;
      ct.shadowColor = 'transparent';
      return y + k.yukseklik;
    }
    const boyToplami = (bloklar) => bloklar.reduce((a, k) => a + k.yukseklik + k.bosluk, 0);
    function yigin(bloklar, merkez) {
      let y = merkez - boyToplami(bloklar) / 2;
      for (const k of bloklar) y = yaz(k, y + k.bosluk);
    }
    function yuvarlakKutu(x, y, g, h, r) {
      ct.beginPath();
      ct.moveTo(x + r, y);
      ct.arcTo(x + g, y, x + g, y + h, r);
      ct.arcTo(x + g, y + h, x, y + h, r);
      ct.arcTo(x, y + h, x, y, r);
      ct.arcTo(x, y, x + g, y, r);
      ct.closePath();
    }

    // ------------------------------------------------------------ arka plan
    function resim(img, kamera, oran) {
      const q = yumusak(oran) * 0.7 + sinirla(oran) * 0.3;
      let z = 1.02 + 0.03 * q, dx = 0, dy = 0;
      if (kamera === 'yak') z = 1.02 + 0.15 * q;
      else if (kamera === 'uzak') z = 1.17 - 0.15 * q;
      else if (kamera === 'sag') { z = 1.14; dx = q - 0.5; }
      else if (kamera === 'sol') { z = 1.14; dx = 0.5 - q; }
      else if (kamera === 'yukari') { z = 1.14; dy = 0.5 - q; }
      else if (kamera === 'asagi') { z = 1.14; dy = q - 0.5; }
      const taban = Math.max(en / img.width, boy / img.height) * z;
      const g = img.width * taban, h = img.height * taban, fx = g - en, fy = h - boy;
      ct.drawImage(img, -fx / 2 - dx * Math.min(fx, en * 0.3), -fy / 2 - dy * Math.min(fy, boy * 0.3), g, h);
    }
    /* görsel yoksa bölüm renginde, yavaşça süzülen bir ışık */
    function fon(oran) {
      const g = ct.createLinearGradient(0, 0, en, boy);
      g.addColorStop(0, o.renk || '#4a3568');
      g.addColorStop(1, '#120d1c');
      ct.fillStyle = g;
      ct.fillRect(0, 0, en, boy);
      const cx = en * (0.2 + 0.6 * oran), cy = boy * (0.32 + 0.08 * Math.sin(oran * 3));
      const l = ct.createRadialGradient(cx, cy, 0, cx, cy, Math.max(en, boy) * 0.45);
      l.addColorStop(0, 'rgba(255,214,150,.3)');
      l.addColorStop(1, 'rgba(255,214,150,0)');
      ct.fillStyle = l;
      ct.fillRect(0, 0, en, boy);
    }
    function zemin(gorsel, p, z, kamera, koyu) {
      const oran = p.sure ? z / p.sure : 0;
      if (gorsel) resim(gorsel, kamera, oran); else fon(oran);
      if (koyu) { ct.fillStyle = `rgba(14,10,22,${koyu})`; ct.fillRect(0, 0, en, boy); }
    }
    function filigran() {
      if (!o.filigran) return;
      ct.font = `600 ${Math.round(2.4 * b)}px ${SANS}`;
      ct.fillStyle = 'rgba(255,255,255,.8)';
      ct.textAlign = 'left';
      ct.textBaseline = 'top';
      ct.shadowColor = 'rgba(0,0,0,.7)';
      ct.shadowBlur = b;
      ct.fillText(o.filigran, 3.6 * b, 3.6 * b);
      ct.shadowBlur = 0;
      ct.shadowColor = 'transparent';
    }
    function altyaziCiz(metin) {
      const k = olc(metin, { boyut: 4.4 * b, agirlik: 600, genislik: en * 0.82, aralik: 1.35 });
      const g = Math.max(...k.satirlar.map((s) => ct.measureText(s).width)) + 5 * b;
      const h = k.yukseklik + 2.4 * b;
      const alt = boy > en ? boy * 0.8 : boy * 0.93; // dikey videoda uygulamaların alt yazı alanına binmesin
      yuvarlakKutu((en - g) / 2, alt - h, g, h, 2 * b);
      ct.fillStyle = 'rgba(10,7,16,.6)';
      ct.fill();
      yaz(k, alt - h + 1.2 * b);
    }

    // ------------------------------------------------------------ bölüm çizimleri
    const cizer = {
      baslik(p, z) {
        zemin(p.gorsel, p, z, 'yak', 0.56);
        yigin([
          olc(p.marka, { boyut: 5 * b, agirlik: 800, renk: SARI }),
          olc(p.edisyon, { boyut: 2.5 * b, agirlik: 600, renk: 'rgba(255,255,255,.86)' }, 1.2 * b),
          olc(p.baslik, { boyut: 9.4 * b, aile: SERIF, agirlik: 700, aralik: 1.15 }, 7 * b),
          olc(p.alt, { boyut: 3.9 * b, aile: SERIF, italik: true, renk: 'rgba(255,255,255,.93)' }, 2 * b),
          olc(p.anlatan, { boyut: 3 * b, agirlik: 600, renk: SARI }, 9 * b),
        ], boy * 0.48);
      },
      sahne(p, z) {
        zemin(p.gorsel, p, z, p.kamera, 0);
        if (!p.gorsel) {
          yigin([
            olc(String(p.no), { boyut: 15 * b, aile: SERIF, agirlik: 700, renk: 'rgba(255,255,255,.4)' }),
            olc(p.ad, { boyut: 7 * b, aile: SERIF, agirlik: 700 }),
          ], boy * 0.4);
        }
        filigran();
        const a = o.altyazi ? siradaki(p.alt, z) : null;
        if (a) altyaziCiz(a.x);
      },
      siir(p, z) {
        zemin(p.gorsel, p, z, 'sabit', 0.7);
        const sayfa = siradaki(p.alt, z), dizeler = sayfa ? sayfa.x : [];
        let olcek = 1, bloklar;
        do {
          bloklar = [olc(p.baslik, { boyut: 5 * b * olcek, aile: SERIF, agirlik: 700, renk: SARI })]
            .concat(dizeler.map((d, i) => olc(d, { boyut: 4.4 * b * olcek, aile: SERIF, italik: true, genislik: en * 0.88, aralik: 1.45 }, i ? 0 : 5 * b)));
          if (p.kim) bloklar.push(olc(p.kim, { boyut: 2.6 * b * olcek, renk: 'rgba(255,255,255,.82)' }, 5 * b));
          olcek *= 0.9;
        } while (boyToplami(bloklar) > boy * 0.72 && olcek > 0.45);
        yigin(bloklar, boy * 0.49);
        filigran();
      },
      kunye(p, z) {
        zemin(null, p, z, 'sabit', 0.42);
        const satirlar = String(p.metin).split('\n').filter((s) => s.trim());
        let olcek = 1, bloklar;
        do {
          bloklar = satirlar.map((s, i) => (i === 0
            ? olc(s, { boyut: 4.4 * b * olcek, aile: SERIF, agirlik: 700, renk: SARI })
            : olc(s, { boyut: 2.9 * b * olcek, renk: 'rgba(255,255,255,.93)' }, (i === 1 ? 3 : 0.9) * b * olcek)));
          olcek *= 0.9;
        } while (boyToplami(bloklar) > boy * 0.86 && olcek > 0.4);
        yigin(bloklar, boy / 2);
      },
    };
    const bolum = (i, z) => cizer[liste[i].tur](liste[i], z);
    function ciz(zaman) {
      const z = Math.min(Math.max(zaman, 0), toplam - 0.01);
      let i = liste.length - 1;
      while (i > 0 && liste[i].bas > z) i--;
      const ic = z - liste[i].bas;
      if (i > 0 && ic < GECIS) {
        bolum(i - 1, liste[i - 1].sure);
        ct.save();
        ct.globalAlpha = ic / GECIS;
        bolum(i, ic);
        ct.restore();
      } else bolum(i, ic);
      const kara = z < 0.7 ? 1 - z / 0.7 : z > toplam - 1.2 ? (z - toplam + 1.2) / 1.2 : 0;
      if (kara > 0) { ct.fillStyle = `rgba(0,0,0,${sinirla(kara)})`; ct.fillRect(0, 0, en, boy); }
    }

    // ------------------------------------------------------------ oynatma ve kayıt
    let calisan = null;
    const durdur = () => { if (calisan) calisan(); };
    /** Önizler (kayit: false) ya da videoyu kaydeder. Durdurulursa null döner. */
    async function oynat({ ses, kayit = false, ilerleme, canli }) {
      await uyandir(ses);
      const ana = ses.createGain();
      ana.connect(ses.destination);
      const parcalar = [], kaynaklar = [];
      let kayitci = null, akis = null;
      ciz(0);
      if (kayit) {
        const hedef = ses.createMediaStreamDestination();
        ana.connect(hedef);
        akis = tuval.captureStream(30);
        const tur = turSec(en, boy);
        const ayar = { videoBitsPerSecond: bitHizi(en, boy), audioBitsPerSecond: 160000 };
        if (tur) ayar.mimeType = tur;
        kayitci = new MediaRecorder(new MediaStream([...akis.getVideoTracks(), ...hedef.stream.getAudioTracks()]), ayar);
        kayitci.ondataavailable = (ev) => { if (ev.data && ev.data.size) parcalar.push(ev.data); };
        kayitci.start(1000);
      }
      const t0 = ses.currentTime + 0.15;
      function cal(buf, bas, duzey) {
        const k = ses.createBufferSource(), g = ses.createGain();
        k.buffer = buf;
        g.gain.value = duzey;
        k.connect(g);
        g.connect(ana);
        k.start(t0 + bas);
        kaynaklar.push(k);
        return { k, g };
      }
      for (const p of liste) if (p.ses) cal(p.ses, p.bas + ES, kazanc(p.ses, 0.85));
      if (o.genel) cal(o.genel.ses, liste[o.genel.ilk].bas + ES, kazanc(o.genel.ses, 0.85));
      if (o.muzik) {
        const konusma = !!o.genel || liste.some((p) => p.ses);
        const duzey = kazanc(o.muzik, 0.85) * (konusma ? 0.17 : 0.65);
        const { k, g } = cal(o.muzik, 0, 0);
        k.loop = true;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(duzey, t0 + 1.4);
        g.gain.setValueAtTime(duzey, t0 + Math.max(1.5, toplam - 2.8));
        g.gain.linearRampToValueAtTime(0.0001, t0 + toplam);
      }
      return new Promise((tamam, hata) => {
        let bitti = false, kare = 0, sonCizim = -1, sonBildirim = -1, nabiz = 0, kapanis = 0;
        function bitir(iptal, sorun) {
          if (bitti) return;
          bitti = true;
          cancelAnimationFrame(kare);
          clearInterval(nabiz);
          clearTimeout(kapanis);
          document.removeEventListener('visibilitychange', gorunum);
          for (const k of kaynaklar) { try { k.stop(); } catch { /* zaten durmuş */ } }
          const kapat = () => {
            ana.disconnect();
            if (akis) akis.getTracks().forEach((x) => x.stop());
            calisan = null;
            if (sorun) hata(sorun);
            else if (iptal || !kayitci) tamam(null);
            else {
              const blob = new Blob(parcalar, { type: kayitci.mimeType || 'video/mp4' });
              if (blob.size) tamam({ blob, sure: toplam }); else hata(new Error('kayit'));
            }
          };
          if (kayitci && kayitci.state !== 'inactive') { kayitci.onstop = kapat; kayitci.stop(); } else kapat();
        }
        function don() {
          if (bitti) return;
          const z = ses.currentTime - t0;
          if (z >= toplam) {
            ciz(toplam);
            if (ilerleme) ilerleme(toplam, toplam);
            kapanis = setTimeout(() => bitir(false), 300);
            return;
          }
          if (sonCizim < 0 || z - sonCizim >= 1 / 32) { ciz(z); sonCizim = z; }
          if (ilerleme && z - sonBildirim >= 0.25) { ilerleme(Math.max(0, z), toplam); sonBildirim = z; }
          kare = requestAnimationFrame(don);
        }
        /* sayfa arka plana geçerse ses ve kayıt bekler, dönünce kaldığı yerden sürer */
        function gorunum() {
          if (bitti) return;
          cancelAnimationFrame(kare);
          if (document.visibilityState === 'hidden') {
            if (kayitci && kayitci.state === 'recording') kayitci.pause();
            ses.suspend();
            return;
          }
          ses.resume().then(() => {
            if (bitti) return;
            if (kayitci && kayitci.state === 'paused') kayitci.resume();
            kare = requestAnimationFrame(don);
          }).catch(() => bitir(true, new Error('ses')));
        }
        calisan = () => bitir(true);
        if (kayitci) kayitci.onerror = () => bitir(true, new Error('kayit'));
        nabiz = setInterval(() => { if (canli && document.visibilityState !== 'hidden') canli(); }, 5000);
        document.addEventListener('visibilitychange', gorunum);
        if (document.visibilityState === 'hidden') gorunum(); else kare = requestAnimationFrame(don);
      });
    }

    return Object.freeze({ toplam, ciz, oynat, durdur });
  }

  return Object.freeze({ destekli, kur, resimHazirla, sesCoz, cumleBol });
})();
