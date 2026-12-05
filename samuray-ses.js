/*
 * RaDe · Beyaz At’ın Yolu: ses motoru
 * Anlatım, ezgi, doğa ve efekt kayıtları "ses/samuray/" klasöründen çalınır (ElevenLabs ile üretildi).
 * Bir kayıt açılamazsa (ilk dinlemede internet yoksa) yerine cihazda üretilen ses çalar: koto teli (Karplus-Strong),
 * şakuhaçi, taiko, tapınak çanı, kılıç, at ve doğa sesleri. Ses bağlamını oynatıcı açıp kapatır.
 */
'use strict';
window.AnahtarSamuraySes = (() => {
  const KOK = 'ses/samuray/';
  /* hazır kayıtlar: [dosya, ses çarpanı, gecikme (sn), en çok süre (sn)] · çarpanlar ölçülen düzeye göre */
  const EFEKT_KAYDI = {
    vurus: [['e-davul', 0.7]],
    giris: [['e-davul', 0.62], ['e-can', 0.85, 0.12]],
    zil: [['e-can', 0.72]],
    kilic: [['e-kilic', 0.52]],
    kisne: [['e-kisne', 1.35]],
    kisneKisa: [['e-kisne', 0.95, 0, 1.25]],
    pofur: [['e-pofur', 1.8]],
    gok: [['e-gok', 0.62]],
  };
  const EZGI_KAYDI = { yol: ['m-yol', 0.55], gerilim: ['m-gerilim', 0.62], zafer: ['m-zafer', 0.42], huzur: ['m-huzur', 1], son: ['m-huzur', 0.95] };
  const ORTAM_KAYDI = { 'o-orman': 2.4, 'o-yagmur': 2.1, 'o-gece': 3.1, 'o-su': 0.5, 'o-kar': 1.1 };
  const NAL = 3.1;
  const ortamDosyasi = (sahne, hava) => (hava === 'yagmur' ? 'o-yagmur' : hava === 'kar' ? 'o-kar'
    : sahne === 'sahil' || sahne === 'kopru' ? 'o-su' : sahne === 'gece' || hava === 'atesbocegi' ? 'o-gece' : sahne === 'gol' ? 'o-su' : 'o-orman');
  const DIZI = { in: [0, 1, 5, 7, 8], yo: [0, 2, 5, 7, 9] }; // iki beş sesli Japon dizisi (re üzerinden)
  const nota = (dizi, d) => 146.83 * 2 ** ((Math.floor(d / 5) * 12 + DIZI[dizi][((d % 5) + 5) % 5]) / 12);
  const HIZ = { yol: 76, huzur: 62, gerilim: 88, zafer: 96, son: 54 };
  /* ölçü dört vuruştur · tel ve bas: [vuruş, derece, güç, büküm] · davul: [vuruş, güç] · ney: [vuruş, derece, uzunluk] */
  const EZGI = {
    yol: {
      dizi: 'in',
      tel: [
        [[0, 5, 0.9], [1, 7, 0.65], [1.5, 8, 0.55], [2, 7, 0.75], [3, 5, 0.55]],
        [[0, 8, 0.85], [0.5, 10, 0.55], [1, 9, 0.55], [2, 8, 0.7], [3, 7, 0.5], [3.5, 5, 0.45]],
        [[0, 3, 0.8], [1, 5, 0.6], [2, 7, 0.65], [2.5, 8, 0.5], [3, 10, 0.75, 1.06]],
        [[0, 5, 0.85], [2, 3, 0.55], [3, 2, 0.45]],
      ],
      bas: [[0, -5, 0.8], [2, -2, 0.45]],
      davul: (o) => (o % 2 === 0 ? [[0, 0.24]] : [[3.5, 0.11]]),
      ney: (o) => (o % 8 === 4 ? [[0, 10, 2.4], [2.6, 9, 1.3]] : o % 8 === 5 ? [[0, 8, 3]] : o % 8 === 0 && o ? [[1, 12, 1], [2, 10, 2]] : null),
    },
    huzur: {
      dizi: 'yo',
      tel: [
        [[0, 5, 0.62], [2.5, 8, 0.4]],
        [[0, 7, 0.58], [1.5, 9, 0.4], [3, 10, 0.34]],
        [[0, 3, 0.55], [2, 5, 0.42]],
        [[1, 8, 0.48], [3, 7, 0.38]],
      ],
      bas: [[0, -5, 0.45]],
      davul: () => [],
      ney: (o) => (o % 4 === 0 ? [[0.5, 8, 1.6], [2.2, 7, 0.8], [3, 5, 2]] : o % 4 === 2 ? [[1, 10, 2.4]] : null),
    },
    gerilim: {
      dizi: 'in',
      tel: [
        [[1, 6, 0.42], [1.25, 6, 0.36], [1.5, 6, 0.48], [3, 8, 0.36]],
        [[0, 11, 0.34], [2, 10, 0.3], [2.25, 10, 0.36], [2.5, 10, 0.44, 1.07]],
        [[1, 6, 0.44], [3, 5, 0.4], [3.5, 6, 0.3]],
      ],
      bas: [],
      davul: (o) => (o % 4 === 3 ? [[0, 0.6], [0.42, 0.34], [2, 0.6], [2.42, 0.34], [3, 0.3], [3.25, 0.38], [3.5, 0.46], [3.75, 0.56]] : [[0, 0.6], [0.42, 0.34], [2, 0.6], [2.42, 0.34]]),
      ney: (o) => (o % 4 === 1 ? [[0, 11, 2.6]] : null),
    },
    zafer: {
      dizi: 'yo',
      tel: [
        [[0, 5, 0.75], [0.25, 7, 0.6], [0.5, 8, 0.65], [0.75, 9, 0.65], [1, 10, 0.9], [2, 12, 0.7], [3, 10, 0.55]],
        [[0, 9, 0.7], [1, 10, 0.65], [1.5, 12, 0.6], [2, 13, 0.8, 1.05], [3, 12, 0.55], [3.5, 10, 0.5]],
        [[0, 8, 0.7], [0.5, 10, 0.6], [1, 12, 0.75], [2, 10, 0.6], [3, 8, 0.5]],
      ],
      bas: [[0, -5, 0.7], [1, -2, 0.35], [2, 0, 0.5], [3, -2, 0.35]],
      davul: (o) => (o % 2 ? [[0, 0.45], [2.5, 0.22], [3, 0.32]] : [[0, 0.52]]),
      ney: (o) => (o % 4 === 1 ? [[0, 12, 1.4], [1.5, 13, 2.2]] : o % 4 === 3 ? [[0, 10, 3]] : null),
    },
    son: {
      dizi: 'yo',
      tel: [
        [[0, 5, 0.55], [0.18, 8, 0.45], [0.36, 10, 0.4]],
        [[2, 7, 0.35]],
        [[0, 3, 0.5], [0.2, 7, 0.4], [0.4, 9, 0.35]],
        [[1, 5, 0.3]],
      ],
      bas: [[0, -5, 0.42]],
      davul: () => [],
      ney: (o) => (o % 4 === 0 ? [[1, 10, 2.6]] : o % 4 === 1 ? [[0.2, 9, 1.5], [1.9, 8, 2]] : o % 4 === 3 ? [[0, 7, 1.2], [1.4, 5, 2.6]] : null),
    },
  };
  /* mırıltı: Türkçe ünlülerin iki ana rezonansı ve kişinin ses perdesi */
  const UNLU = { a: [800, 1250], e: [520, 1850], ı: [380, 1450], i: [310, 2250], o: [520, 950], ö: [440, 1550], u: [350, 820], ü: [320, 1750] };
  const PERDE = { ren: 108, kesis: 122, cocuk: 390, ihtiyar: 98, balikci: 240, cayci: 285, savasci: 175, tilki: 470, turna: 560, yolcular: 142, geyik: 520, kirpi: 640 };

  function kur(ctx, ezgiAcik = true) {
    const sr = ctx.sampleRate;
    const sikistir = ctx.createDynamicsCompressor();
    sikistir.threshold.value = -16; sikistir.knee.value = 22; sikistir.ratio.value = 4; sikistir.attack.value = 0.004; sikistir.release.value = 0.25;
    sikistir.connect(ctx.destination);
    const ana = ctx.createGain();
    ana.gain.value = ezgiAcik ? 0.82 : 0;
    ana.connect(sikistir);

    const gurultu = ctx.createBuffer(1, sr * 3, sr);
    { const v = gurultu.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1; }

    /* salon yankısı: yumuşayarak sönen gürültüden dürtü yanıtı */
    const yanki = ctx.createConvolver();
    {
      const n = Math.floor(sr * 2.6), b = ctx.createBuffer(2, n, sr);
      for (let k = 0; k < 2; k++) {
        const v = b.getChannelData(k);
        let y = 0;
        for (let i = 0; i < n; i++) { y += 0.4 * (Math.random() * 2 - 1 - y); v[i] = y * (1 - i / n) ** 3.1 * Math.min(1, i / (sr * 0.014)); }
      }
      yanki.buffer = b;
    }
    const yankiCikis = ctx.createGain();
    yankiCikis.gain.value = 0.72;
    yanki.connect(yankiCikis).connect(ana);
    /* ses yolu: kuru hâli ana çıkışa, bir kısmı salona */
    function yol(guc, salon) {
      const g = ctx.createGain();
      g.gain.value = guc;
      g.connect(ana);
      if (salon) { const s = ctx.createGain(); s.gain.value = salon; g.connect(s); s.connect(yanki); }
      return g;
    }
    const efektYolu = yol(0.9, 0.3), ortamYolu = yol(0.6, 0.1), sozYolu = yol(0.85, 0.14), ezgiYolu = yol(0.92, 0.6);
    /* hazır kayıtlar kendi yankısıyla gelir; anlatım ana kısıcıdan ayrı durur, ezgi kapatılsa da duyulur */
    const kayitEfekt = yol(1, 0), kayitOrtam = yol(1, 0), kayitEzgi = yol(1, 0);
    const anlatimYolu = ctx.createGain();
    anlatimYolu.connect(sikistir);

    /* ---------------- kayıtlar: dosya bir kez indirilip çözülür */
    const kayitlar = new Map(); // ad → { ses, yok }
    function kayit(ad) {
      let k = kayitlar.get(ad);
      if (k) return k;
      k = { ses: null, yok: false };
      kayitlar.set(ad, k);
      fetch(`${KOK}${ad}.mp3`)
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
        .then((b) => new Promise((tamam, hata) => { const p = ctx.decodeAudioData(b, tamam, hata); if (p) p.catch(() => {}); }))
        .then((ses) => { k.ses = ses; }, () => { k.yok = true; });
      return k;
    }
    let bekleyenler = [];
    /* kayıtlar hazırsa çalar; biri açılamazsa ya da zamanında gelmezse yedeği çalar */
    function bekle(liste, enGec, calar, yedek) {
      const sinir = ctx.currentTime + enGec;
      const bak = () => {
        if (liste.every((k) => k.ses)) calar();
        else if (liste.some((k) => k.yok) || ctx.currentTime > sinir) yedek();
        else return false;
        return true;
      };
      if (!bak()) bekleyenler.push(bak);
    }
    function tekSes(ses, hedef, guc, t, sure = 0) {
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = ses;
      g.gain.setValueAtTime(guc, t);
      k.connect(g).connect(hedef);
      k.start(t);
      if (sure && sure < ses.duration) {
        g.gain.setValueAtTime(guc, t + sure - 0.35);
        g.gain.linearRampToValueAtTime(0.0001, t + sure);
        k.stop(t + sure + 0.02);
      }
    }
    /* döngü: ek yeri duyulmasın diye her turun başı, öncekinin sonuyla üst üste bindirilir */
    function dongu(ses, hedef, guc, t, giris = 0.9) {
      const cikis = ctx.createGain(), bindirme = Math.min(1.1, ses.duration * 0.12), kaynaklar = new Set();
      cikis.gain.setValueAtTime(0.0001, t);
      cikis.gain.linearRampToValueAtTime(guc, t + giris);
      cikis.connect(hedef);
      let sonraki = t;
      return {
        cikis,
        planla(kadar) {
          while (sonraki < kadar) {
            const k = ctx.createBufferSource(), g = ctx.createGain(), bas = Math.max(sonraki, ctx.currentTime);
            k.buffer = ses;
            g.gain.setValueAtTime(0.0001, bas);
            g.gain.linearRampToValueAtTime(1, bas + bindirme);
            g.gain.setValueAtTime(1, bas + ses.duration - bindirme);
            g.gain.linearRampToValueAtTime(0.0001, bas + ses.duration);
            k.connect(g).connect(cikis);
            k.start(bas);
            kaynaklar.add(k);
            k.onended = () => kaynaklar.delete(k);
            sonraki = bas + ses.duration - bindirme;
          }
        },
        bitir(t1) {
          sonraki = Infinity;
          cikis.gain.cancelScheduledValues(t1);
          cikis.gain.setTargetAtTime(0.0001, t1, 0.3);
          for (const k of kaynaklar) { try { k.stop(t1 + 1.6); } catch { /* bitmiş */ } }
        },
      };
    }

    function zarf(g, t, guc, atak, sure) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, guc), t + atak);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(atak + 0.01, sure));
    }
    function ton(t, { f, son = f, sure = 0.2, tur = 'sine', guc = 0.1, atak = 0.008, hedef = efektYolu }) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tur;
      o.frequency.setValueAtTime(f, t);
      if (son !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, son), t + sure);
      zarf(g, t, guc, atak, sure);
      o.connect(g).connect(hedef);
      o.start(t); o.stop(t + sure + 0.05);
    }
    function hisirti(t, { f, q = 1, tip = 'bandpass', guc = 0.1, sure = 0.2, atak = 0.006, son = 0, hedef = efektYolu }) {
      const k = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
      k.buffer = gurultu; k.loop = true;
      b.type = tip; b.Q.value = q;
      b.frequency.setValueAtTime(f, t);
      if (son) b.frequency.exponentialRampToValueAtTime(son, t + sure);
      zarf(g, t, guc, atak, sure);
      k.connect(b).connect(g).connect(hedef);
      k.start(t, Math.random() * 2.5); k.stop(t + sure + 0.05);
    }

    /* ---------------- çalgılar */
    const teller = new Map();
    /* koto teli: gürültüyle uyarılan, her turda biraz yumuşayan halka (Karplus-Strong) */
    function telTampon(f) {
      const kimlik = Math.round(f * 10);
      let b = teller.get(kimlik);
      if (b) return b;
      const N = Math.max(2, Math.round(sr / f - 0.5)), n = Math.floor(sr * 2.4), ham = new Float32Array(N), halka = new Float32Array(N);
      let y = 0;
      for (let i = 0; i < N; i++) { y += 0.7 * (Math.random() * 2 - 1 - y); ham[i] = y; }
      const cek = Math.max(1, Math.round(N * 0.16)); // tel köprüye yakın çekilir: parlak, genizli ton
      let orta = 0;
      for (let i = 0; i < N; i++) { halka[i] = ham[i] - ham[(i + cek) % N]; orta += halka[i]; }
      orta /= N;
      for (let i = 0; i < N; i++) halka[i] -= orta;
      b = ctx.createBuffer(1, n, sr);
      const v = b.getChannelData(0), kayip = 0.001 ** (1 / (f * 2.8));
      let j = 0, tepe = 0.01;
      for (let i = 0; i < n; i++) {
        const a = halka[j];
        v[i] = a;
        halka[j] = kayip * 0.5 * (a + halka[j + 1 === N ? 0 : j + 1]);
        if (++j === N) j = 0;
        if (Math.abs(a) > tepe) tepe = Math.abs(a);
      }
      for (let i = 0; i < n; i++) v[i] = (v[i] / tepe) * Math.min(1, (n - i) / (sr * 0.2));
      teller.set(kimlik, b);
      return b;
    }
    function tel(t, f, guc = 0.5, hedef = ezgiYolu, bukum = 0) {
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = telTampon(f);
      if (bukum) { k.playbackRate.setValueAtTime(1, t + 0.14); k.playbackRate.linearRampToValueAtTime(bukum, t + 0.34); k.playbackRate.linearRampToValueAtTime(1, t + 0.72); }
      g.gain.value = guc * 0.42;
      k.connect(g).connect(hedef);
      k.start(t);
    }
    /* şakuhaçi: alttan kayarak giren, sonradan titreyen ses ve nefes */
    function ney(t, f, sure, guc = 0.5, hedef = ezgiYolu) {
      const g = ctx.createGain(), lfo = ctx.createOscillator(), derin = ctx.createGain(), bitis = t + sure + 0.45;
      lfo.frequency.value = 4.7;
      derin.gain.setValueAtTime(0, t);
      derin.gain.linearRampToValueAtTime(f * 0.019, t + Math.min(sure, 1.3));
      lfo.connect(derin);
      for (const [kat, tur, pay] of [[1, 'sine', 1], [1.002, 'triangle', 0.3], [2.004, 'sine', 0.12]]) {
        const o = ctx.createOscillator(), p = ctx.createGain();
        o.type = tur;
        o.frequency.setValueAtTime(f * kat * 0.94, t);
        o.frequency.exponentialRampToValueAtTime(f * kat, t + 0.24);
        p.gain.value = pay;
        derin.connect(o.frequency);
        o.connect(p).connect(g);
        o.start(t); o.stop(bitis);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(guc * 0.17, t + 0.2);
      g.gain.setValueAtTime(guc * 0.17, t + Math.max(0.2, sure * 0.7));
      g.gain.exponentialRampToValueAtTime(0.0001, bitis - 0.02);
      g.connect(hedef);
      lfo.start(t); lfo.stop(bitis);
      hisirti(t, { f: f * 1.005, q: 28, guc: guc * 0.55, sure: sure + 0.35, atak: 0.14, hedef });
      hisirti(t, { f: 2900, q: 0.8, guc: guc * 0.05, sure: 0.22, hedef });
    }
    function davul(t, guc = 0.8, hedef = efektYolu) {
      ton(t, { f: 128, son: 44, sure: 1.1, guc: guc * 0.75, atak: 0.004, hedef });
      ton(t, { f: 86, son: 58, sure: 0.55, tur: 'triangle', guc: guc * 0.28, hedef });
      hisirti(t, { f: 260, tip: 'lowpass', q: 0.7, guc: guc * 0.55, sure: 0.18, hedef });
      hisirti(t, { f: 2300, q: 1.1, guc: guc * 0.09, sure: 0.035, hedef });
    }
    function can(t, guc = 0.8, f = 116) {
      for (const [kat, pay, sure] of [[1, 1, 7], [1.007, 0.65, 6.2], [2.02, 0.5, 4.6], [2.45, 0.36, 3.6], [3.01, 0.26, 2.9], [4.12, 0.15, 1.9], [5.47, 0.09, 1.3]]) ton(t, { f: f * kat, sure, guc: guc * 0.19 * pay });
      hisirti(t, { f: 620, q: 0.9, guc: guc * 0.22, sure: 0.08 });
    }
    function zil(t, guc = 0.6) {
      for (const [f, pay, sure] of [[880, 1, 2.8], [883.4, 0.6, 2.4], [2426, 0.34, 1.5], [4753, 0.15, 0.7]]) ton(t, { f, sure, guc: guc * 0.12 * pay, atak: 0.003 });
    }
    function kilic(t, guc = 0.8) {
      hisirti(t, { f: 3200, son: 9800, q: 2.6, guc: guc * 0.36, sure: 0.34, atak: 0.05 });
      for (const [f, pay, sure] of [[3140, 1, 0.95], [4710, 0.7, 0.75], [6420, 0.45, 0.55], [8070, 0.25, 0.4]]) ton(t + 0.07, { f, son: f * 1.018, sure, guc: guc * 0.065 * pay, atak: 0.004 });
    }
    function kisne(t, guc = 0.8, boy = 1.15) {
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), derin = ctx.createGain(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(640, t);
      o.frequency.linearRampToValueAtTime(1020, t + boy * 0.12);
      o.frequency.exponentialRampToValueAtTime(320, t + boy);
      lfo.frequency.setValueAtTime(9, t); lfo.frequency.linearRampToValueAtTime(14, t + boy);
      derin.gain.setValueAtTime(30, t); derin.gain.linearRampToValueAtTime(95, t + boy);
      lfo.connect(derin).connect(o.frequency);
      for (const [f, q, pay] of [[980, 4.5, 1], [2350, 6, 0.7], [3500, 8, 0.25]]) {
        const b = ctx.createBiquadFilter(), p = ctx.createGain();
        b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; p.gain.value = pay;
        o.connect(b).connect(p).connect(g);
      }
      zarf(g, t, guc * 0.44, 0.06, boy);
      g.connect(efektYolu);
      o.start(t); lfo.start(t); o.stop(t + boy + 0.05); lfo.stop(t + boy + 0.05);
      hisirti(t, { f: 1500, q: 1.1, guc: guc * 0.1, sure: boy * 0.9, atak: 0.08 });
    }
    function pofur(t, guc = 0.7) {
      const k = ctx.createBufferSource(), b = ctx.createBiquadFilter(), titre = ctx.createGain(), lfo = ctx.createOscillator(), derin = ctx.createGain(), g = ctx.createGain();
      k.buffer = gurultu; b.type = 'lowpass'; b.frequency.value = 760;
      titre.gain.value = 0.55; lfo.type = 'square'; lfo.frequency.value = 23; derin.gain.value = 0.45;
      lfo.connect(derin).connect(titre.gain);
      zarf(g, t, guc * 0.6, 0.03, 0.55);
      k.connect(b).connect(titre).connect(g).connect(efektYolu);
      k.start(t); lfo.start(t); k.stop(t + 0.6); lfo.stop(t + 0.6);
    }
    function uretilenNal(guc, t = ctx.currentTime + 0.01) {
      hisirti(t, { f: 720 + Math.random() * 160, q: 5, guc: guc * 0.55, sure: 0.075 });
      ton(t, { f: 175, son: 84, sure: 0.07, guc: guc * 0.32 });
    }
    /* nal kaydı yürüyüş sürdükçe döner; adımlar kesilince söner */
    let nalDongu = null, nalSonu = 0;
    function nal(guc = 0.25) {
      const k = kayit('e-nal');
      if (!k.ses) { uretilenNal(guc); return; }
      const t = ctx.currentTime;
      if (!nalDongu) nalDongu = dongu(k.ses, kayitEfekt, NAL, t, 0.12);
      const g = nalDongu.cikis.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(NAL, t, 0.07);
      g.setTargetAtTime(0.0001, t + 0.6, 0.12);
      nalSonu = t + 1.3;
    }
    function gok(t, guc = 0.8) {
      hisirti(t, { f: 180, tip: 'lowpass', q: 0.8, guc: guc * 0.9, sure: 2.8, atak: 0.12, son: 60 });
      hisirti(t, { f: 900, q: 0.6, guc: guc * 0.2, sure: 0.5, atak: 0.02 });
    }

    function uretilenEfekt(ad, t = ctx.currentTime + 0.02) {
      if (ad === 'vurus') { davul(t, 0.95); davul(t + 0.34, 0.6); }
      else if (ad === 'giris') { davul(t, 1); can(t + 0.05, 0.75); ney(t + 0.4, nota('in', 10), 1.4, 0.55, efektYolu); davul(t + 1.55, 0.45); tel(t + 2, nota('in', 5), 0.8, efektYolu); }
      else if (ad === 'secim') { for (const [g, d] of [[0, 8], [0.09, 10], [0.18, 12]]) tel(t + g, nota('yo', d), 0.8, efektYolu); davul(t, 0.8); }
      else if (ad === 'kilic') kilic(t);
      else if (ad === 'kisne') kisne(t);
      else if (ad === 'kisneKisa') kisne(t, 0.55, 0.62);
      else if (ad === 'pofur') pofur(t);
      else if (ad === 'zil') zil(t);
      else if (ad === 'gok') gok(t);
    }
    function efekt(ad) {
      const parcalar = EFEKT_KAYDI[ad];
      if (!parcalar) { uretilenEfekt(ad); return; } // seçim sesi hep koto ile
      const liste = parcalar.map(([dosya]) => kayit(dosya));
      bekle(liste, 0.5,
        () => parcalar.forEach(([, guc, gecikme = 0, sure = 0], i) => tekSes(liste[i].ses, kayitEfekt, guc, ctx.currentTime + 0.02 + gecikme, sure)),
        () => uretilenEfekt(ad));
    }

    let sonUnlu = 'a';
    function soz(kim, harf, t = ctx.currentTime + 0.005) {
      const h = harf.toLocaleLowerCase('tr-TR');
      if (UNLU[h]) sonUnlu = h;
      const [f1, f2] = UNLU[sonUnlu], p = PERDE[kim] || 180, ince = p > 220 ? 1.25 : 1;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(p * (0.95 + Math.random() * 0.1), t);
      o.frequency.linearRampToValueAtTime(p * (0.9 + Math.random() * 0.2), t + 0.09);
      for (const [f, q, pay] of [[f1 * ince, 5.5, 1], [f2 * ince, 8, 0.5]]) {
        const b = ctx.createBiquadFilter(), n = ctx.createGain();
        b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; n.gain.value = pay;
        o.connect(b).connect(n).connect(g);
      }
      zarf(g, t, 0.22, 0.014, 0.095);
      g.connect(sozYolu);
      o.start(t); o.stop(t + 0.14);
    }

    /* ---------------- ezgi: sahnenin duygusuna göre */
    let mod = '', modYolu = null, zeminler = [], olcu = 0, sonraki = 0;
    /* gerilim uğultusu: yan yana iki pes ses ve yarım ses üstü */
    function zemin(t, hedef) {
      const b = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), derin = ctx.createGain(), kaynaklar = [lfo];
      b.type = 'lowpass'; b.frequency.value = 250; b.Q.value = 3;
      lfo.frequency.value = 0.19; derin.gain.value = 120; lfo.connect(derin).connect(b.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 1.8);
      b.connect(g).connect(hedef);
      for (const [f, pay] of [[73.42, 1], [73.95, 1], [77.78, 0.35]]) {
        const o = ctx.createOscillator(), p = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = f; p.gain.value = pay;
        o.connect(p).connect(b); kaynaklar.push(o);
      }
      for (const o of kaynaklar) o.start(t);
      return kaynaklar;
    }
    let ezgiDongu = null, ezgiSirasi = 0;
    function uretilenEzgi() {
      const t = ctx.currentTime;
      modYolu = ctx.createGain();
      modYolu.gain.setValueAtTime(0.0001, t);
      modYolu.gain.linearRampToValueAtTime(1, t + 0.45);
      modYolu.connect(ezgiYolu);
      olcu = 0; sonraki = t + 0.08;
      if (mod === 'gerilim') zeminler = zemin(t, modYolu);
    }
    function muzik(yeni, t = ctx.currentTime) {
      if ((yeni || '') === mod) return;
      if (modYolu) {
        modYolu.gain.cancelScheduledValues(t);
        modYolu.gain.setTargetAtTime(0.0001, t, 0.25);
        for (const o of zeminler) o.stop(t + 1.4);
        zeminler = [];
      }
      if (ezgiDongu) { ezgiDongu.bitir(t); ezgiDongu = null; }
      mod = EZGI[yeni] ? yeni : '';
      modYolu = null;
      const sira = ++ezgiSirasi;
      if (!mod) return;
      if (mod === 'son') efekt('zil');
      const [dosya, guc] = EZGI_KAYDI[mod], k = kayit(dosya);
      bekle([k], 4, () => { if (sira === ezgiSirasi) ezgiDongu = dongu(k.ses, kayitEzgi, guc, ctx.currentTime + 0.02); }, () => { if (sira === ezgiSirasi) uretilenEzgi(); });
    }

    /* ---------------- doğa: rüzgâr, yağmur, su, böcek, kuş */
    let dongular = [], olaylar = {};
    function akis(t, filtreler, guc, salinim) {
      const k = ctx.createBufferSource(), g = ctx.createGain(), cikis = ctx.createGain(), kaynaklar = [k];
      k.buffer = gurultu; k.loop = true;
      let son = k;
      const suzgecler = filtreler.map(([tip, f, q]) => { const b = ctx.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q; son.connect(b); son = b; return b; });
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(guc, t + 1.1);
      son.connect(g).connect(cikis).connect(ortamYolu);
      for (const [neye, hiz, derinlik] of salinim) {
        const lfo = ctx.createOscillator(), d = ctx.createGain();
        lfo.frequency.value = hiz; d.gain.value = derinlik;
        lfo.connect(d).connect(neye === 'f' ? suzgecler[0].frequency : g.gain);
        lfo.start(t); kaynaklar.push(lfo);
      }
      k.start(t, Math.random() * 2);
      return { cikis, kaynaklar };
    }
    let ortamAdi = '', ortamDongu = null, ortamSirasi = 0;
    function ortam(sahne, hava, t = ctx.currentTime) {
      const dosya = ortamDosyasi(sahne, hava);
      if (dosya === ortamAdi) return;
      ortamAdi = dosya;
      for (const x of dongular) { x.cikis.gain.setTargetAtTime(0.0001, t, 0.3); for (const o of x.kaynaklar) o.stop(t + 1.6); }
      dongular = [];
      olaylar = {};
      if (ortamDongu) { ortamDongu.bitir(t); ortamDongu = null; }
      const sira = ++ortamSirasi, k = kayit(dosya);
      bekle([k], 4, () => { if (sira === ortamSirasi) ortamDongu = dongu(k.ses, kayitOrtam, ORTAM_KAYDI[dosya], ctx.currentTime + 0.02); }, () => { if (sira === ortamSirasi) uretilenOrtam(sahne, hava); });
    }
    function uretilenOrtam(sahne, hava) {
      const t = ctx.currentTime, gece = sahne === 'gece';
      const ruzgar = hava === 'kar' ? 0.5 : hava === 'sis' || sahne === 'daglar' ? 0.26 : 0.14;
      dongular.push(akis(t, [['bandpass', hava === 'kar' ? 520 : 400, 0.8]], ruzgar, [['f', 0.11, 190], ['g', 0.17, ruzgar * 0.45]]));
      if (hava === 'yagmur') dongular.push(akis(t, [['highpass', 900, 0.6], ['lowpass', 6200, 0.6]], 0.28, [['g', 0.31, 0.05]]));
      if (sahne === 'sahil' || sahne === 'gol' || sahne === 'kopru') dongular.push(akis(t, [['lowpass', 560, 0.7]], sahne === 'sahil' ? 0.34 : 0.24, [['g', sahne === 'kopru' ? 0.9 : 0.2, 0.15]]));
      olaylar = {};
      if (hava === 'atesbocegi' || gece) olaylar.bocek = t + 0.4;
      if (hava === 'yaprak' && !gece) olaylar.kus = t + 1.2;
      if (hava === 'yagmur') olaylar.damla = t + 0.2;
    }
    function olayPlanla(kadar) {
      while (olaylar.bocek < kadar) {
        const t = olaylar.bocek, f = 4200 + Math.random() * 500;
        for (let i = 0; i < 3; i++) ton(t + i * 0.055, { f, sure: 0.035, guc: 0.014, hedef: ortamYolu });
        olaylar.bocek = t + 0.7 + Math.random() * 1.1;
      }
      while (olaylar.kus < kadar) {
        const t = olaylar.kus, f = 2300 + Math.random() * 900;
        for (let i = 0; i < 3; i++) ton(t + i * 0.14, { f: f * (1 + i * 0.04), son: f * 1.35, sure: 0.1, guc: 0.028, hedef: ortamYolu });
        olaylar.kus = t + 2.6 + Math.random() * 4;
      }
      while (olaylar.damla < kadar) {
        const t = olaylar.damla;
        ton(t, { f: 900 + Math.random() * 1500, son: 400, sure: 0.04, guc: 0.022, hedef: ortamYolu });
        olaylar.damla = t + 0.07 + Math.random() * 0.22;
      }
    }
    /** verilen ana kadar çalınacakları sıraya koyar; oynatıcı sık sık çağırır */
    function planla(kadar = ctx.currentTime + 0.4) {
      bekleyenler = bekleyenler.filter((bak) => !bak());
      if (nalDongu && ctx.currentTime > nalSonu) { nalDongu.bitir(ctx.currentTime); nalDongu = null; }
      for (const d of [ezgiDongu, ortamDongu, nalDongu]) if (d) d.planla(ctx.currentTime + 1.6);
      if (mod && modYolu) {
        const e = EZGI[mod], v = 60 / HIZ[mod];
        if (sonraki < ctx.currentTime - 0.2) sonraki = ctx.currentTime + 0.05; // gecikmişse üst üste yığma
        while (sonraki < kadar) {
          const o = olcu++, t = sonraki;
          for (const [b, d, g, bk] of e.tel[o % e.tel.length]) tel(t + b * v + Math.random() * 0.012, nota(e.dizi, d), g, modYolu, bk);
          for (const [b, d, g] of e.bas) tel(t + b * v, nota(e.dizi, d), g, modYolu);
          for (const [b, g] of e.davul(o)) davul(t + b * v, g, modYolu);
          for (const [b, d, s] of e.ney(o) || []) ney(t + b * v, nota(e.dizi, d), s * v, 0.55, modYolu);
          sonraki += 4 * v;
        }
      }
      olayPlanla(kadar);
    }
    /* ---------------- anlatıcı: satırlar birbiri ardına çalınır; konuşurken ezgi ve doğa geri çekilir */
    const KATMAN = [[ezgiYolu, 0.92, 0.4], [ortamYolu, 0.6, 0.35], [kayitEzgi, 1, 0.34], [kayitOrtam, 1, 0.55]]; // [yol, olağan, anlatımda]
    let anlatimSonu = 0, soyleyenler = [], aygitOkuyor = false;
    function geriCek() {
      const t = ctx.currentTime, kayitSuruyor = anlatimSonu > t;
      for (const [y, tam, kisik] of KATMAN) {
        y.gain.cancelScheduledValues(t);
        y.gain.setTargetAtTime(kayitSuruyor || aygitOkuyor ? kisik : tam, t, kayitSuruyor || aygitOkuyor ? 0.12 : 0.3);
        if (kayitSuruyor && !aygitOkuyor) y.gain.setTargetAtTime(tam, anlatimSonu + 0.35, 0.45);
      }
    }
    /* cihazın sesi okurken (kaydı olmayan yazı) */
    function anlatim(acik) { aygitOkuyor = acik; geriCek(); }
    const durumu = (ad) => { const k = kayit(ad); return k.ses ? 'hazir' : k.yok ? 'yok' : 'yukleniyor'; };
    /** kaydın bir satırını sıraya koyar; hazır değilse null döner */
    function anlat(ad, [bas, son], guc = 2, gecikme = 0.05) {
      const k = kayit(ad);
      if (!k.ses) return null;
      const t = Math.max(ctx.currentTime + gecikme, anlatimSonu + 0.28);
      const sure = Math.max(0.2, Math.min(son, k.ses.duration) - bas);
      const kaynak = ctx.createBufferSource(), g = ctx.createGain();
      kaynak.buffer = k.ses;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(guc, t + 0.025);
      g.gain.setValueAtTime(guc, t + sure - 0.04);
      g.gain.linearRampToValueAtTime(0.0001, t + sure);
      kaynak.connect(g).connect(anlatimYolu);
      kaynak.start(t, bas, sure);
      anlatimSonu = t + sure;
      soyleyenler.push(kaynak);
      kaynak.onended = () => { soyleyenler = soyleyenler.filter((x) => x !== kaynak); };
      geriCek();
      return { sure, bitis: anlatimSonu };
    }
    function sus() {
      for (const k of soyleyenler) { try { k.stop(); } catch { /* bitmiş */ } }
      soyleyenler = []; anlatimSonu = 0;
      geriCek();
    }
    const hazirla = (adlar) => adlar.forEach(kayit);
    /* ezgi, doğa ve efektler kapatılınca anlatım sürer */
    function muzikAcik(acik) { ana.gain.setTargetAtTime(acik ? 0.82 : 0, ctx.currentTime, 0.06); }
    const simdi = () => ctx.currentTime;
    const calisiyor = () => ctx.state === 'running';
    return Object.freeze({ muzik, ortam, efekt, soz, nal, planla, anlatim, anlat, sus, durumu, hazirla, muzikAcik, simdi, calisiyor });
  }
  return Object.freeze({ kur });
})();
