let BASE_URL = "https://archive.org";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function searchUrl(q, page) {
    return BASE_URL + "/advancedsearch.php?q=" + encodeURIComponent(q) +
        "&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=description&rows=20&page=" + page +
        "&sort[]=downloads+desc&output=json";
}
function docItems(docs) {
    let items = [];
    for (let i = 0; i < docs.length; i++) {
        let d = docs[i];
        items.push({
            name: d.title || d.identifier,
            link: BASE_URL + "/details/" + d.identifier,
            cover: BASE_URL + "/services/img/" + d.identifier,
            author: d.creator || "",
            description: stripTags(d.description || "").substring(0, 300)
        });
    }
    return items;
}
function identifierOf(url) {
    let m = String(url).match(/\/details\/([^/?#]+)/);
    return m ? m[1] : "";
}
function metadata(id) {
    return fetchJson(BASE_URL + "/metadata/" + encodeURIComponent(id));
}
function mp3Files(data) {
    let files = [];
    let all = (data && data.files) || [];
    for (let i = 0; i < all.length; i++) {
        if (/\.mp3$/i.test(all[i].name) && !/_64kb\.mp3$/i.test(all[i].name)) files.push(all[i].name);
    }
    if (!files.length) {
        for (let i = 0; i < all.length; i++) if (/\.mp3$/i.test(all[i].name)) files.push(all[i].name);
    }
    files.sort();
    return files;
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
