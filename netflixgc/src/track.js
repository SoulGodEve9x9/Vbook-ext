load('crypto.js');
load('config.js');
function nativeResult(stream, ref, extraHeaders) {
    let headers = { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") };
    if (extraHeaders) {
        for (let k in extraHeaders) headers[k] = extraHeaders[k];
    }
    return Response.success({ type: "native", data: stream, host: BASE_URL, headers: headers });
}
function api91(data) {
    // Episode playback API used by this site family:
    // POST /api/videos/{dramaId}/episodes/{ep}/playback -> data.streams.main (+ cdn headers)
    let path = data.replace(/^https?:\/\/[^\/]+/i, "");
    let idMatch = path.match(/\/(\d+)(?:-[a-z0-9-]+)?\//i);
    if (!idMatch) return null;
    let ep = 1;
    let epMatch = path.match(/(?:ep-|\/)(\d+)\/?$/);
    if (epMatch && path.replace(/\/$/, "") !== path.replace(/\/(?:ep-)?\d+\/?$/, "")) ep = parseInt(epMatch[1], 10);
    let r = fetch(BASE_URL + "/api/videos/" + idMatch[1] + "/episodes/" + ep + "/playback", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json", "Referer": data },
        body: "{}"
    });
    if (!r.ok) return null;
    let json = r.json();
    let d = json && json.data;
    if (!d || !d.streams || !d.streams.main) return null;
    let extra = null;
    if (d.cdn && d.cdn.authKey) {
        extra = {};
        extra[d.cdn.authKey] = d.cdn.authValue || "";
        extra["x-cdn-app"] = d.cdn.app || "";
    }
    return nativeResult(cleanStream(d.streams.main), data, extra);
}
function execute(data) {
    data = String(data || "");
    let mode = SITE.mode;
    try {
        if (mode === "api91") {
            let res = api91(normalizeUrl(data));
            if (res) return res;
        } else if (mode === "91dj1") {
            let idm = data.match(/\/drama\/video\/(\d+)/);
            let epm = data.match(/ep-(\d+)/);
            if (idm) {
                let r = fetch("https://www.91dj1.com/api.php/api/playlet/play", {
                    method: "POST",
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": data,
                               "Content-Type": "application/x-www-form-urlencoded" },
                    body: "playlet_id=" + idm[1] + "&episode_sort=" + (epm ? epm[1] : "1")
                });
                if (r.ok) {
                    let json = r.json();
                    let payload = json && json.data;
                    if (typeof payload === "string") {
                        let dec = CryptoJS.AES.decrypt(payload, CryptoJS.enc.Utf8.parse("f5d965df75336270"), {
                            iv: CryptoJS.enc.Utf8.parse("97b60394abc2fbe1"),
                            mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7
                        });
                        payload = JSON.parse(dec.toString(CryptoJS.enc.Utf8));
                    }
                    let stream = payload && payload.video_url;
                    if (stream) return nativeResult(cleanStream(stream), data, null);
                }
            }
        } else if (mode === "wanwuu") {
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/data-video_id="(\d+)"/);
                if (m) {
                    let r = fetch(BASE_URL + "/videos/" + m[1] + "/playback", {
                        method: "POST",
                        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json",
                                   "X-Requested-With": "XMLHttpRequest", "Referer": data },
                        body: "{}"
                    });
                    if (r.ok) {
                        let json = r.json();
                        let d = json && json.data;
                        if (d && d.streams && d.streams.main) {
                            let extra = null;
                            if (d.cdn && d.cdn.authKey) {
                                extra = {};
                                extra[d.cdn.authKey] = d.cdn.authValue || "";
                                extra["x-cdn-app"] = d.cdn.app || "";
                            }
                            return nativeResult(cleanStream(d.streams.main), data, extra);
                        }
                    }
                }
            }
        } else if (mode === "omofun") {
            let m = data.match(/\/vod\/play\/(\d+)\/(ep\d+)/) || data.match(/\/vod\/play\/(\d+)\/[^?]+\?vod=(ep\d+)/);
            if (m) {
                let r = fetch(BASE_URL + "/_dyn_plays/" + m[1] + "/" + m[2], {
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": data, "X-Requested-With": "XMLHttpRequest" }
                });
                if (r.ok) {
                    let stream = findStream(r.text());
                    if (stream) return nativeResult(stream, data, null);
                }
            }
        } else if (mode === "gp" || mode === "fetchplays") {
            let idm = data.match(/\/(\d+)\.html/);
            let slugm = data.match(/ep_slug=([^&]+)/);
            if (idm) {
                let path = (mode === "gp" ? "/_gp/" : "/fetch_plays/") + idm[1] + "/" + (slugm ? slugm[1] : "hd");
                let r = fetch(BASE_URL + path, {
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": data, "X-Requested-With": "XMLHttpRequest" }
                });
                if (r.ok) {
                    let stream = findStream(r.text());
                    if (stream) return nativeResult(stream, data, null);
                }
            }
        } else if (mode === "getg") {
            let wid = data.match(/\/watch\/(\d+)\.html/);
            if (wid) {
                let r = fetch(BASE_URL + "/_get_g?id=" + wid[1], {
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": data, "X-Requested-With": "XMLHttpRequest" }
                });
                if (r.ok) {
                    let stream = findStream(r.text()) || cleanStream(r.text().trim());
                    if (stream) return nativeResult(stream, data, null);
                }
            }
        } else if (mode === "paly") {
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/paly_js\s*=\s*"([^"]+)"/);
                if (m) {
                    // Site player (ay.html): _ -> +, . -> =, - -> a, then base64.
                    let enc = m[1].replace(/_/g, "+").replace(/\./g, "=").replace(/-/g, "a");
                    let stream = cleanStream(b64decodeUtf8(enc));
                    if (stream) return nativeResult(stream, data, null);
                }
            }
        } else if (mode === "aaaa") {
            let page = fetchPage(data);
            if (page.ok) {
                let text = page.text();
                let encm = text.match(/player_aaaa=\{"flag":"play","encrypt":(\d+)/);
                let enc = encm ? parseInt(encm[1], 10) : 0;
                let urls = [];
                let re = /"url":"([^"]*)"/g;
                let m;
                while ((m = re.exec(text))) urls.push(m[1]);
                let u = urls.length ? urls[urls.length - 1].replace(/\\\//g, "/") : "";
                if (enc === 1) { try { u = decodeURIComponent(u); } catch (error) {} }
                if (enc === 2) {
                    u = b64decodeUtf8(u);
                    try { u = decodeURIComponent(u); } catch (error) {}
                }
                let stream = cleanStream(u);
                if (stream && /\.(m3u8|mp4)/i.test(stream)) {
                    let chk = fetch(stream, { headers: { "User-Agent": UserAgent.chrome(), "Referer": data } });
                    if (chk.ok && chk.text().indexOf("#EXTM3U") >= 0) return nativeResult(stream, data, null);
                    for (let sid = 1; sid <= 4; sid++) {
                        let alt = data.replace(/(-)\d+(-\d+\.html)/, "$1" + sid + "$2");
                        if (alt === data) continue;
                        let p2 = fetchPage(alt);
                        if (!p2.ok) continue;
                        let t2 = p2.text();
                        let enc2m = t2.match(/player_aaaa=\{"flag":"play","encrypt":(\d+)/);
                        let enc2 = enc2m ? parseInt(enc2m[1], 10) : 0;
                        let urls2 = [];
                        let re2 = /"url":"([^"]*)"/g;
                        let mm2;
                        while ((mm2 = re2.exec(t2))) urls2.push(mm2[1]);
                        let u2 = urls2.length ? urls2[urls2.length - 1].replace(/\\\//g, "/") : "";
                        if (enc2 === 1) { try { u2 = decodeURIComponent(u2); } catch (error) {} }
                        if (enc2 === 2) {
                            u2 = b64decodeUtf8(u2);
                            try { u2 = decodeURIComponent(u2); } catch (error) {}
                        }
                        let s2 = cleanStream(u2);
                        if (s2 && /\.(m3u8|mp4)/i.test(s2)) {
                            let chk2 = fetch(s2, { headers: { "User-Agent": UserAgent.chrome(), "Referer": alt } });
                            if (chk2.ok && chk2.text().indexOf("#EXTM3U") >= 0) return nativeResult(s2, alt, null);
                        }
                    }
                    return nativeResult(stream, data, null);
                }
                stream = findStream(text);
                if (stream) return nativeResult(stream, data, null);
            }
        } else if (mode === "feitu" || mode === "rysp" || mode === "html") {
            let page = fetchPage(data);
            if (page.ok) {
                let stream = findStream(page.text());
                if (stream) return nativeResult(stream, data, null);
            }
            if (mode === "feitu") {
                let idm = data.match(/\/watch\/(\d+)-(\d+)-(\d+)\//);
                if (idm) {
                    let detail = fetchPage(BASE_URL + "/detail/" + idm[1] + "/");
                    if (detail.ok) {
                        let text = detail.text().replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
                        let all = [];
                        let re = /https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/gi;
                        let m;
                        while ((m = re.exec(text))) all.push(m[0]);
                        let idx = parseInt(idm[3], 10) - 1;
                        if (all.length > 0) return nativeResult(cleanStream(all[Math.min(idx, all.length - 1)]), data, null);
                    }
                }
            }
        } else if (mode === "kpkuang") {
            let page = fetchPage(data + (data.indexOf("?") >= 0 ? "&" : "?") + "embed=1");
            if (page.ok) {
                let m = page.text().match(/id="al-playback-config"[^>]*>([^<]+)<\/script>/);
                if (m) {
                    try {
                        let cfg = JSON.parse(m[1]);
                        let stream = cleanStream(cfg.url || cfg.frameUrl || "");
                        if (stream && /\.(m3u8|mp4)/i.test(stream)) return nativeResult(stream, data, null);
                        if (cfg.frameUrl) return Response.success({ type: "webview", data: JSON.stringify({ data: cfg.frameUrl, embed: cfg.frameUrl }), host: BASE_URL });
                    } catch (error) {}
                }
                let stream2 = findStream(page.text());
                if (stream2) return nativeResult(stream2, data, null);
            }

        } else if (mode === "keke") {
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/src:\s*"(https?:\/\/[^"]+\.m3u8[^"]*)"/);
                let stream = m ? cleanStream(m[1]) : findStream(page.text());
                if (stream) return nativeResult(stream, data, null);
            }
        } else if (mode === "ppnix") {
            let idm = data.match(/\/cn\/(?:movie|tv)\/(\d+)\.html/);
            let epm = data.match(/[?&]ep=([^&]+)/);
            if (idm) {
                let param = epm ? decodeURIComponent(epm[1]) : "1080P";
                return nativeResult(BASE_URL + "/info/m3u8/" + idm[1] + "/" + param + ".m3u8", data, null);
            }
        } else if (mode === "mxpro") {
            // POST /api/v2/vods/{vod}/play/ticket (Origin required) -> token
            // POST /api/v2/play/resolve {token} -> data.play_url
            let vodm = data.match(/\/p\/(\d+)-/);
            let linem = data.match(/[?&]line_id=(\d+)/);
            let urlm = data.match(/[?&]url_id=(\d+)/);
            let srcm = data.match(/[?&]source_vod_id=(\d+)/);
            if (vodm && linem && urlm) {
                let headers = { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json",
                                "Origin": BASE_URL, "Referer": data };
                let r = fetch(BASE_URL + "/api/v2/vods/" + vodm[1] + "/play/ticket", {
                    method: "POST", headers: headers,
                    body: JSON.stringify({ vod_id: parseInt(vodm[1], 10), line_id: parseInt(linem[1], 10),
                        url_id: parseInt(urlm[1], 10), source_vod_id: parseInt(srcm ? srcm[1] : vodm[1], 10) })
                });
                if (r.ok) {
                    let tj = r.json();
                    let token = tj && tj.data && tj.data.token;
                    if (token) {
                        let r2 = fetch(BASE_URL + "/api/v2/play/resolve", {
                            method: "POST", headers: headers,
                            body: JSON.stringify({ token: token })
                        });
                        if (r2.ok) {
                            let rj = r2.json();
                            let stream = rj && rj.data && cleanStream(rj.data.play_url);
                            if (stream) return nativeResult(stream, data, null);
                        }
                    }
                }
            }
        } else if (mode === "yingshiso") {
            // Play page: var now="<share url>"; share page: var main="/.../index.m3u8?sign=..."
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/var now="([^"]+)"/);
                if (m) {
                    let share = m[1];
                    let sp = fetch(share, { headers: { "User-Agent": UserAgent.chrome(), "Referer": data } });
                    if (sp.ok) {
                        let m2 = sp.text().match(/var main\s*=\s*"([^"]+)"/);
                        if (m2) {
                            let main = m2[1].replace(/\\\//g, "/");
                            let stream = main.indexOf("http") === 0 ? main :
                                share.replace(/^(https?:\/\/[^\/]+).*$/, "$1") + main;
                            return nativeResult(cleanStream(stream), data, null);
                        }
                    }
                }
                let stream2 = findStream(page.text());
                if (stream2) return nativeResult(stream2, data, null);
            }
        } else if (mode === "agedm" || mode === "yinhua") {
            let page = fetchPage(data);
            if (page.ok) {
                let text = page.text();
                let stream = findStream(text);
                if (stream) return nativeResult(stream, data, null);
                let ifr = text.match(/<iframe[^>]+src="([^"]+)"/i);
                if (ifr) {
                    let embed = absUrl(ifr[1].replace(/&amp;/g, "&"));
                    return Response.success({ type: "webview", data: JSON.stringify({ data: embed, embed: embed }), host: BASE_URL });
                }
                if (mode === "yinhua") {
                    let urls = [];
                    let re = /"url":"([^"]*)"/g;
                    let m;
                    while ((m = re.exec(text))) urls.push(m[1]);
                    if (urls.length) {
                        let embed2 = "https://player.mcue.cc/yinhua/?url=" + encodeURIComponent(urls[urls.length - 1]);
                        return Response.success({ type: "webview", data: JSON.stringify({ data: embed2, embed: embed2 }), host: BASE_URL });
                    }
                }
            }
        }
    } catch (error) {}
    return Response.success({ type: "auto", data: normalizeUrl(data) });
}
