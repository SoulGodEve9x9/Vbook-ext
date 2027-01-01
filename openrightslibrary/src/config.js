let BASE_URL = "https://www.openrightslibrary.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function listItems(doc) {
    let byLink = {};
    let order = [];
    doc.select("a[href*='-audiobook/']").forEach(function (a) {
        let href = absUrl(a.attr("href"));
        if (href.indexOf("-audiobook/") === -1) return;
        let img = a.select("img").first();
        let cover = img.attr("src") || img.attr("data-src") || "";
        let name = stripTags(a.attr("title") || img.attr("alt") || a.text())
            .replace(/^Audiobook\\s+/i, "").replace(/\\s+Audiobook$/i, "").trim();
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
function mp3Links(html) {
    let out = [];
    let seen = {};
    let re = /https?:(?:\\?\/){2}[^"'\s<>]+?\.mp3(?:\?[^"'\s<>]*)?/gi;
    let m;
    let text = decodeEntities(String(html || ""));
    // Scope to the book player's own "tracks":[...] payload(s) when present,
    // so mp3s embedded elsewhere on the page (related widgets) cannot leak
    // into this book's TOC. Falls back to whole-page scan for other layouts.
    let scoped = [];
    let trackRe = /"tracks":\[([^\]]*)\]/g;
    let tm;
    while ((tm = trackRe.exec(text)) !== null) scoped.push(tm[1]);
    if (scoped.length) text = scoped.join("\n");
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
