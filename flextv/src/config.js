let SITE = {"name": "FlexTV", "base": "https://www.flextv.cc", "mode": "epstream", "format": "short", "detailRe": "^/episodes/episode-1-[^/?]+$", "epRe": "$^", "listPath": "/drama/trending-now-10603", "searchPath": "/drama/new-release-10602", "tabs": [["Trending", "/drama/trending-now-10603"], ["New", "/drama/new-release-10602"], ["All", "/dramas/all-dramas"]], "dedupeEp": false};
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
    url = String(url).trim().replace(/&amp;/g, "&");
    if (!url || url.indexOf("data:") === 0) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (/^https?:\/\//i.test(url)) return url;
    return BASE_URL + "/" + url;
}
function fetchPage(url, ref) {
    return fetch(normalizeUrl(url), { headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") } });
}
function coverOf(el) {
    let attrs = ["data-src", "data-original", "data-lazy-src", "src"];
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        for (let i = 0; i < attrs.length && !found; i++) {
            let v = absUrl(img.attr(attrs[i]));
            if (v && !/logo|placeholder|favicon/i.test(v)) found = v;
        }
    });
    if (!found) {
        let m = (el.attr("style") || "").match(/url\(['"]?([^'")]+)/);
        if (m) found = absUrl(m[1]);
    }
    return found;
}
function parseCards(doc) {
    let detailRe = new RegExp(SITE.detailRe);
    let byLink = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!detailRe.test(path)) return;
        let name = (el.attr("title") || "").trim();
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) { let img = el.select("img").first(); if (img) name = (img.attr("alt") || "").trim(); }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        if (name.length > 80) name = name.substring(0, 80);
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link }; order.push(link); }
        let item = byLink[link];
        if (name && (!item.name || item.name.length > 60)) item.name = name;
        let cover = coverOf(el);
        if (cover && !item.cover) item.cover = cover;
    });
    let items = [];
    order.forEach(function (link) {
        let it = byLink[link];
        if (it.name) items.push({ name: it.name, cover: it.cover, link: it.link, description: "", tag: "" });
    });
    let missing = 0;
    items.forEach(function (it) { if (!it.cover) missing++; });
    if (items.length > 0 && missing > items.length / 2) {
        try {
            let html = doc.html().replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
            let pics = []; let seen = {};
            let re = /https?:\/\/[^\s"'<>\\]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s"'<>\\]*)?/gi; let m;
            while ((m = re.exec(html)) && pics.length < items.length + 5) {
                if (!seen[m[0]] && !/logo|favicon/i.test(m[0])) { seen[m[0]] = true; pics.push(m[0]); }
            }
            let idx = 0;
            items.forEach(function (it) { if (!it.cover && idx < pics.length) it.cover = pics[idx++]; });
        } catch (error) {}
    }
    return items;
}
function findStreams(text) {
    if (!text) return [];
    text = text.replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/").replace(/\\u0026/g, "&");
    let out = []; let seen = {};
    let re = /https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/gi; let m;
    while ((m = re.exec(text))) { if (!seen[m[0]]) { seen[m[0]] = true; out.push(m[0]); } }
    return out;
}
function og(doc, prop) {
    let el = doc.select("meta[property='og:" + prop + "']").first();
    return el ? (el.attr("content") || "") : "";
}
function apiList(input, page, isSearch) {
    let mode = SITE.mode; let url = "";
    if (mode === "archive") {
        let q = isSearch ? "mediatype:movies AND (" + input + ")" : "mediatype:movies AND collection:" + input;
        url = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) + "&fl%5B%5D=identifier&fl%5B%5D=title&rows=24&page=" + page + "&output=json";
    } else if (mode === "nasa") {
        url = "https://images-api.nasa.gov/search?q=" + encodeURIComponent(input) + "&media_type=video&page_size=24&page=" + page;
    } else if (mode === "loc") {
        url = "https://www.loc.gov/film-and-videos/?fo=json&c=24&sp=" + page + (input ? "&q=" + encodeURIComponent(input) : "");
    } else if (mode === "peertube") {
        url = isSearch ? BASE_URL + "/api/v1/search/videos?search=" + encodeURIComponent(input) + "&count=24&start=" + ((page - 1) * 24) + "&nsfw=false"
                       : BASE_URL + "/api/v1/videos?count=24&start=" + ((page - 1) * 24) + "&sort=" + input + "&nsfw=false";
    }
    let r = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!r.ok) return null;
    let json = r.json(); let items = [];
    if (mode === "archive") {
        let docs = json && json.response && json.response.docs ? json.response.docs : [];
        docs.forEach(function (d) {
            items.push({ name: d.title || d.identifier, cover: "https://archive.org/services/img/" + d.identifier, link: BASE_URL + "/details/" + d.identifier, description: "", tag: "" });
        });
    } else if (mode === "nasa") {
        let arr = json && json.collection && json.collection.items ? json.collection.items : [];
        arr.forEach(function (it) {
            let d = it.data && it.data[0] ? it.data[0] : {};
            if (!d.nasa_id) return;
            items.push({ name: d.title || d.nasa_id, cover: it.links && it.links[0] ? it.links[0].href : "", link: BASE_URL + "/details/" + encodeURIComponent(d.nasa_id), description: "", tag: "" });
        });
    } else if (mode === "loc") {
        let arr = json && json.results ? json.results : [];
        arr.forEach(function (r) {
            if (r.id && r.image_url && r.image_url[0]) items.push({ name: r.title || r.id, cover: r.image_url[0], link: r.id.replace("http://", "https://"), description: "", tag: "" });
        });
    } else if (mode === "peertube") {
        let arr = json && json.data ? json.data : [];
        arr.forEach(function (v) {
            if (v.thumbnailPath) items.push({ name: v.name, cover: (v.thumbnails && v.thumbnails[0] && v.thumbnails[0].fileUrl) || (BASE_URL + v.thumbnailPath), link: BASE_URL + "/videos/watch/" + v.uuid, description: "", tag: "" });
        });
    }
    return items;
}
