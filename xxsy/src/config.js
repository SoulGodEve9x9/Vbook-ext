let BASE_URL = "https://www.xxsy.net";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let CHARSET = "utf-8";
let DETAIL_RE = new RegExp("^\/book\/\\d+$");
let CHAP_RE = new RegExp("^\/chapter\/\\d+\/\\d+$");
let CHAP_SEL = "#content";
let PAGE_MODE = "none";
let SEARCH = {"method": "GET", "url": "/search/{q}"};
let TOC_MODE = "same";
let COVER_TPL = "";
let DETAIL_FULL = false;
let ENRICH_COVER = false;
let HOME_INPUT = "/";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i, BASE_URL);
}
function absUrl(href, pageUrl) {
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    let base = pageUrl || BASE_URL + "/";
    let dir = base.substring(0, base.lastIndexOf("/") + 1);
    let out = dir + href;
    while (out.indexOf("/./") !== -1) out = out.replace("/./", "/");
    return out;
}
function pathOf(url) {
    let m = String(url).match(/^https?:\/\/[^\/?#]+([^?#]*)/i);
    return m ? m[1] : String(url);
}
function fetchDoc(url) {
    let response = fetch(url);
    if (!response.ok) return null;
    return response.html(CHARSET);
}
function pageUrl(url, page) {
    page = parseInt(page) || 1;
    if (page <= 1) return url;
    if (PAGE_MODE === "appendseg") return url.replace(/\/$/, "") + "/" + page;
    if (PAGE_MODE === "dashpage") return url.replace(/\.html$/, "-" + page + ".html");
    if (PAGE_MODE === "underscore_slash") return url.replace(/_\d+\/$/, "_" + page + "/");
    if (PAGE_MODE === "underscore_html_replace") return url.replace(/_\d+\.html$/, "_" + page + ".html");
    if (PAGE_MODE === "tadu_p") return url.replace(/-p-\d+-/, "-p-" + page + "-");
    if (PAGE_MODE === "lastseg") return url.replace(/\/\d+\/$/, "/" + page + "/");
    if (PAGE_MODE === "underscore") return url.replace(/\.html$/, "_" + page + ".html");
    return url;
}
function coverFromTpl(href) {
    if (!COVER_TPL) return "";
    let m = href.match(/novelid=(\d+)/) || href.match(/\/(\d+)(?:\.html|\/|$)/);
    if (!m) return "";
    return COVER_TPL.replace("{id}", m[1]);
}
function parseItems(doc, pageUrl) {
    let titleCover = {};
    doc.select("img").forEach(function (img) {
        let t = (img.attr("title") || img.attr("alt") || "").trim();
        let s = img.attr("data-src") || img.attr("src") || "";
        if (t && s && s.indexOf("logo") === -1 && s.indexOf("nocover") === -1 && s.indexOf("loading") === -1) titleCover[t] = absUrl(s, pageUrl);
    });
    let linkCover = {};
    doc.select("a[href]").forEach(function (el) {
        let h = absUrl(el.attr("href"), pageUrl);
        let im = el.select("img").first();
        if (im && !linkCover[h]) {
            let s = im.attr("data-src") || im.attr("src") || "";
            if (s && s.indexOf("logo") === -1 && s.indexOf("nocover") === -1 && s.indexOf("loading") === -1) linkCover[h] = absUrl(s, pageUrl);
        }
    });
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = absUrl(el.attr("href"), pageUrl);
        let testStr = DETAIL_FULL ? href : pathOf(href);
        if (!DETAIL_RE.test(testStr)) return;
        let name = el.text().replace(/\s+/g, " ").trim();
        let titleAttr = (el.attr("title") || "").trim();
        if (titleAttr && (name.length > 60 || !name)) name = titleAttr;
        let img = el.select("img").first();
        let cover = "";
        if (img) {
            let src = img.attr("src") || "";
            let dsrc = img.attr("data-src") || img.attr("data-original") || "";
            if (dsrc && (src.indexOf("nocover") !== -1 || src.indexOf("loading") !== -1 || src.indexOf("placeholder") !== -1 || !src)) cover = absUrl(dsrc, pageUrl);
            else if (src && src.indexOf("nocover") === -1 && src.indexOf("logo") === -1) cover = absUrl(src, pageUrl);
            else if (dsrc) cover = absUrl(dsrc, pageUrl);
            if (!name) name = (img.attr("alt") || img.attr("title") || "").trim();
        }
        if (name.length < 2) return;
        if (/^\.+$/.test(name)) return;
        if (/^第.{0,15}[章节回]/.test(name)) return;
        if (name.length > 80) name = name.substring(0, 80);
        if (!cover && linkCover[href]) cover = linkCover[href];
        if (!cover && titleCover[name]) cover = titleCover[name];
        if (!cover) cover = coverFromTpl(href);
        if (!map[href]) { map[href] = { name: name, link: href, cover: cover, description: "" }; order.push(href); }
        else {
            if (cover && !map[href].cover) map[href].cover = cover;
            if (name.length > map[href].name.length && name.length < 60) map[href].name = name;
        }
    });
    let items = [];
    for (let i = 0; i < order.length; i++) items.push(map[order[i]]);
    return items;
}
function hasNext(doc, page) {
    let found = false;
    doc.select("a[href]").forEach(function (el) {
        let t = el.text().trim();
        if (t === "下一页" || t === "下一頁" || t === String(parseInt(page) + 1)) found = true;
    });
    return found;
}
let GENRES = [{"title": "古代言情", "input": "/search/%E5%8F%A4%E4%BB%A3%E8%A8%80%E6%83%85", "script": "search.js"}, {"title": "现代言情", "input": "/search/%E7%8E%B0%E4%BB%A3%E8%A8%80%E6%83%85", "script": "search.js"}, {"title": "玄幻仙侠", "input": "/search/%E7%8E%84%E5%B9%BB%E4%BB%99%E4%BE%A0", "script": "search.js"}, {"title": "浪漫青春", "input": "/search/%E6%B5%AA%E6%BC%AB%E9%9D%92%E6%98%A5", "script": "search.js"}, {"title": "悬疑", "input": "/search/%E6%82%AC%E7%96%91", "script": "search.js"}];
