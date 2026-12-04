/* RaDe · sesi yazıya çevirme işçisi: Whisper (base) modeli cihazda, tarayıcının içinde çalışır; ses hiçbir yere
   gönderilmez. Dosyalar yalnızca uygulamanın kendi yazi/ klasöründen indirilir, boyutu denetlenir ve ayrı bir
   önbellekte tutulur (uygulama güncellense de yeniden inmez). Büyük çözücü dosyası GitHub sınırı için üç parçadır.
   Kaynaklar ve lisanslar: yazi/NOTICE.txt */
import { pipeline, env } from './yazi/transformers.min.js';

const KOK = new URL('./yazi/', self.location.href).href;
const KUTU = 'anahtar-yazi-1'; // yazi/ klasöründeki dosyalar değişirse sondaki sayı artırılmalı (sw.js'de de)
const MODEL = 'whisper-base';
const COZUCU = `modeller/${MODEL}/onnx/decoder_model_merged_quantized.onnx`;
const PARCALAR = [`${COZUCU}.p1`, `${COZUCU}.p2`, `${COZUCU}.p3`];
const DOSYALAR = { // yol → bayt (yanlış ya da yarım inen dosya kabul edilmez)
  'ort-wasm-simd-threaded.mjs': 24381,
  'ort-wasm-simd-threaded.wasm': 14264838,
  [`modeller/${MODEL}/config.json`]: 2243,
  [`modeller/${MODEL}/generation_config.json`]: 3832,
  [`modeller/${MODEL}/preprocessor_config.json`]: 339,
  [`modeller/${MODEL}/tokenizer.json`]: 2480466,
  [`modeller/${MODEL}/tokenizer_config.json`]: 282682,
  [`modeller/${MODEL}/onnx/encoder_model_quantized.onnx`]: 23201314,
  [PARCALAR[0]]: 17897772,
  [PARCALAR[1]]: 17897772,
  [PARCALAR[2]]: 17897771,
};
const TOPLAM = Object.values(DOSYALAR).reduce((a, b) => a + b, 0);
const HZ = 16000;

async function dosyaAl(yol, indi = () => {}) {
  const url = KOK + yol;
  const kutu = await caches.open(KUTU);
  const sakli = await kutu.match(url);
  if (sakli) {
    const v = await sakli.arrayBuffer();
    if (v.byteLength === DOSYALAR[yol]) return v;
    await kutu.delete(url);
  }
  const veri = new Uint8Array(DOSYALAR[yol]);
  let n = 0;
  try {
    const yanit = await fetch(url, { cache: 'no-store' });
    if (!yanit.ok || !yanit.body) throw new Error('yanit ' + yanit.status);
    const okuyucu = yanit.body.getReader();
    for (;;) {
      const { done, value } = await okuyucu.read();
      if (done) break;
      if (n + value.length > veri.length) throw new Error('boyut fazla');
      veri.set(value, n);
      n += value.length;
      indi(value.length);
    }
    if (n !== veri.length) throw new Error('yarim');
  } catch (e) { throw Object.assign(new Error('indirme'), { ayrinti: `${yol}: ${e.message}` }); }
  await kutu.put(url, new Response(veri));
  return veri.buffer;
}

/* kütüphanenin dosya istekleri buradan karşılanır: yalnızca kendi yazi/ klasörü */
async function ozelFetch(girdi, ayar) {
  const url = new URL(String(girdi && typeof girdi === 'object' && 'url' in girdi ? girdi.url : girdi), self.location.href).href;
  if (!url.startsWith(KOK)) return new Response(null, { status: 404 });
  const yol = decodeURIComponent(url.slice(KOK.length).split('?')[0]);
  const cozucu = yol === COZUCU;
  if (!cozucu && !(yol in DOSYALAR)) return new Response(null, { status: 404 });
  const boy = cozucu ? PARCALAR.reduce((a, p) => a + DOSYALAR[p], 0) : DOSYALAR[yol];
  if (new Headers((ayar && ayar.headers) || {}).get('range')) { // yalnızca "dosya var mı, kaç bayt" sorusu
    return new Response(new Uint8Array(1), { status: 206, headers: { 'content-range': `bytes 0-0/${boy}`, 'content-length': '1' } });
  }
  let veri;
  if (cozucu) {
    const birlesik = new Uint8Array(boy);
    let n = 0;
    for (const p of PARCALAR) { const v = new Uint8Array(await dosyaAl(p)); birlesik.set(v, n); n += v.length; }
    veri = birlesik.buffer;
  } else veri = await dosyaAl(yol);
  return new Response(veri, { status: 200, headers: { 'content-length': String(boy), 'content-type': yol.endsWith('.json') ? 'application/json' : 'application/octet-stream' } });
}

