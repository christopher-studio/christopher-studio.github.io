/* film-worker.js — WebCodecs decode pipeline for the walk film (deep-84 §2).
   Demuxes walk.mp4 with mp4box, decodes every frame with VideoDecoder and
   posts JPEG blobs back. The page keeps blobs and bitmaps only a ~36-frame
   window around the current time. If anything here is unavailable, the page
   stays in stills mode (poster-first degradation). */
importScripts('../shared/mp4box.all.min.js');
let decoder = null;
self.onmessage = async function(ev){
  const msg = ev.data;
  if (msg.type !== 'load') return;
  const url = msg.url;
  try {
    if (typeof VideoDecoder === 'undefined') throw new Error('no VideoDecoder');
    const buf = await (await fetch(url)).arrayBuffer();
    const file = MP4Box.createFile();
    let track = null, timescale = 1, frames = [];
    const ready = new Promise(function(resolve, reject){
      file.onReady = function(info){
        track = info.videoTracks[0];
        if (!track) return reject(new Error('no video track'));
        timescale = track.timescale || 1;
        const dur = track.movie_duration / track.movie_timescale;
        self.postMessage({ type:'meta', frames: track.nb_samples, fps: track.nb_samples / dur, duration: dur });
        file.setExtractionOptions(track.id, null, { nbSamples: 60 });
        resolve();
      };
      file.onError = reject;
    });
    buf.fileStart = 0;
    file.appendBuffer(buf);
    file.flush();
    await ready;
    /* collect samples */
    const samples = [];
    await new Promise(function(resolve){
      file.onSamples = function(id, user, s){ for (const x of s) samples.push(x); if (samples.length >= track.nb_samples) resolve(); };
      file.start();
      setTimeout(resolve, 4000);
    });
    /* codec description from avcC/hvcC box */
    function desc(){
      const trak = file.getTrackById(track.id);
      const entry = trak.mdia.minf.stbl.stsd.entries[0];
      const box = entry.avcC || entry.hvcC || entry.av1C;
      if (!box) return undefined;
      const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
      box.write(stream);
      return new Uint8Array(stream.buffer, 8);
    }
    const cfg = { codec: track.codec, codedWidth: track.track_width, codedHeight: track.track_height, description: desc(), optimizeForLatency: true };
    const sup = await VideoDecoder.isConfigSupported(cfg);
    if (!sup.supported) throw new Error('codec unsupported: ' + track.codec);
    let idx = 0, posted = 0;
    decoder = new VideoDecoder({
      output: function(frame){
        const i = idx++;
        const c = new OffscreenCanvas(frame.codedWidth, frame.codedHeight);
        c.getContext('2d').drawImage(frame, 0, 0);
        frame.close();
        c.convertToBlob({ type:'image/jpeg', quality:0.82 }).then(function(b){
          self.postMessage({ type:'frame', index:i, blob:b });
          if (++posted === samples.length) self.postMessage({ type:'done' });
        });
      },
      error: function(e){ self.postMessage({ type:'error', message: String(e) }); }
    });
    decoder.configure(cfg);
    for (const s of samples){
      const chunk = new EncodedVideoChunk({ type: s.is_sync ? 'key' : 'delta', timestamp: s.cts * 1e6 / timescale, duration: s.duration * 1e6 / timescale, data: s.data });
      decoder.decode(chunk);
    }
    await decoder.flush();
  } catch(e){
    self.postMessage({ type:'error', message: String(e && e.message || e) });
  }
};
