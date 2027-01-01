let BASE_URL = "https://kenhtruyenma.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}
let CATS = [
    { title: "Truyện mới đăng", input: "/truyen-moi-dang" },
    { title: "Truyện Ma", input: "/truyen-ma" },
    { title: "Truyện Audio", input: "/truyen-audio" },
    { title: "Kiếm Hiệp", input: "/kiem-hiep" },
    { title: "Trinh Thám", input: "/trinh-tham" }
];
function listItems(doc) {
    let byLink = {};
    let order = [];
    doc.select("a[href*='/audio/']").forEach(function (a) {
        let href = absUrl(a.attr("href"));
        if (!/\/audio\/[a-z0-9-]+\/?$/.test(href)) return;
        let img = a.select("img").first();
        let cover = img.attr("src") || img.attr("data-src") || "";
        let name = stripTags(a.attr("title") || img.attr("alt") || a.text());
        if (!byLink[href]) { byLink[href] = { name: name, link: href, cover: cover }; order.push(href); }
        else {
            if (!byLink[href].cover && cover) byLink[href].cover = cover;
            if (name.length > byLink[href].name.length && name.length < 160) byLink[href].name = name;
        }
    });
    let items = [];
    for (let i = 0; i < order.length; i++) if (byLink[order[i]].name) items.push(byLink[order[i]]);
    return items;
}
function detailData(url) {
    let html = fetchText(url);
    if (!html) return null;
    let idMatch = html.match(/var postId = (\d+)/);
    let titles = [];
    let listMatch = html.match(/var dataList = (\[[\s\S]*?\]);/);
    if (listMatch) {
        try {
            let arr = JSON.parse(listMatch[1]);
            for (let i = 0; i < arr.length; i++) titles.push(arr[i].title || ("Tập " + (i + 1)));
        } catch (e) {}
    }
    if (!titles.length) titles.push("Tập FULL");
    return { postId: idMatch ? idMatch[1] : "", titles: titles, html: html };
}
function decodeEntities(s) {
    if (!s) return "";
    return String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
        .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(parseInt(n)); });
}
function stripTags(s) {
    return decodeEntities(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}
function absUrl(u) {
    if (!u) return "";
    u = decodeEntities(String(u).trim());
    if (u.indexOf("//") === 0) return "https:" + u;
    if (u.charAt(0) === "/") return BASE_URL + u;
    return u;
}
function cleanHtml(h) {
    return String(h || "").replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, "");
}
function fetchText(url) {
    let r = fetch(url);
    if (!r.ok) return null;
    return r.text();
}
function fetchJson(url) {
    let r = fetch(url);
    if (!r.ok) return null;
    try { return r.json(); } catch (e) { return null; }
}
