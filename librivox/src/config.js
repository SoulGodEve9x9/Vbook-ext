let BASE_URL = "https://librivox.org";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

let API = "https://librivox.org/api/feed/audiobooks/?format=json";
function bookItems(books) {
    let items = [];
    for (let i = 0; i < books.length; i++) {
        let b = books[i];
        let authors = [];
        let aa = b.authors || [];
        for (let j = 0; j < aa.length; j++) authors.push(((aa[j].first_name || "") + " " + (aa[j].last_name || "")).trim());
        let ia = String(b.url_iarchive || "").match(/details\/([^\/?#]+)/) || String(b.url_zip_file || "").match(/compress\/([^\/?#]+)/);
        items.push({
            name: b.title, link: BASE_URL + "/audiobook/" + b.id,
            cover: ia ? "https://archive.org/services/img/" + ia[1] : "",
            author: authors.join(", "),
            description: stripTags(b.description || "").substring(0, 300),
            tag: b.totaltime || ""
        });
    }
    return items;
}
function bookById(id) {
    let data = fetchJson(API + "&id=" + id + "&extended=1");
    return data && data.books && data.books.length ? data.books[0] : null;
}
function bookId(url) {
    let m = String(url).match(/audiobook\/(\d+)/);
    return m ? m[1] : "";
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
