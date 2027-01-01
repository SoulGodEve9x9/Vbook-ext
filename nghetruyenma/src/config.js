let BASE_URL = "https://nghetruyenma.net";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}
let AJAX_AUDIO = true;

function wpCover(post) {
    try {
        let media = post._embedded["wp:featuredmedia"][0];
        return media.source_url || "";
    } catch (e) { return ""; }
}
function wpItems(posts) {
    let items = [];
    for (let i = 0; i < posts.length; i++) {
        items.push({
            name: stripTags(posts[i].title.rendered), link: posts[i].link,
            cover: wpCover(posts[i]),
            description: stripTags(posts[i].excerpt ? posts[i].excerpt.rendered : "").substring(0, 300)
        });
    }
    return items;
}
function slugOf(url) {
    let clean = String(url).split("#")[0].split("?")[0].replace(/\/+$/, "");
    let parts = clean.split("/");
    let last = parts[parts.length - 1];
    return last.replace(/\.html$/, "");
}
function mp3Links(html) {
    let out = [];
    let seen = {};
    let re = /https?:(?:\\?\/){2}[^"'\s<>]+?\.mp3(?:\?[^"'\s<>]*)?/gi;
    let m;
    let text = decodeEntities(String(html || ""));
    while ((m = re.exec(text)) !== null) {
        let u = m[0].replace(/\\/g, "");
        if (!seen[u]) { seen[u] = 1; out.push(u); }
    }
    return out;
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
