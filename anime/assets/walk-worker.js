/* Walk film pre-decoder — mp4box demux + WebCodecs decode, in a worker.
   Method: game_programming/deep-84 §2. Frames leave here as JPEG blobs;
   the page keeps the blobs and only bitmaps a small window around "now".
   mp4box.js is BSD-3-Clause (see MP4BOX-LICENSE.txt beside this file). */
"use strict";
let started = false;

self.onmessage = function (ev) {
  const m = ev.data || {};
  if (m.type !== "start" || started) return;
  started = true;
  try { importScripts(m.mp4box); }
  catch (e) { self.postMessage({ type: "error", message: "mp4box load: " + e.message }); return; }
  run(m.url).catch(function (e) { self.postMessage({ type: "error", message: String(e && e.message || e) }); });
};

function trackDescription(file, trackId) {
  // avcC/hvcC bytes for the decoder config (VP9/AV1 describe themselves in the codec string)
  const trak = file.getTrackById(trackId);
  const entries = trak.mdia.minf.stbl.stsd.entries;
  for (const e of entries) {
    const box = e.avcC || e.hvcC;
    if (box) {
      const s = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
      box.write(s);
      return new Uint8Array(s.buffer, 8); // skip the 8-byte box header
    }
  }
  return undefined;
}

async function run(url) {
  const file = MP4Box.createFile();
  let track = null, decoder = null, fed = 0, outIndex = 0, flushed = false;
  const oc = new OffscreenCanvas(960, 540);
  const octx = oc.getContext("2d");

  file.onError = function (e) { self.postMessage({ type: "error", message: "mp4box: " + e }); };
  file.onReady = function (info) {
    track = info.videoTracks[0];
    if (!track) { self.postMessage({ type: "error", message: "no video track" }); return; }
    const fps = track.nb_samples / (info.duration / info.timescale);
    self.postMessage({ type: "meta", count: track.nb_samples, fps: Math.round(fps * 100) / 100 });
    const cfg = { codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height, optimizeForLatency: true };
    const desc = trackDescription(file, track.id);
    if (desc && /^(avc|hev|hvc)/.test(track.codec)) cfg.description = desc;
    decoder = new VideoDecoder({
      output: function (frame) {
        try {
          octx.drawImage(frame, 0, 0, oc.width, oc.height);
          const idx = outIndex++;
          oc.convertToBlob({ type: "image/jpeg", quality: 0.82 }).then(function (blob) {
            self.postMessage({ type: "frame", index: idx, blob: blob });
          });
        } finally { frame.close(); }
      },
      error: function (e) { self.postMessage({ type: "error", message: "decoder: " + e.message }); }
    });
    try { decoder.configure(cfg); }
    catch (e) { self.postMessage({ type: "error", message: "configure: " + e.message }); return; }
    file.setExtractionOptions(track.id, null, { nbSamples: track.nb_samples });
    file.start();
  };
  file.onSamples = function (id, user, samples) {
    if (!decoder) return;
    for (const s of samples) {
      decoder.decode(new EncodedVideoChunk({
        type: s.is_sync ? "key" : "delta",
        timestamp: (s.cts * 1e6) / s.timescale,
        duration: (s.duration * 1e6) / s.timescale,
        data: s.data
      }));
      fed++;
    }
    if (track && fed >= track.nb_samples && !flushed) {
      flushed = true;
      decoder.flush().then(function () { self.postMessage({ type: "done" }); })
        .catch(function (e) { self.postMessage({ type: "error", message: "flush: " + e.message }); });
    }
  };

  const res = await fetch(url);
  if (!res.ok) throw new Error("film fetch " + res.status);
  const reader = res.body.getReader();
  let offset = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const buf = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
    buf.fileStart = offset;
    offset += buf.byteLength;
    file.appendBuffer(buf);
  }
  file.flush();
}
