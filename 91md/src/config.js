let SITE = {"base": "https://91md.me", "mode": "aaaa", "format": "stream", "detailRe": "^/index\\.php/vod/play/id/\\d+/sid/1/nid/1\\.html$", "epRe": "^/index\\.php/vod/play/id/\\d+/sid/\\d+/nid/\\d+\\.html$", "tocMode": "eps", "listPath": "/index.php/vod/type/id/1.html", "searchPath": "/index.php/vod/search.html?wd={q}", "tabs": [["麻豆视频", "/index.php/vod/type/id/1.html"], ["91视频", "/index.php/vod/type/id/25.html"], ["蜜桃传媒", "/index.php/vod/type/id/4.html"], ["天美传媒", "/index.php/vod/type/id/3.html"], ["糖心Vlog", "/index.php/vod/type/id/27.html"]], "pageSuffix": "", "name": "91麻豆", "detailCoverPath": "/index.php/vod/detail/id/{id}.html"};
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
function cleanName(name) {
    name = String(name || "").replace(/\s+/g, " ").trim();
    name = name.replace(/^(HD|4K|1080P|720P)\s+/i, "");
    name = name.replace(/^(\d{1,2}:\d{2}(:\d{2})?|\d+\s*分\d*\s*秒|\d+\s*小时\d*\s*分?)\s*/, "");
    name = name.replace(/^(更新至\d+集|全\d+集|更新中|已完结)\s*/, "");
    name = name.replace(/\s+\d+(\.\d+)?[KM]?\s+\d+%\s*.*$/, "");
    name = name.replace(/\s+\d+%\s*$/, "");
    if (name.length > 90) name = name.substring(0, 90);
    return name.trim();
}
function coverOf(el) {
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-lazy", "data-echo", "data-thumb", "z-image-loader-url", "img", "poster", "src"];
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        for (let i = 0; i < attrs.length && !found; i++) {
            let v = absUrl(img.attr(attrs[i]));
            if (v && !/logo|placeholder|loading|nopic|default[-_]?(cover|poster|img)|image_not_found/i.test(v)) found = v;
        }
    });
    if (!found) {
        let style = el.attr("style") || "";
        let m = style.match(/url\(['"]?([^'")]+)/);
        if (m) found = absUrl(m[1]);
    }
    return found;
}
function parseCards(doc) {
    let detailRe = new RegExp(SITE.detailRe);
    let byLink = {};
    let order = [];
    function add(link, name, cover) {
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link }; order.push(link); }
        let item = byLink[link];
        name = cleanName(name);
        if (name && name.length >= 2 && !/^(\d+:\d+|HD|播放|立即|第?\d+集|更新)/.test(name)) {
            if (!item.name || (item.name.length < 6 && name.length > item.name.length)) item.name = name;
        }
        if (cover && !item.cover) item.cover = cover;
    }
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!detailRe.test(path)) return;
        let name = (el.attr("title") || "").trim();
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) {
            let img = el.select("img").first();
            if (img) name = (img.attr("alt") || img.attr("title") || "").trim();
        }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        add(link, name, coverOf(el));
    });
    // Some templates put the cover/title beside (not inside) the detail link.
    doc.select("img[alt]").forEach(function (img) {
        let alt = (img.attr("alt") || "").trim();
        if (!alt || alt.length < 2) return;
        let parent = img.parent();
        if (!parent) return;
        parent.select("a[href]").forEach(function (el) {
            let link = absUrl(el.attr("href") || "");
            let path = link.replace(/^https?:\/\/[^\/]+/i, "");
            if (!detailRe.test(path)) return;
            let cover = "";
            let attrs = ["data-src", "data-original", "data-lazy-src", "z-image-loader-url", "img", "src"];
            for (let i = 0; i < attrs.length && !cover; i++) {
                let v = absUrl(img.attr(attrs[i]));
                if (v && !/logo|placeholder|loading|nopic/i.test(v)) cover = v;
            }
            add(link, alt, cover);
        });
    });
    let items = [];
    order.forEach(function (link) {
        let item = byLink[link];
        if (item.name) items.push({ name: item.name, cover: item.cover, link: item.link, description: "", tag: "" });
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
function unescapeText(text) {
    return String(text || "")
        .replace(/\\u002[fF]/g, "/")
        .replace(/\\u0022/g, "\"")
        .replace(/\\\\\//g, "/")
        .replace(/\\\//g, "/")
        .replace(/\\"/g, "\"");
}
function findStream(text) {
    if (!text) return "";
    text = unescapeText(text);
    let m = text.match(/https?:\/\/[^\s"'<>\\]+?\.m3u8(?:\?[^\s"'<>\\]*)?/i);
    if (m) return cleanStream(m[0]);
    let re = /https?:\/\/[^\s"'<>\\]+?\.mp4(?:\?[^\s"'<>\\]*)?/gi;
    while ((m = re.exec(text))) {
        if (!/preview|trailer|thumb|snapshot|ads?[\/_-]/i.test(m[0])) return cleanStream(m[0]);
    }
    return "";
}
function b64decodeUtf8(s) {
    try {
        return CryptoJS.enc.Base64.parse(s).toString(CryptoJS.enc.Utf8);
    } catch (error) { return ""; }
}
