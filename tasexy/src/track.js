load('crypto.js');
load('config.js');
function nativeResult(stream, ref, fallbackPage) {
    if (fallbackPage && /\.m3u8/i.test(stream)) {
        let check = fetch(stream, { headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") } });
        if (!check.ok) return webviewResult(fallbackPage, ref);
    }
    return Response.success({
        type: "native",
        data: stream,
        host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") }
    });
}
function webviewResult(embed, ref) {
    return Response.success({
        type: "webview",
        data: JSON.stringify({ data: embed, embed: embed }),
        host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") }
    });
}
function pageStream(url) {
    let page = fetchPage(url);
    if (!page.ok) return "";
    return findStream(page.text());
}
function execute(data) {
    data = String(data || "");
    let mode = SITE.mode;
    {
        if (mode === "html") {
            let stream = pageStream(normalizeUrl(data));
            if (stream) return nativeResult(stream, data, data);
        } else if (mode === "embed") {
            let idm = data.match(new RegExp(SITE.idRe));
            if (idm) {
                let embed = BASE_URL + SITE.embedTemplate.replace("{id}", idm[1]);
                let stream = pageStream(embed);
                if (stream) return nativeResult(stream, embed);
                return webviewResult(embed, data);
            }
        } else if (mode === "aaaa") {
            let page = fetchPage(data);
            if (page.ok) {
                let text = page.text();
                let start = text.indexOf("player_aaaa");
                let seg = start >= 0 ? text.substring(start) : text;
                let encm = seg.match(/"encrypt"\s*:\s*(\d+)/);
                let enc = encm ? parseInt(encm[1], 10) : 0;
                let um = seg.match(/"url"\s*:\s*"([^"]*)"/);
                let u = um ? um[1].replace(/\\\//g, "/") : "";
                if (enc === 1) { try { u = decodeURIComponent(u); } catch (error) {} }
                if (enc === 2) {
                    u = b64decodeUtf8(u);
                    try { u = decodeURIComponent(u); } catch (error) {}
                }
                let stream = cleanStream(u);
                if (stream && /\.(m3u8|mp4)/i.test(stream)) return nativeResult(stream, data, data);
                stream = findStream(seg);
                if (stream) return nativeResult(stream, data, data);
            }
        } else if (mode === "kvs") {
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/video_url\s*[:=]\s*['"]([^'"]+)['"]/);
                if (m) {
                    let stream = cleanStream(m[1]);
                    if (stream) return nativeResult(stream, data);
                }
                let stream2 = findStream(page.text());
                if (stream2) return nativeResult(stream2, data);
            }
        } else if (mode === "taiav") {
            let idm = data.match(/\/movie\/([a-f0-9]+)/i);
            if (idm) {
                let r = fetch(BASE_URL + "/api/getmovie?type=1280&id=" + idm[1], {
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": data }
                });
                if (r.ok) {
                    let json = r.json();
                    if (json && json.m3u8) return nativeResult(cleanStream(json.m3u8), data);
                }
            }
        } else if (mode === "7mm") {
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/play\.php\?id=([A-Za-z0-9_-]+)/);
                if (m) {
                    let embed = BASE_URL + "/assets/js/play/play.php?id=" + m[1];
                    let stream = pageStream(embed);
                    if (stream) return nativeResult(stream, embed);
                    return webviewResult(embed, data);
                }
            }
        } else if (mode === "yang") {
            let idm = data.match(/\/details\/([a-z0-9]+)-dv\.html/i);
            let epm = data.match(/[?&]ep=(\d+)/);
            if (idm) {
                let stream = BASE_URL + "/api/v1/play/" + idm[1] + "/" + (epm ? epm[1] : "1") + ".m3u8";
                return nativeResult(stream, data);
            }
        } else if (mode === "resao") {
            let page = fetchPage(data);
            if (page.ok) {
                let m = page.text().match(/data-play="(\d+)"/);
                if (m) {
                    let host = BASE_URL.replace(/^https?:\/\//i, "");
                    let r = fetch(BASE_URL + "/public/play-url?ref=" + m[1] + "&domain=" + encodeURIComponent(host), {
                        headers: { "User-Agent": UserAgent.chrome(), "Referer": data }
                    });
                    if (r.ok) {
                        let json = r.json();
                        let d = json && json.data;
                        if (d && d.play_url) return nativeResult(cleanStream(d.play_url), data);
                    }
                }
            }
        } else if (mode === "hl") {
            let page = fetchPage(data);
            if (page.ok) {
                let text = unescapeText(page.text());
                let m = text.match(/"video"\s*:\s*\{\s*"url"\s*:\s*"([^"]+\.m3u8[^"]*)"/);
                if (m) return nativeResult(cleanStream(m[1]), data);
            }
        } else if (mode === "x6") {
            let pidm = data.match(/#pathid=(\d+)/);
            let pageUrl = data.split("#")[0];
            let page = fetchPage(pageUrl);
            if (page.ok) {
                let text = page.text();
                let cidm = text.match(/\bcid\s*=\s*"?(\d+)/);
                let vidm = text.match(/\bvid\s*=\s*"?(\d+)/);
                if (cidm && vidm) {
                    let r = fetch(BASE_URL + "/e/DownSys/Player/", {
                        method: "POST",
                        headers: { "User-Agent": UserAgent.chrome(), "Referer": pageUrl,
                                   "Content-Type": "application/x-www-form-urlencoded",
                                   "X-Requested-With": "XMLHttpRequest" },
                        body: "classid=" + cidm[1] + "&id=" + vidm[1] + "&line=0&pathid=" + (pidm ? pidm[1] : "0")
                    });
                    if (r.ok) {
                        let body = r.text();
                        let stream = findStream(body);
                        if (stream) return nativeResult(stream, pageUrl);
                        let ifr = body.match(/<iframe[^>]+src=["']([^"']+)["']/i);
                        let embed = "";
                        if (ifr) embed = absUrl(ifr[1].replace(/&amp;/g, "&"));
                        if (!embed) {
                            try {
                                let json = JSON.parse(body);
                                if (json && json.current && json.current.url) embed = absUrl(json.current.url);
                            } catch (error) {}
                        }
                        if (embed) {
                            let stream2 = pageStream(embed);
                            if (stream2) return nativeResult(stream2, embed);
                            return webviewResult(embed, pageUrl);
                        }
                    }
                }
            }
        } else if (mode === "123av") {
            let page = fetchPage(data);
            if (page.ok) {
                let text = unescapeText(page.text());
                let m = text.match(/"url"\s*:\s*"(https?:\/\/[^"]+\/e\/[A-Za-z0-9]+[^"]*)"/);
                if (m) {
                    let embed = cleanStream(m[1]);
                    let stream = pageStream(embed);
                    if (stream) return nativeResult(stream, embed);
                    return webviewResult(embed, data);
                }
            }
        } else if (mode === "7xxx8") {
            let idm = data.match(/\/watch\/(\d+)/);
            if (idm) {
                let r = fetch(BASE_URL + "/api/movies/" + idm[1], {
                    headers: { "User-Agent": UserAgent.chrome(), "Referer": data }
                });
                if (r.ok) {
                    let json = r.json();
                    let d = json && json.data ? json.data : json;
                    if (d && (d.login_required || d.can_watch === false)) {
                        return Response.error("Video yêu cầu đăng nhập/VIP trên trang nguồn");
                    }
                    if (d && d.hls) return nativeResult(cleanStream(d.hls), data);
                    if (d && d.embed_url) {
                        let embed = absUrl(d.embed_url);
                        let stream = pageStream(embed);
                        if (stream) return nativeResult(stream, embed);
                        return webviewResult(embed, data);
                    }
                }
            }
        }
    }
    return Response.success({ type: "auto", data: normalizeUrl(data.split("#")[0]) });
}
