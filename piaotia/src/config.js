let BASE_URL = "https://www.piaotia.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let CHARSET = "gbk";
let DETAIL_RE = new RegExp("^/bookinfo/\\d+/\\d+\\.html$");
let CHAP_RE = new RegExp("^/html/\\d+/\\d+/\\d+\\.html$");
let CHAP_SEL = "body";
let PAGE_MODE = "lastnum";
let SEARCH = {"method": "POST", "url": "/modules/article/search.php", "field": "searchkey", "extra": {"searchtype": "articlename"}};
let TOC_MODE = "piaotia";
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

let GENRES = [{"title": "玄幻魔法", "input": "/booksort1/0/1.html", "script": "search.js"}, {"title": "武侠修真", "input": "/booksort2/0/1.html", "script": "search.js"}, {"title": "都市言情", "input": "/booksort3/0/1.html", "script": "search.js"}, {"title": "历史军事", "input": "/booksort4/0/1.html", "script": "search.js"}, {"title": "网游竞技", "input": "/booksort5/0/1.html", "script": "search.js"}, {"title": "科幻", "input": "/booksort6/0/1.html", "script": "search.js"}, {"title": "恐怖灵异", "input": "/booksort7/0/1.html", "script": "search.js"}, {"title": "同人漫画", "input": "/booksort8/0/1.html", "script": "search.js"}];
