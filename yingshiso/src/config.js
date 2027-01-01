let SITE = {"name": "光速影视", "base": "https://www.yingshiso.link", "mode": "yingshiso", "format": "series", "detailRe": "^/detail/\\?\\d+\\.html$", "epRe": "^/video/\\?\\d+-\\d+-\\d+\\.html$", "listPath": "/list/?2-{page}.html", "searchPath": "/search.php?searchword={q}", "tabs": [["电视剧", "/list/?2-{page}.html"], ["电影", "/list/?1-{page}.html"], ["动漫", "/list/?4-{page}.html"], ["综艺", "/list/?3-{page}.html"]], "coverAes": false, "tocFromVideo": false, "dedupeEp": true, "pageSuffix": "", "searchPost": "", "baseQuery": "", "pageOffset": 0, "listApi": "", "searchToken": false, "movieSingle": false, "titleFromTag": false, "coverHost": ""};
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
    url = normalizeUrl(url);
    if (SITE.baseQuery && url.indexOf("_rt=") < 0) {
        url = url + (url.indexOf("?") >= 0 ? "&" : "?") + SITE.baseQuery;
    }
    return fetch(url, { headers: {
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
            if (v && !/logo|placeholder|default[-_]?(cover|poster|img)|-icon-\d+\./i.test(v)) found = v;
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
    if (SITE.coverHost && cover.indexOf(BASE_URL + "/vod1/") === 0) {
        cover = SITE.coverHost + cover.substring(BASE_URL.length);
    }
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
        if (!name) {
            // Card title element (keke/ncat v-item): skip hidden watermark copies.
            el.select(".v-item-title").forEach(function (t) {
                if (name) return;
                let txt = (t.text() || "").replace(/\s+/g, " ").trim();
                let style = t.attr("style") || "";
                if (txt && style.indexOf("display: none") < 0 && style.indexOf("display:none") < 0 && !/kekys\.com/.test(txt)) name = txt;
            });
        }
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) {
            let img = el.select("img").first();
            if (img) name = (img.attr("alt") || "").trim();
        }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        name = name.replace(/^(更新至第?\d+[集期]|更新第?\d+[集期]|全\d+[集期]|完结|高清)\s*/, "")
                   .replace(/可可影视[- ]?kekys\.com/g, "").replace(/\s+/g, " ").trim();
        if (name.length > 80) name = name.substring(0, 80);
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link }; order.push(link); }
        let item = byLink[link];
        if (name && (!item.name || item.name.length > 40) && !/^(播放|立即|第?\d+集|HD|更新)/.test(name)) item.name = name;
        let cover = coverOf(el);
        if (cover && !item.cover) item.cover = cover;
    });
    let items = [];
    order.forEach(function (link) {
        let item = byLink[link];
        if (item.name) items.push({ name: item.name, cover: withCover(item.cover), link: item.link, description: "", tag: "" });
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
function listUrl(input, page) {
    let path = input || SITE.listPath;
    if (path.indexOf("{page}") >= 0) return BASE_URL + path.replace("{page}", String(parseInt(page, 10) + (SITE.pageOffset || 0)));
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
