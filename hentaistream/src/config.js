
let BASE_URL = "https://hentaistream.xxx";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("^/series/[^/]+/?$");
let CHAP_RE = new RegExp("^/watch/[^/]+/?$");
let EXCLUDE_RE = null;
let SEARCH_TPL = "/search/?q={q}";
let LIST_PATH = "/series/";
let GENRE_PATH = "/genres/";
let PAGE_MODE = "none";
let TOC_MODE = "episode_links";
let TRACK_MODE = "direct";
let FILTER_UNDERAGE = false;
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") === 0) {
        let host = url.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0].toLowerCase();
        let baseHost = BASE_URL.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
        if (host === baseHost || host.slice(-(baseHost.length + 1)) === "." + baseHost || baseHost.slice(-(host.length + 1)) === "." + host) return url;
        return url;
    }
    return BASE_URL + "/" + url;
}
function absUrl(href, pageUrl) {
    if (!href) return "";
    href = href.replace(/&amp;/g, "&");
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    let base = pageUrl || (BASE_URL + "/");
    if (href.indexOf("../") === 0 || href.indexOf("./") === 0) {
        let dir = base.replace(/[^\/]*$/, "");
        let h = href;
        while (h.indexOf("../") === 0) { h = h.substring(3); dir = dir.replace(/[^\/]+\/$/, ""); }
        if (h.indexOf("./") === 0) h = h.substring(2);
        return dir + h;
    }
    if (href.indexOf("?") === 0) return base.split("?")[0] + href;
    return base.replace(/[^\/]*$/, "") + href;
}
function pathOf(url) {
    let p = url.replace(/^https?:\/\/[^\/]+/i, "");
    let q = p.indexOf("?");
    if (q !== -1) p = p.substring(0, q);
    let h = p.indexOf("#");
    if (h !== -1) p = p.substring(0, h);
    return p;
}
function cleanText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function imgSrcOf(img) {
    if (!img) return "";
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-url", "src"];
    for (let i = 0; i < attrs.length; i++) {
        let v = img.attr(attrs[i]);
        if (v && v.indexOf("data:image") !== 0 && !/pixel|logo|icon|avatar|loading|blank|nothumb/i.test(v)) return v.split(",")[0].split(" ")[0];
    }
    return "";
}
function badTitle(t) { return !t || /^(read now|read first|watch now|home|next|prev|login|search|chapter \d+|episode \d+)$/i.test(t); }
function parseListing(doc, pageUrl) {
    let items = []; let byLink = {};
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href"), pageUrl).split("#")[0];
        let path = pathOf(href);
        // Search/genre pages list episode (/watch/<slug>-episode-N/) cards;
        // map them back to the series detail page.
        let wm = path.match(/^\/watch\/(.+?)(?:-episode-\d+|-episodio-\d+)\/?$/);
        if (wm) { path = "/series/" + wm[1] + "/"; href = BASE_URL + path; }
        let testStr = DETAIL_RE.source.indexOf("\\\\?") !== -1 || DETAIL_RE.source.indexOf("\\?") !== -1 ? href : path;
        if (!DETAIL_RE.test(testStr) && !DETAIL_RE.test(path) && !DETAIL_RE.test(href)) return;
        if (EXCLUDE_RE && (EXCLUDE_RE.test(path) || EXCLUDE_RE.test(href))) return;
        if (FILTER_UNDERAGE) {
            try {
                let node = a; let ctx = "";
                for (let i = 0; i < 5; i++) { node = node.parent(); if (!node) break; ctx = node.text(); if (ctx.length > 200) break; }
                if (/Underage/i.test(ctx)) return;
            } catch (e) {}
        }
        let img = a.select("img").first();
        let cover = imgSrcOf(img);
        let title = cleanText(a.attr("title") || img.attr("alt") || a.text()).replace(/\s+Episode\s+\d+$/i, "");
        if (!cover || badTitle(title)) {
            try {
                let node = a;
                for (let i = 0; i < 4; i++) {
                    node = node.parent(); if (!node) break;
                    if (!cover) cover = imgSrcOf(node.select("img").first());
                    if (badTitle(title)) {
                        let h = cleanText(node.select("h1,h2,h3,h4").first().text());
                        if (h && !badTitle(h)) title = h;
                    }
                    if (cover && !badTitle(title)) break;
                }
            } catch (e) {}
        }
        if (badTitle(title)) title = "";
        let cur = byLink[href];
        if (!cur) { cur = { name: "", cover: "", link: href, meta: "", tag: "" }; byLink[href] = cur; items.push(cur); }
        if (title.length > cur.name.length && title.length < 220) cur.name = title;
        if (cover && !cur.cover) cur.cover = absUrl(cover, pageUrl);
        let cm = cardMeta(a, title, function (p) { return DETAIL_RE.test(p); });
        if (cm.description && cm.description.length > cur.meta.length) cur.meta = cm.description;
        if (cm.tag && !cur.tag) cur.tag = cm.tag;
    });
    let out = [];
    for (let i = 0; i < items.length; i++) {
        if (!items[i].name) {
            let seg = pathOf(items[i].link).replace(/\/+$/, "").split("/").pop() || "";
            seg = seg.replace(/\.html$/, "");
            if (seg && !/^\d+$/.test(seg)) items[i].name = decodeURIComponent(seg).replace(/[-_+]+/g, " ");
        }
        if (items[i].name) out.push({ name: items[i].name.substring(0, 180), cover: items[i].cover, link: items[i].link, description: items[i].meta || "", tag: items[i].tag || "" });
    }
    return out;
}
function seriesKey(detailUrl) {
    let seg = pathOf(detailUrl).replace(/\/+$/, "").split("/").pop() || "";
    seg = seg.replace(/\.html$/, "").replace(/\.\d+$/, "");
    seg = seg.replace(/-episode-\d+.*$/i, "").replace(/-chapter-\d+.*$/i, "").replace(/-\d+$/, "");
    return seg;
}
function parseTocLinks(doc, detailUrl) {
    let items = []; let seen = {};
    let key = seriesKey(detailUrl);
    doc.select("a[href]").forEach(function (a) {
        let raw = a.attr("href");
        if (!raw || /^(javascript:|#|mailto:)/i.test(raw)) return;
        let href = absUrl(raw, detailUrl).split("#")[0];
        let path = pathOf(href);
        if (!CHAP_RE.test(path) && !CHAP_RE.test(href)) return;
        if (TOC_MODE === "episode_links" && key && path.indexOf(key) === -1) return;
        if (TOC_MODE === "chapter_links" && key && href.indexOf(key) === -1 && path.indexOf(key) === -1) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!seen[href]) { seen[href] = { name: name, url: href, description: "", lock: false, pay: false }; items.push(seen[href]); }
        else if (name.length > seen[href].name.length && name.length < 160) seen[href].name = name;
    });
    for (let i = 0; i < items.length; i++) {
        if (!items[i].name || items[i].name.length > 160) {
            let seg = pathOf(items[i].url).replace(/\/+$/, "").split("/").pop() || ("Chapter " + (i + 1));
            items[i].name = decodeURIComponent(seg).replace(/[-_+]+/g, " ");
        }
    }
    items.sort(function (a, b) {
        let na = (a.name + " " + a.url).match(/(?:chapter|episode|ep)[-_ ]?(\d+(?:\.\d+)?)/i);
        let nb = (b.name + " " + b.url).match(/(?:chapter|episode|ep)[-_ ]?(\d+(?:\.\d+)?)/i);
        if (na && nb) return parseFloat(na[1]) - parseFloat(nb[1]);
        return 0;
    });
    return items;
}
function findStreams(text) {
    let clean = text.replace(/\\\//g, "/").replace(/&amp;/g, "&");
    let urls = clean.match(/https?:\/\/[^"'\\ <>]+\.(?:m3u8|mp4)(?:\?[^"'\\ <>]*)?/gi) || [];
    let out = []; let seen = {};
    for (let i = 0; i < urls.length; i++) {
        let u = urls[i];
        if (/preview|snapshot|trailer|thumb|\.webp|\.jpg|\.png/i.test(u)) continue;
        if (!seen[u]) { seen[u] = true; out.push(u); }
    }
    return out;
}
function b64decode(s) {
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    s = s.replace(/[^A-Za-z0-9+\/]/g, "");
    let out = "";
    for (let i = 0; i < s.length; i += 4) {
        let a = chars.indexOf(s.charAt(i)), b = chars.indexOf(s.charAt(i + 1));
        let c = chars.indexOf(s.charAt(i + 2)), d = chars.indexOf(s.charAt(i + 3));
        if (a < 0 || b < 0) break;
        out += String.fromCharCode((a << 2) | (b >> 4));
        if (c >= 0) out += String.fromCharCode(((b & 15) << 4) | (c >> 2));
        if (d >= 0) out += String.fromCharCode(((c & 3) << 6) | d);
    }
    return out;
}

// Fanqie-style card/detail metadata: only real DOM text from the card/page.
function metaClean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function cardMetaFromTexts(texts, name) {
    let ep = "", score = "", status = "", quality = "", extra = [], tag = "";
    function addExtra(t) {
        t = metaClean(t);
        if (t && t.length >= 2 && t.length <= 24 && extra.indexOf(t) < 0 && extra.length < 3) extra.push(t);
    }
    texts.forEach(function (raw) {
        let txt = metaClean(raw);
        if (!txt || txt.length > 42) return;
        if (name && (txt === name || (name.length > 4 && txt.indexOf(name) >= 0))) return;
        if (/^(播放|立即播放|立即观看|观看|下载|详情|首页|登录|注册|Xem ngay|Xem phim|Watch now|Play|Download|Login|Register)$/i.test(txt)) return;
        if (/播放预告|立即播放|立即观看/.test(txt)) return;
        if (/^(Updated|Views|Comments|Posted|Author):?$/i.test(txt)) return;
        let m;
        if ((m = txt.match(/更新至第?(\d+)集|更新到第?(\d+)集/))) { if (!ep) ep = "Cập nhật tập " + (m[1] || m[2]); }
        else if ((m = txt.match(/^全(\d+)集$|共(\d+)集/))) { if (!ep) ep = (m[1] || m[2]) + " tập"; }
        else if ((m = txt.match(/^第(\d+)集$|更新(\d+)集/))) { if (!ep) ep = "Tập " + (m[1] || m[2]); }
        else if ((m = txt.match(/^(?:Tập|EP\.?|Episode)\s*(\d+)$/i))) { if (!ep) ep = "Tập " + m[1]; }
        else if (/已完结|完结|Hoàn thành|Completed/i.test(txt) && txt.length <= 12) { status = "Hoàn thành"; }
        else if (/连载中|更新中|Đang cập nhật|Ongoing/i.test(txt) && txt.length <= 14) { status = "Đang cập nhật"; }
        else if ((m = txt.match(/^(\d\.\d)$|^(\d\.\d)分$|★\s*(\d\.\d)/))) { if (!score) score = m[1] || m[2] || m[3]; }
        else if (/^(HD|4K|FHD|蓝光|高清|Vietsub|Thuyết minh|Lồng tiếng|中文字幕|免费|VIP)$/i.test(txt)) { if (!quality) quality = txt; }
        else if (/^\d{1,3}:\d{2}(:\d{2})?$/.test(txt)) addExtra(txt);
        else if (/^((19|20)\d{2})$/.test(txt)) addExtra(txt);
        else if (/热度$|播放量|观看$/.test(txt) && /\d/.test(txt)) addExtra(txt);
        else if (/^[\d.,]+\s*[KMB]?\s*(views|lượt xem)$/i.test(txt)) addExtra(txt);
        else if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(txt)) addExtra(txt);
        else if (txt.indexOf(" · ") > 0 || txt.indexOf(" / ") > 0) {
            txt.split(/\s*[·\/]\s*/).forEach(function (part) {
                if (part.length >= 2 && part.length <= 10 && !/^\d+$/.test(part) && part !== name) addExtra(part);
            });
        }
        else if (txt.length >= 2 && txt.length <= 10 && !/^\d+$/.test(txt) && !/^[\d.:-]+$/.test(txt)) addExtra(txt);
    });
    let parts = [];
    if (ep) parts.push(ep);
    if (score) parts.push("★" + score);
    if (status) parts.push(status);
    extra.forEach(function (t) { if (parts.indexOf(t) < 0) parts.push(t); });
    if (quality && parts.indexOf(quality) < 0) parts.push(quality);
    tag = status || ep || quality || (extra.length ? extra[0] : "");
    return { description: parts.join(" · "), tag: tag };
}
function cardMeta(el, name, isDetailPath) {
    let texts = [];
    function collect(node) {
        try {
            node.select("span,p,small,em,strong,li,time").forEach(function (n) {
                let t = metaClean(n.text());
                if (t && t.length <= 42 && texts.indexOf(t) < 0) texts.push(t);
            });
        } catch (error) {}
    }
    collect(el);
    // Walk up to the card container (still only this title's links) so badges
    // beside the anchor (episode/score/genre) are captured too.
    try {
        let node = el;
        for (let i = 0; i < 3; i++) {
            node = node.parent();
            if (!node || !node.select) break;
            let detailLinks = 0, totalLinks = 0;
            node.select("a[href]").forEach(function (a) {
                totalLinks++;
                let href = a.attr("href") || "";
                let path = href.replace(/^https?:\/\/[^\/]+/i, "");
                if (isDetailPath(path) || isDetailPath(href)) detailLinks++;
            });
            if (detailLinks > 3 || totalLinks > 8) break;
            collect(node);
        }
    } catch (error) {}
    return cardMetaFromTexts(texts, name);
}
function detailMeta(doc) {
    let parts = [], genres = [], seenGenre = {}, author = "", synopsis = "";
    function addPart(s) {
        s = metaClean(s);
        if (s && s.length <= 110 && parts.indexOf(s) < 0 && parts.length < 8) parts.push(s);
    }
    function addGenre(title, input) {
        title = metaClean(title);
        if (!title || title.length > 30 || seenGenre[title] || genres.length >= 12) return;
        if (/^(首页|Trang chủ|Home|全部|Tất cả|All|更多|类别|分类|标签|Thể loại|Genre|Genres|Tags|Category)$/i.test(title)) return;
        seenGenre[title] = 1;
        genres.push({ title: title, input: input || title, script: "search.js" });
    }
    try {
        doc.select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            let t = metaClean(a.text());
            if (!t || t.length > 24) return;
            if (!/(the-loai|genre|genres|biaoqian|\/tags?\/)/i.test(href)) return;
            let input = href;
            try { input = absUrl(href); } catch (error) {}
            addGenre(t, input);
        });
    } catch (error) {}
    let labelRe = /^(导演|主演|演员|编剧|类型|分类|地区|国家|年份|上映时间|上映|状态|更新状态|集数|总集数|评分|语言|Đạo diễn|Diễn viên|Thể loại|Quốc gia|Năm|Trạng thái|Số tập|Tập|Chất lượng|Ngôn ngữ|Director|Cast|Actors|Genre|Genres|Country|Year|Status|Episodes|Rating|Language|Release)\s*[:：]\s*(.+)$/i;
    let synRe = /^(简介|剧情介绍|内容简介|剧情|Giới thiệu|Nội dung|Synopsis|Description)\s*[:：]?\s*(.+)$/i;
    try {
        doc.select("li,p,span,td,dd,div").forEach(function (n) {
            let txt = metaClean(n.text());
            if (!txt || txt.length > 160) return;
            let m = txt.match(labelRe);
            if (m) {
                let label = m[1], value = metaClean(m[2]).substring(0, 80);
                if (!value) return;
                if (/^(主演|演员|Diễn viên|Cast|Actors)$/i.test(label) && !author) author = value;
                if (/^(类型|分类|Thể loại|Genre|Genres)$/i.test(label)) {
                    value.split(/[,，、\/|·]/).forEach(function (g) { addGenre(g, metaClean(g)); });
                }
                addPart(label + ": " + value);
                return;
            }
            let s = txt.match(synRe);
            if (s && !synopsis && s[2].length > 30) synopsis = metaClean(s[2]);
        });
    } catch (error) {}
    try {
        let body = doc.select("body").text() || "";
        let m = body.match(/更新至第?(\d+)集/);
        if (m) addPart("Cập nhật tập " + m[1]);
        else if ((m = body.match(/全(\d+)集/))) addPart(m[1] + " tập");
        let sc = body.match(/(?:评分|豆瓣评分|IMDb)\s*[:：]?\s*(\d\.\d)/i);
        if (sc) addPart("★" + sc[1]);
    } catch (error) {}
    return { detail: parts.join(" · "), genres: genres, author: author, synopsis: synopsis };
}
