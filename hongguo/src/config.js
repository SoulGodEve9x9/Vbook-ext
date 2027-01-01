let SITE = {"name": "红果短剧", "base": "https://hongguoduanju.com", "mode": "html", "format": "short", "detailRe": "^/detail\\?series_id=\\d+$", "epRe": "^/player/\\d+(?:/[^/]+)?$", "listPath": "/category/real-drama", "searchPath": "/category/real-drama", "tabs": [["真人剧", "/category/real-drama?page={page}"], ["漫剧", "/category/comic-drama?page={page}"], ["AI剧", "/category/ai-drama?page={page}"], ["热播榜", "/rank/hot-drama?page={page}"]], "coverAes": false, "tocFromVideo": false, "dedupeEp": false, "pageSuffix": "", "searchPost": ""};
let BASE_URL = SITE.base;
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i, BASE_URL);
}
function absUrl(url) {
    if (!url) return "";
    url = String(url).trim();
    if (!url || url.indexOf("data:") === 0 || url.indexOf("blob:") === 0) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (/^https?:\/\//i.test(url)) return url;
    return BASE_URL + "/" + url;
}
function fetchPage(url, ref) {
    return fetch(normalizeUrl(url), { headers: {
        "User-Agent": UserAgent.chrome(),
        "Referer": ref || (BASE_URL + "/"),
        "Accept-Language": "zh-CN,zh;q=0.9,vi;q=0.8"
    }});
}
function coverOf(el) {
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-echo", "data-thumb", "src"];
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        for (let i = 0; i < attrs.length && !found; i++) {
            let v = absUrl(img.attr(attrs[i]));
            if (v && !/logo|placeholder|default[-_]?(cover|poster|img)/i.test(v)) found = v;
        }
    });
    if (!found) {
        let style = el.attr("style") || "";
        let m = style.match(/url\(['"]?([^'")]+)/);
        if (m) found = absUrl(m[1]);
    }
    return found;
}
function withCover(cover) {
    if (!cover) return "";
    return SITE.coverAes ? cover + "#script=cover.js" : cover;
}
function parseCards(doc) {
    let detailRe = new RegExp(SITE.detailRe);
    let byLink = {};
    let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!detailRe.test(path)) return;
        let name = (el.attr("title") || "").trim();
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) {
            el.select("img").forEach(function (img) {
                let alt = (img.attr("alt") || "").trim();
                if (!name && alt) name = alt;
            });
        }
        if (!name) {
            el.select("p").forEach(function (n) {
                let txt = (n.text() || "").replace(/\s+/g, " ").trim();
                if (!name && txt.length >= 2 && !/^全\d+集$/.test(txt) && !/热度|分$/.test(txt)) name = txt;
            });
        }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        name = name.replace(/封面$/, "");
        if (name.length > 80) name = name.substring(0, 80);
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link, ep: "", score: "", heat: "", genres: [] }; order.push(link); }
        let item = byLink[link];
        if (name && (!item.name || item.name.length > 40) && !/^(播放|立即|第?\d+集|HD|更新)/.test(name)) item.name = name;
        let cover = coverOf(el);
        if (cover && !item.cover) item.cover = cover;
        // Card meta (Fanqie-style): 全83集 / 9.5分 / 6127万热度 / genre chips.
        el.select("span,p").forEach(function (n) {
            let txt = (n.text() || "").replace(/\s+/g, " ").trim();
            if (!txt || txt.length > 30) return;
            let m;
            if ((m = txt.match(/^全(\d+)集$/))) item.ep = m[1] + " tập";
            else if ((m = txt.match(/^更新至第?(\d+)集$/))) item.ep = "Cập nhật tập " + m[1];
            else if ((m = txt.match(/^([\d.]+)分$/))) item.score = m[1];
            else if (/热度$/.test(txt)) item.heat = txt;
            else if (txt.length >= 2 && txt.length <= 6 && !/^\d+$/.test(txt) && txt !== item.name && txt.indexOf(item.name) < 0 &&
                     !/播放|立即|下载|查看|滑动/.test(txt) && item.genres.indexOf(txt) < 0 && item.genres.length < 3)
                item.genres.push(txt);
        });
    });
    let items = [];
    order.forEach(function (link) {
        let item = byLink[link];
        if (item.name) items.push({ name: item.name, cover: withCover(upscaleCover(item.cover)), link: item.link,
            description: describeCard(item), tag: item.genres.length ? item.genres[0] : "" });
    });
    // Covers may only exist in the page payload (lazy-load placeholders in DOM):
    // zip payload image URLs onto coverless cards in document order.
    let missing = 0;
    items.forEach(function (item) { if (!item.cover) missing++; });
    if (items.length > 0 && missing > items.length / 2) {
        try {
            let html = doc.html().replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
            let pics = [];
            let seen = {};
            let re = /https?:\/\/[^\s"'<>\\]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s"'<>\\]*)?/gi;
            let m;
            while ((m = re.exec(html)) && pics.length < items.length + 5) {
                if (!seen[m[0]] && !/logo|default/i.test(m[0])) { seen[m[0]] = true; pics.push(m[0]); }
            }
            let idx = 0;
            items.forEach(function (item) {
                if (!item.cover && idx < pics.length) item.cover = withCover(pics[idx++]);
            });
        } catch (error) {}
    }
    return items;
}
function upscaleCover(cover) {
    // ByteImg covers: shrink:640 -> shrink:1080 is a real larger image (verified).
    return cover ? cover.replace(/shrink:640:/, "shrink:1080:") : cover;
}
function describeCard(item) {
    let parts = [];
    if (item.ep) parts.push(item.ep);
    if (item.score) parts.push("★" + item.score);
    if (item.heat) parts.push(item.heat);
    if (item.genres && item.genres.length) parts.push(item.genres.join(" / "));
    return parts.join(" · ");
}
function parseRank(doc) {
    // /rank/* items are <article>: cover+rank anchor, title, heat, score/status
    // list, "漫剧 · 玄幻 · diễn viên" line and a synopsis paragraph.
    let items = [];
    let seen = {};
    doc.select("article").forEach(function (art) {
        let link = "", name = art.select("h2").text().trim();
        art.select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            if (!link && href.indexOf("/detail?series_id=") === 0) link = absUrl(href);
        });
        if (!link || !name || seen[link]) return;
        seen[link] = true;
        let item = { ep: "", score: "", heat: "", genres: [] };
        let status = "", synopsis = "";
        art.select("span,p,li").forEach(function (n) {
            let txt = (n.text() || "").replace(/\s+/g, " ").trim();
            if (!txt) return;
            let m;
            if (/^[\d.]+万热度$/.test(txt)) item.heat = txt;
            else if ((m = txt.match(/^([\d.]+)分$/))) item.score = m[1];
            else if (/^(新剧|完结|热播|连载中|更新中)$/.test(txt)) status = txt;
            else if (txt.indexOf(" · ") > 0 && txt.length <= 40 && !item.genres.length)
                item.genres = txt.split(" · ");
            else if (txt.length > 60 && !synopsis) synopsis = txt;
        });
        let desc = describeCard(item);
        if (synopsis) desc += (desc ? " — " : "") + synopsis.substring(0, 80);
        items.push({ name: name, cover: withCover(upscaleCover(coverOf(art))), link: link,
            description: desc, tag: status || (item.genres.length ? item.genres[0] : "") });
    });
    return items;
}

function listUrl(input, page) {
    let path = input || SITE.listPath;
    if (path.indexOf("{page}") >= 0) return BASE_URL + path.replace("{page}", page);
    if (parseInt(page, 10) > 1 && SITE.pageSuffix) {
        return BASE_URL + path + SITE.pageSuffix.replace("{page}", page);
    }
    return BASE_URL + path;
}
function cleanStream(raw) {
    if (!raw) return "";
    let s = String(raw).replace(/\\\//g, "/").replace(/\\u0026/gi, "&").replace(/&amp;/g, "&").trim();
    if (s.indexOf("//") === 0) s = "https:" + s;
    if (s.charAt(0) === "/") s = BASE_URL + s;
    return /^https?:\/\//i.test(s) ? s : "";
}
function findStream(text) {
    if (!text) return "";
    text = text.replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
    let m = text.match(/https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i);
    return m ? cleanStream(m[0]) : "";
}
function b64decodeUtf8(s) {
    // CryptoJS is bundled; cover.js/track.js load crypto.js before calling this.
    try {
        return CryptoJS.enc.Base64.parse(s).toString(CryptoJS.enc.Utf8);
    } catch (error) { return ""; }
}
