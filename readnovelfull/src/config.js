let BASE_URL = "https://readnovelfull.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("readnovelfull\\.com/[^/]+\\.html$");
let SKIP_RE = new RegExp("/(novel-list|genres|site)/");
let PAGE_STYLE = "qpage";
let SEARCH_URL = "/novel-list/search?keyword={q}";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") === 0) {
        let host = url.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0];
        if (host === "readnovelfull.com" || host.slice(-(18)) === ".readnovelfull.com") return url;
        return url.replace(/^https?:\/\/[^\/?#]+/i, BASE_URL);
    }
    return BASE_URL + "/" + url;
}
function absUrl(url) {
    if (!url) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.indexOf("http") === 0) return url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return BASE_URL + "/" + url;
}
function cleanText(t) { return (t || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }
function pageUrl(base, page) {
    if (base.indexOf("{page}") !== -1) return base.split("{page}").join(String(page));
    if (PAGE_STYLE === "none") return base;
    if (PAGE_STYLE === "pathpage") { if (page <= 1) return base; return base.replace(/\/+$/, "") + "/page/" + page + "/"; }
    if (PAGE_STYLE === "qp") return base + (base.indexOf("?") === -1 ? "?" : "&") + "p=" + page;
    if (PAGE_STYLE === "startindex") return base + (base.indexOf("?") === -1 ? "?" : "&") + "start_index=" + ((page - 1) * 25 + 1);
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
}
function parseItems(doc) {
    let scope = doc;
    
    let items = []; let seen = {};
    let anchors = [];
    scope.select(".list-novel .row").forEach(function (el) { let cov = el.select("img").attr("src") || el.select("img").attr("data-src") || ""; el.select("a[href]").forEach(function (a) { let h = absUrl(a.attr("href")).split("#")[0].split("?")[0]; if (DETAIL_RE.test(h)) anchors.push({ a: a, cover: cov }); }); });
    anchors.forEach(function (pair) { let a = pair.a; let containerCover = pair.cover;
        let href = absUrl(a.attr("href")).split("#")[0].split("?")[0];
        if (!DETAIL_RE.test(href)) return;
        if (SKIP_RE && SKIP_RE.test(href)) return;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let img = a.select("img").first();
        let cover = img.attr("src") || img.attr("data-src") || img.attr("data-lazy-src") || "";
        if (!name) name = cleanText(img.attr("alt"));
        if (!cover) { let m = (a.attr("style") || "").match(/url\(['"]?([^'")]+)/); if (m) cover = m[1]; }
        if (!cover) cover = containerCover;
        cover = absUrl(cover);
        
        
        name = cleanText(name);
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading" || low === "read" || low === "ler") name = "";
        if (!seen[href]) { seen[href] = { name: name, link: href, cover: cover, description: "" }; items.push(seen[href]); }
        else { if (name.length > seen[href].name.length) seen[href].name = name; if (cover && !seen[href].cover) seen[href].cover = cover; }
    });
    let out = [];
    for (let i = 0; i < items.length; i++) if (items[i].name) out.push(items[i]);
    return out;
}
