
(function(){
  "use strict";
  var THRESHOLD = 0.35;
  var MAX_RELATED = 3;
  var LAYER_MULT = { country: 3, lang: 2, world: 1 };
  var KICK = { ja: "いま、あなたの世界では", en: "NOW, IN YOUR WORLD" };
  var REL_LABEL = { ja: "関連カード", en: "RELATED CARDS" };
  /* the card's own proportions in its room (DESIGN §7): posters and
     covers are 2:3, jackets 1:1, photo cards 4:3 */
  var ROOM_ASPECT = { film: "2/3", anime: "2/3", comics: "2/3", sound: "1/1", cocktails: "1/1", earth: "4/3", photos: "4/3", art: "4/3" };
  var IP_CACHE_KEY = "studio-geo-ip";
  var IP_CACHE_TTL = 24 * 3600 * 1000;
  /* countries whose territory is (for season purposes) southern */
  var SOUTH_CC = { AU:1, NZ:1, ZA:1, AR:1, CL:1, UY:1, PY:1, PE:1, BO:1, BR:1, NA:1, BW:1, ZW:1, MZ:1, MG:1, FJ:1, PG:1, SB:1, VU:1, NC:1 };

  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function lsJSON(k){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }catch(e){ return null; } }

  function hemisphereFor(ctx){
    if(ctx.cc) return SOUTH_CC[ctx.cc] ? "S" : "N";
    var tz = ctx.tz || "";
    return /Australia|Sydney|Melbourne|Brisbane|Perth|Adelaide|Auckland|Johannesburg|Sao_Paulo|Santiago|Buenos_Aires|Lima|La_Paz|Asuncion|Montevideo|Pacific\/Fiji|Pacific\/Port_Moresby/.test(tz) ? "S" : "N";
  }

  /* ---- normalized context (DESIGN §5.2) ---- */
  function baseContext(){
    /* the reader's language selection is authoritative (manual picks
       included) and is never overridden by detection */
    var lang = lsGet("studio-lang") || "ja";
    var ctx = { cc:null, region:null, city:null, tz:null, hemisphere:null, lang:lang, source:"tz", confidence:"region" };
    try{ ctx.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; }catch(e){}
    return ctx;
  }

  function fetchText(url, ms){
    return new Promise(function(resolve){
      var done = false;
      var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var timer = setTimeout(function(){ if(ctl){ try{ ctl.abort(); }catch(e){} } if(!done){ done = true; resolve(null); } }, ms);
      var opts = { cache: "no-store" };
      if(ctl) opts.signal = ctl.signal;
      fetch(url, opts).then(function(r){ return r.ok ? r.text() : null; })
        .then(function(t){ if(!done){ done = true; clearTimeout(timer); resolve(t); } })
        .catch(function(){ if(!done){ done = true; clearTimeout(timer); resolve(null); } });
    });
  }

  /* Stage 1 (DESIGN §5.1): one lightweight inquiry that yields only a
     country code — Cloudflare's trace (only its loc field is read),
     falling back to api.country.is (only its country field is read).
     The reply is visible only to this browser; nothing but
     {cc, tz, ts} is kept, in a device-local cache with a 24h TTL. */
  function ipCountry(){
    return fetchText("https://www.cloudflare.com/cdn-cgi/trace", 1600).then(function(t){
      if(t){ var m = /(?:^|\n)loc=([A-Z]{2})/.exec(t); if(m) return m[1]; }
      return fetchText("https://api.country.is/", 1600).then(function(j){
        if(j){ try{ var o = JSON.parse(j); if(o && /^[A-Z]{2}$/.test(o.country || "")) return o.country; }catch(e){} }
        return null;
      });
    });
  }

  function resolveContext(){
    var ctx = baseContext();
    /* Stage 2 (DESIGN §5.1): the portal clock's GEO v2 record. It is
       written only after the reader granted location permission to the
       clock; it may carry a city. Coordinates were never stored. */
    var g = lsJSON("studio-geo");
    if(g && g.cc){
      ctx.cc = String(g.cc).toUpperCase();
      ctx.city = g.city || null;
      if(g.tz) ctx.tz = g.tz;
      ctx.source = "cache"; ctx.confidence = "country";
      ctx.hemisphere = hemisphereFor(ctx);
      return Promise.resolve(ctx);
    }
    var ipc = lsJSON(IP_CACHE_KEY);
    if(ipc && ipc.cc && ipc.ts && (Date.now() - ipc.ts) < IP_CACHE_TTL){
      ctx.cc = String(ipc.cc).toUpperCase();
      ctx.source = "ip"; ctx.confidence = "country";
      ctx.hemisphere = hemisphereFor(ctx);
      return Promise.resolve(ctx);
    }
    return ipCountry().then(function(cc){
      if(cc){
        ctx.cc = cc; ctx.source = "ip"; ctx.confidence = "country";
        lsSet(IP_CACHE_KEY, JSON.stringify({ cc: cc, tz: ctx.tz, ts: Date.now() }));
      }
      ctx.hemisphere = hemisphereFor(ctx);
      return ctx;
    });
  }

  function decayFactor(sig, now){
    var t = now.getTime();
    if(sig.decay && sig.decay.type === "exp"){
      var start = Date.parse(sig.startsAt);
      if(isNaN(start) || t < start) return 0;
      var ageDays = (t - start) / 86400000;
      return Math.pow(0.5, ageDays / (sig.decay.halfLifeDays || 3));
    }
    /* window: full inside [startsAt, endsAt], soft 2-day shoulders */
    var s = Date.parse(sig.startsAt), e = Date.parse(sig.endsAt);
    if(isNaN(s) || isNaN(e)) return 0;
    if(t >= s && t <= e) return 1;
    var shoulder = 2 * 86400000;
    if(t < s && s - t <= shoulder) return 0.5 * (1 - (s - t) / shoulder) + 0.0;
    if(t > e && t - e <= shoulder) return 0.5 * (1 - (t - e) / shoulder);
    return 0;
  }

  function applies(sig, ctx){
    if(sig.hemisphere && ctx.hemisphere && sig.hemisphere !== ctx.hemisphere) return false;
    if(sig.layer === "country") return !!(ctx.cc && sig.cc && sig.cc.indexOf(ctx.cc) >= 0);
    if(sig.layer === "lang") return !!(sig.lang && sig.lang.indexOf(ctx.lang) >= 0);
    return true; /* world */
  }

  function pickText(map, lang){
    if(!map) return "";
    return map[lang] || map.en || map.ja || "";
  }

  function stableHash(str){
    var h = 0; for(var i = 0; i < str.length; i++){ h = (h * 31 + str.charCodeAt(i)) | 0; }
    return Math.abs(h);
  }

  function pickCandidate(sig, ctx, now){
    var cands = sig.candidates || [];
    if(!cands.length) return null;
    var idx = cands.length === 1 ? 0 : stableHash(now.toISOString().slice(0,10) + "|" + (ctx.cc || "") + "|" + ctx.lang) % cands.length;
    return cands[idx];
  }

  /* DESIGN §7: the winner's candidate is the main card; the other
     signals that apply in the same context contribute related cards,
     in score order. Cards that do not exist are never shown. */
  function judge(data, ctx, now){
    var scored = [];
    (data.signals || []).forEach(function(sig){
      if(!applies(sig, ctx)) return;
      var score = (sig.strength || 0) * (LAYER_MULT[sig.layer] || 1) * decayFactor(sig, now);
      if(score < THRESHOLD) return;
      var cand = pickCandidate(sig, ctx, now);
      if(!cand) return;
      scored.push({ sig: sig, score: score, cand: cand });
    });
    if(!scored.length) return null;
    scored.sort(function(a, b){ return b.score - a.score; });
    var main = scored[0];
    var seen = {}; seen[main.cand.href] = true;
    var related = [];
    for(var i = 1; i < scored.length && related.length < MAX_RELATED; i++){
      var r = scored[i];
      if(seen[r.cand.href]) continue;
      seen[r.cand.href] = true;
      related.push(r);
    }
    return { main: main, related: related };
  }

  function aspectFor(room){ return ROOM_ASPECT[room] || "2/3"; }
  function roomLabel(room){ return (room || "").toUpperCase(); }

  function cardImg(cand, cls){
    var wrap = document.createElement("span");
    wrap.className = cls;
    wrap.style.aspectRatio = aspectFor(cand.room).replace("/", " / ");
    if(cand.img){
      var im = document.createElement("img");
      im.alt = "";
      im.loading = "lazy";
      im.onerror = function(){ wrap.remove(); };
      im.src = cand.img;
      wrap.appendChild(im);
    }
    return wrap;
  }

  function render(data, ctx){
    var now = new Date();
    var hit = judge(data, ctx, now);
    if(!hit) return; /* fallback: change nothing */
    var lang = ctx.lang === "ja" ? "ja" : "en";
    var main = document.querySelector("main.stage");
    if(!main || !main.parentNode) return;
    var sec = document.createElement("section");
    sec.className = "spotlight";
    sec.id = "spotlightSlot";
    sec.setAttribute("aria-label", "Spotlight — now in your world");
    var ctxLine = [ctx.city, ctx.region, ctx.cc].filter(Boolean).join(" · ");
    var why = (lang === "ja" ? "選出理由: " : "Why this: ") + pickText(hit.main.sig.name, lang) +
              " (" + hit.main.sig.category + " / " + hit.main.sig.layer + ", score " + hit.main.score.toFixed(2) + ")";

    var frame = document.createElement("div");
    frame.className = "spot-frame";

    var head = document.createElement("div");
    head.className = "spot-head";
    var kick = document.createElement("span");
    kick.className = "spot-kick"; kick.textContent = KICK[lang];
    var ctxEl = document.createElement("span");
    ctxEl.className = "spot-ctx"; ctxEl.textContent = ctxLine;
    head.appendChild(kick); head.appendChild(ctxEl);
    frame.appendChild(head);

    /* ---- main card: the room's actual card ---- */
    var cand = hit.main.cand;
    var a = document.createElement("a");
    a.className = "spot-main";
    a.href = cand.href;
    a.appendChild(cardImg(cand, "spot-poster"));
    var body = document.createElement("span");
    body.className = "spot-main-body";
    var room = document.createElement("span");
    room.className = "spot-room"; room.textContent = roomLabel(cand.room);
    var title = document.createElement("span");
    title.className = "spot-title"; title.textContent = pickText(cand.title, lang);
    var reason = document.createElement("span");
    reason.className = "spot-reason"; reason.textContent = pickText(cand.reason, lang);
    var whyEl = document.createElement("span");
    whyEl.className = "spot-why"; whyEl.textContent = why;
    body.appendChild(room); body.appendChild(title); body.appendChild(reason); body.appendChild(whyEl);
    a.appendChild(body);
    frame.appendChild(a);

    /* ---- related cards: small tiles, each the room's actual card ---- */
    if(hit.related.length){
      var rel = document.createElement("div");
      rel.className = "spot-related";
      var lab = document.createElement("span");
      lab.className = "spot-rel-label"; lab.textContent = REL_LABEL[lang];
      rel.appendChild(lab);
      var row = document.createElement("div");
      row.className = "spot-rel-row";
      hit.related.forEach(function(r){
        var ra = document.createElement("a");
        ra.className = "spot-rel";
        ra.href = r.cand.href;
        ra.appendChild(cardImg(r.cand, "spot-rel-img"));
        var meta = document.createElement("span");
        meta.className = "spot-rel-meta";
        var rr = document.createElement("span");
        rr.className = "spot-rel-room"; rr.textContent = roomLabel(r.cand.room);
        var rt = document.createElement("span");
        rt.className = "spot-rel-title"; rt.textContent = pickText(r.cand.title, lang);
        meta.appendChild(rr); meta.appendChild(rt);
        ra.appendChild(meta);
        row.appendChild(ra);
      });
      rel.appendChild(row);
      frame.appendChild(rel);
    }

    sec.appendChild(frame);
    main.parentNode.insertBefore(sec, main);
    document.dispatchEvent(new CustomEvent("spotlight-rendered", { detail: { id: hit.main.sig.id, score: hit.main.score, related: hit.related.length, ctx: ctx } }));
  }

  function boot(){
    var dataP = fetch("now.json", { cache: "no-store" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .catch(function(){ return null; });
    Promise.all([resolveContext(), dataP]).then(function(res){
      if(res[1]) render(res[1], res[0]);
    }).catch(function(){ /* change nothing */ });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
