let BASE_URL = "https://tw.hjwzw.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let CHARSET = "utf-8";
let DETAIL_RE = new RegExp("^/Book/\\d+$");
let CHAP_RE = new RegExp("^/Book/Read/\\d+,\\d+$");
let CHAP_SEL = "div[style*=\"line-height\"]";
let PAGE_MODE = "none";
let SEARCH = {"method": "GET", "url": "/List/{q}"};
let TOC_MODE = "same";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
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
    if (PAGE_MODE === "appendpage") return url.replace(/\/$/, "") + "/" + page + ".html";
    if (PAGE_MODE === "append1") return url + "1_" + page + ".html";
    if (PAGE_MODE === "underscore") return url.replace(/\.html$/, "_" + page + ".html");
    if (PAGE_MODE === "underscore_replace") return url.replace(/_\d+\.html$/, "_" + page + ".html");
    if (PAGE_MODE === "underscore_slash") return url.replace(/_\d+\/$/, "_" + page + "/");
    if (PAGE_MODE === "indexpage") return url + "index_" + page + ".html";
    if (PAGE_MODE === "lastnum") return url.replace(/\/\d+\.html$/, "/" + page + ".html");
    if (PAGE_MODE === "lastseg") return url.replace(/\/\d+\/$/, "/" + page + "/");
    return url;
}
function parseItems(doc, pageUrl) {
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = absUrl(el.attr("href"), pageUrl);
        if (!DETAIL_RE.test(pathOf(href))) return;
        let name = el.text().replace(/\s+/g, " ").trim();
        let img = el.select("img").first();
        let cover = img ? absUrl(img.attr("src") || img.attr("data-src"), pageUrl) : "";
        if (!name && img) name = (img.attr("alt") || "").trim();
        if (name.length < 2) return;
        if (/^\u7b2c.{0,15}[\u7ae0\u8282\u56de]/.test(name)) return;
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
        if (t === "\u4e0b\u4e00\u9875" || t === "\u4e0b\u4e00\u9801" || t === String(parseInt(page) + 1)) found = true;
    });
    return found;
}

let GENRES = [{"title": "玄幻", "input": "/Channel/%E7%8E%84%E5%B9%BB", "script": "search.js"}, {"title": "武俠", "input": "/Channel/%E6%AD%A6%E4%BF%A0", "script": "search.js"}, {"title": "仙俠", "input": "/Channel/%E4%BB%99%E4%BF%A0", "script": "search.js"}, {"title": "都市", "input": "/Channel/%E9%83%BD%E5%B8%82", "script": "search.js"}, {"title": "歷史", "input": "/Channel/%E6%AD%B7%E5%8F%B2", "script": "search.js"}, {"title": "科幻", "input": "/Channel/%E7%A7%91%E5%B9%BB", "script": "search.js"}, {"title": "全本", "input": "/Channel/%E5%85%A8%E6%9C%AC", "script": "search.js"}, {"title": "全部", "input": "/Channel/all", "script": "search.js"}];
