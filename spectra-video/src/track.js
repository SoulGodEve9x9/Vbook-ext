load('crypto.js');
load('config.js');
function nativeResult(stream, ref) {
    return Response.success({ type: "native", data: stream, host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") } });
}
function dmResolve(text, ref) {
    // Episode embeds Dailymotion; its player metadata lists HLS qualities.
    let m = text.match(/dailymotion\.com\/player\/[^"']*?video=([A-Za-z0-9]+)/) || text.match(/dailymotion\.com\/(?:embed\/)?video\/([A-Za-z0-9]+)/);
    if (!m) return null;
    let r = fetch("https://www.dailymotion.com/player/metadata/video/" + m[1],
        { headers: { "User-Agent": UserAgent.chrome(), "Referer": ref } });
    if (!r.ok) return null;
    let q = r.json().qualities || {};
    let keys = ["auto", "720", "480", "380"];
    for (let i = 0; i < keys.length; i++) {
        if (q[keys[i]] && q[keys[i]][0] && q[keys[i]][0].url) return q[keys[i]][0].url;
    }
    return null;
}
function execute(data) {
    data = String(data || "");
    let mode = SITE.mode;
    try {
        if (mode === "archive") {
            let id = data.replace(/\/+$/, "").split("/").pop();
            let r = fetch("https://archive.org/metadata/" + id, { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) {
                let files = r.json().files || [];
                for (let i = 0; i < files.length; i++) {
                    if (/\.(mp4|m4v)$/i.test(files[i].name)) return nativeResult("https://archive.org/download/" + id + "/" + encodeURIComponent(files[i].name), data);
                }
            }
        } else if (mode === "nasa") {
            let id = decodeURIComponent(data.replace(/\/+$/, "").split("/").pop());
            let r = fetch("https://images-api.nasa.gov/search?nasa_id=" + encodeURIComponent(id), { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) {
                let it = r.json().collection.items[0];
                let a = fetch(it.href, { headers: { "User-Agent": UserAgent.chrome() } });
                if (a.ok) {
                    let assets = a.json(); let mp4 = [];
                    assets.forEach(function (x) { if (/\.mp4$/i.test(x)) mp4.push(x.replace("http://", "https://")); });
                    let pick = "";
                    mp4.forEach(function (x) { if (!pick && /~(medium|small)\.mp4$/i.test(x)) pick = x; });
                    if (!pick && mp4.length) pick = mp4[0];
                    if (pick) return nativeResult(pick, data);
                }
            }
        } else if (mode === "peertube") {
            let id = data.replace(/\/+$/, "").split("/").pop();
            let r = fetch(BASE_URL + "/api/v1/videos/" + id, { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) {
                let j = r.json();
                if (j.streamingPlaylists && j.streamingPlaylists[0] && j.streamingPlaylists[0].playlistUrl)
                    return nativeResult(j.streamingPlaylists[0].playlistUrl, data);
                if (j.files && j.files[0] && j.files[0].fileUrl) return nativeResult(j.files[0].fileUrl, data);
            }
        } else if (mode === "loc") {
            let r = fetch(data.replace(/\/+$/, "") + "/?fo=json&at=resources", { headers: { "User-Agent": UserAgent.chrome() } });
            if (r.ok) { let ss = findStreams(r.text()); if (ss.length) return nativeResult(ss[0], data); }
        } else if (mode === "aaaa") {
            // MacCMS player_aaaa JSON; encrypt 1=urlencode, 2=base64+urlencode.
            let page = fetchPage(data);
            if (page.ok) {
                let text = page.text();
                let encm = text.match(/"encrypt":(\d+)/);
                let enc = encm ? parseInt(encm[1], 10) : 0;
                let urls = []; let re = /"url":"([^"]*)"/g; let m;
                while ((m = re.exec(text))) urls.push(m[1]);
                let u = urls.length ? urls[urls.length - 1].replace(/\\\//g, "/") : "";
                if (enc === 1) { try { u = decodeURIComponent(u); } catch (error) {} }
                if (enc === 2) {
                    try { u = CryptoJS.enc.Base64.parse(u).toString(CryptoJS.enc.Utf8); u = decodeURIComponent(u); } catch (error) {}
                }
                if (/^https?:\/\//i.test(u) && /\.(m3u8|mp4)/i.test(u)) return nativeResult(u, data);
                let ss = findStreams(text);
                if (ss.length) return nativeResult(ss[0], data);
                // First source line may be a parse iframe; try other sids for same episode.
                for (let sid = 2; sid <= 5; sid++) {
                    let alt = data.replace(/(\/play\/)\d+(-\d+\.html)$/, "$1" + sid + "$2")
                                  .replace(/(-)\d+(-\d+\.html)$/, "$1" + sid + "$2");
                    if (alt === data) continue;
                    let p2 = fetchPage(alt);
                    if (!p2.ok) continue;
                    let t2 = p2.text();
                    let ss2 = findStreams(t2);
                    if (ss2.length) return nativeResult(ss2[0], data);
                    let urls2 = []; let re2 = /"url":"([^"]*)"/g; let m2;
                    while ((m2 = re2.exec(t2))) urls2.push(m2[1]);
                    let u2 = urls2.length ? urls2[urls2.length - 1].replace(/\\\//g, "/") : "";
                    let encm2 = t2.match(/"encrypt":(\d+)/);
                    let enc2 = encm2 ? parseInt(encm2[1], 10) : 0;
                    if (enc2 === 1) { try { u2 = decodeURIComponent(u2); } catch (error) {} }
                    if (/^https?:\/\//i.test(u2) && /\.(m3u8|mp4)/i.test(u2)) return nativeResult(u2, data);
                }
            }
        } else if (mode === "zip0") {
            let ep = 1; let em = data.match(/episode=(\d+)/);
            if (em) ep = parseInt(em[1], 10);
            let page = fetchPage(data);
            if (page.ok) {
                let eps = []; let re = /\{name:"([^"]+)",url:"([^"]+)"\}/g; let m;
                while ((m = re.exec(page.text()))) eps.push(m[2]);
                if (eps.length) return nativeResult(eps[Math.min(ep - 1, eps.length - 1)], data);
            }
        } else if (mode === "streamlist") {
            let ep = 1; let em = data.match(/#ep=(\d+)/);
            if (em) ep = parseInt(em[1], 10);
            let page = fetchPage(data.replace(/#ep=\d+/, ""));
            if (page.ok) {
                let ss = findStreams(page.text());
                if (ss.length) return nativeResult(ss[Math.min(ep - 1, ss.length - 1)], data);
            }
        } else if (mode === "subnhanh") {
            let page = fetchPage(data);
            if (page.ok || mode === "epstream404") {
                let text = page.text();
                let ss = findStreams(text);
                if (ss.length) return nativeResult(ss[0], data);
                let vm = text.match(/var\s+channel\w*\s*=\s*"([^"]+)"/);
                if (vm && vm[1].indexOf("ok.ru") >= 0) {
                    let embed = absUrl(vm[1]);
                    return Response.success({ type: "webview", data: JSON.stringify({ data: embed, embed: embed }), host: BASE_URL });
                }
            }
        } else if (mode === "gogoby") {
            let page = fetchPage(data);
            if (page.ok) {
                let srcs = []; let re = /data-src="([^"]+)"/g; let m;
                while ((m = re.exec(page.text()))) srcs.push(m[1].replace(/&amp;/g, "&"));
                for (let i = 0; i < srcs.length && i < 4; i++) {
                    let proxy = fetchPage(absUrl(srcs[i]), data);
                    if (!proxy.ok) continue;
                    let ss = findStreams(proxy.text());
                    if (ss.length) return nativeResult(ss[0], data);
                    let ifr = proxy.text().match(/<iframe[^>]+src="([^"]+)"/i);
                    if (ifr) {
                        let embed = absUrl(ifr[1].replace(/&amp;/g, "&"));
                        let inner = fetch(embed, { headers: { "User-Agent": UserAgent.chrome(), "Referer": data } });
                        if (inner.ok) {
                            let ss2 = findStreams(inner.text());
                            if (ss2.length) return nativeResult(ss2[0], data);
                        }
                        return Response.success({ type: "webview", data: JSON.stringify({ data: embed, embed: embed }), host: BASE_URL });
                    }
                }
            }
        } else {
            // epstream / wpdm / wpdm1 / eso: stream or Dailymotion embed on episode page.
            let page = fetchPage(data);
            if (page.ok || mode === "epstream404") {
                let text = page.text();
                let ss = findStreams(text);
                if (mode === "eso") {
                    let pick = "";
                    ss.forEach(function (x) { if (!pick && x.indexOf("medium_podcast") >= 0) pick = x; });
                    if (pick) return nativeResult(pick, data);
                }
                if (ss.length) return nativeResult(ss[0], data);
                let dm = dmResolve(text, data);
                if (dm) return nativeResult(dm, data);
            }
        }
    } catch (error) {}
    return Response.success({ type: "auto", data: normalizeUrl(data) });
}
