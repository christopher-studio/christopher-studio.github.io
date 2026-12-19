// chibi-boot.mjs — chibi-tts を同梱ファイルだけで読み込むローダー。
//
// GitHub Pages にはバイナリを直接置けない経路で公開するため、モデル (.gguf) と
// wasm は Base64 テキスト断片として同梱してある。このローダーが断片を集めて
// 復元し、モデルの SHA-256 をカタログ値と照合してから chibi-runtime に渡す。
// 外部 (Hugging Face 等) への取得は一切しない。
//
// 使い方: const speaker = await loadChibi({ base: "./assets/", onProgress });
//   base はこのファイル一式 (manifest.json のあるフォルダ) への相対パス。
import { relaxed } from "./js/load.mjs";

const sha256hex = async (bytes) => {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
};

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
}

async function fetchParts(base, dir, entry, onProgress) {
  const texts = [];
  for (let i = 0; i < entry.parts.length; i++) {
    texts.push(await fetchText(base + dir + entry.parts[i]));
    if (onProgress) onProgress((i + 1) / entry.parts.length);
  }
  const bin = atob(texts.join(""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (bytes.length !== entry.size) throw new Error(`size mismatch: ${bytes.length} != ${entry.size}`);
  const got = await sha256hex(bytes);
  if (got !== entry.sha256) throw new Error(`sha256 mismatch: ${got}`);
  return bytes;
}

export async function loadChibi({ base = "./assets/", onProgress } = {}) {
  if (!base.endsWith("/")) base += "/";
  const manifest = JSON.parse(await fetchText(base + "manifest.json"));
  const build = relaxed ? "relaxed" : "simd";
  const F = manifest.files;

  const [ttsWasm, yomiWasm, ttsBytes, yomiBytes, words] = await Promise.all([
    fetchParts(base, `dist/tts/web/${build}/`, F[`ttsWasm_${build}`]),
    fetchParts(base, `dist/yomi/web/${build}/`, F[`yomiWasm_${build}`]),
    fetchParts(base, "models/", F.ttsModel, onProgress),
    fetchParts(base, "models/", F.yomiModel),
    fetchText(base + manifest.words),
  ]);

  // wasm を先にバイト列で初期化しておくと、chibi-runtime 側の初期化は
  // 既存インスタンスを返し、wasm ファイルへの fetch は発生しない。
  const ttsMod = await import(`./dist/tts/web/${build}/chibi_tts.js`);
  await ttsMod.default({ module_or_path: ttsWasm });
  const yomiMod = await import(`./dist/yomi/web/${build}/chibi_yomi.js`);
  await yomiMod.default({ module_or_path: yomiWasm });

  const { load: loadYomi } = await import("./js/yomi.mjs");
  const reader = await loadYomi(yomiBytes, { words });
  const { load: loadTts } = await import("./js/tts.mjs");
  return loadTts(ttsBytes, { reader });
}

export function wavUrl(audio, sampleRate) {
  const n = audio.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const wstr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wstr(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); wstr(8, "WAVE"); wstr(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); wstr(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, audio[i])) * 32767), true);
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}