let hazir = null;
function hazirla(ilerle) {
  if (!hazir) {
    hazir = (async () => {
      const kutu = await caches.open(KUTU);
      let inen = 0, indirildi = false;
      for (const [yol, boy] of Object.entries(DOSYALAR)) {
        if (await kutu.match(KOK + yol)) { inen += boy; continue; }
        indirildi = true;
        await dosyaAl(yol, (b) => { inen += b; ilerle('indirme', Math.min(99, Math.floor((inen * 100) / TOPLAM))); });
      }
      await kutu.put(KOK + 'hazir', new Response('1'));
      if (indirildi) ilerle('hazirlik', null);
      env.allowRemoteModels = false;
      env.allowLocalModels = true;
      env.localModelPath = new URL('modeller/', KOK).pathname; // adres değil yol: kütüphane dosya denetimini ancak böyle yapıyor
      env.useBrowserCache = false;
      env.useWasmCache = false;
      env.fetch = ozelFetch;
      const wasm = env.backends.onnx.wasm;
      wasm.numThreads = 1; // GitHub Pages çok iş parçacığına izin vermez
      wasm.proxy = false;
      wasm.wasmBinary = await dosyaAl('ort-wasm-simd-threaded.wasm');
      wasm.wasmPaths = {
        mjs: URL.createObjectURL(new Blob([await dosyaAl('ort-wasm-simd-threaded.mjs')], { type: 'text/javascript' })),
        wasm: KOK + 'ort-wasm-simd-threaded.wasm',
      };
      return pipeline('automatic-speech-recognition', MODEL, { device: 'wasm', dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' } });
    })();
    hazir.catch(() => { hazir = null; });
  }
  return hazir;
}

/* uzun kayıt en çok 29 saniyelik parçalara, olabildiğince sessiz bir andan bölünür */
function parcala(ses) {
  const parcalar = [];
  let bas = 0;
  while (ses.length - bas > 29 * HZ) {
    let kes = bas + 28 * HZ, enAz = Infinity;
    for (let i = bas + 19 * HZ; i + HZ / 5 <= bas + 29 * HZ; i += HZ / 10) {
      let e = 0;
      for (let k = i; k < i + HZ / 5; k++) e += ses[k] * ses[k];
      if (e < enAz) { enAz = e; kes = i + HZ / 10; }
    }
    parcalar.push(ses.subarray(bas, kes));
    bas = kes;
  }
  parcalar.push(ses.subarray(bas));
  return parcalar;
}
function sessizMi(p) { // 0,1 saniyelik dilimlerin hiçbirinde konuşma düzeyinde ses yoksa
  for (let i = 0; i < p.length; i += HZ / 10) {
    let e = 0;
    const son = Math.min(p.length, i + HZ / 10);
    for (let k = i; k < son; k++) e += p[k] * p[k];
    if (Math.sqrt(e / Math.max(1, son - i)) > 0.008) return false;
  }
  return true;
}
/* Whisper sessiz ya da anlaşılmayan yerde bazen uydurur ("Altyazı …") ya da aynı sözü yineler */
const UYDURMA = /^[\s\W]*(altyaz[ıi].*|(izlediğiniz|dinlediğiniz) için teşekkür.*|abone olmayı unutmayın.*|\[[^\]]*\]|\([^)]*\)|♪.*)[\s\W]*$/;
function temizle(metin) {
  const t = String(metin || '').replace(/(.{4,60}?)(?:\s*\1){3,}/g, '$1').replace(/\s+/g, ' ').trim();
  return UYDURMA.test(t.toLocaleLowerCase('tr')) ? '' : t;
}

self.onmessage = async ({ data }) => {
  if (!data || data.tur !== 'cevir') return;
  const gonder = (m) => self.postMessage({ id: data.id, ...m });
  try {
    const parcalar = parcala(data.ses);
    if (parcalar.every(sessizMi)) { gonder({ tur: 'sonuc', metin: '' }); return; }
    const boru = await hazirla((asama, yuzde) => gonder({ tur: 'ilerleme', asama, yuzde }));
    const yazilar = [];
    for (let i = 0; i < parcalar.length; i++) {
      gonder({ tur: 'ilerleme', asama: 'cevirme', yuzde: parcalar.length > 1 ? Math.floor((i * 100) / parcalar.length) : null });
      if (sessizMi(parcalar[i])) continue;
      const sonuc = await boru(parcalar[i].slice(), { language: 'turkish', task: 'transcribe' });
      const y = temizle(sonuc && sonuc.text);
      if (y) yazilar.push(y);
    }
    gonder({ tur: 'sonuc', metin: yazilar.join(' ') });
  } catch (e) {
    gonder({ tur: 'hata', kod: e && e.message === 'indirme' ? 'indirme' : 'motor', ayrinti: String((e && (e.ayrinti || e.stack || e.message)) || e).slice(0, 600) });
  }
};
