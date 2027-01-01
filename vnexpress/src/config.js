let BASE_URL = "https://vnexpress.net";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}
let HOME_FEED = "/rss/tin-moi-nhat.rss";
let GENRES = [{"title": "Thời sự", "input": "/rss/thoi-su.rss"}, {"title": "Thế giới", "input": "/rss/the-gioi.rss"}, {"title": "Kinh doanh", "input": "/rss/kinh-doanh.rss"}, {"title": "Thể thao", "input": "/rss/the-thao.rss"}, {"title": "Giải trí", "input": "/rss/giai-tri.rss"}];

function tagVal(xml, name) {
    let m = xml.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i"));
    return m ? decodeEntities(m[1].trim()) : "";
}
function parseRss(text) {
    let items = [];
    let parts = String(text || "").split(/<item[\s>]/i);
    for (let i = 1; i < parts.length; i++) {
        let chunk = parts[i].split(/<\/item>/i)[0];
        let title = stripTags(tagVal(chunk, "title"));
        let link = tagVal(chunk, "link").trim();
        if (!title || link.indexOf("http") !== 0) continue;
        let desc = tagVal(chunk, "description");
        let img = desc.match(/<img[^>]+src=["']([^"']+)["']/i)
            || chunk.match(/<media:content[^>]+url=["']([^"']+)["']/i)
            || chunk.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
        items.push({
            name: title, link: link, cover: img ? absUrl(img[1]) : "",
            description: stripTags(desc).substring(0, 300),
            time: tagVal(chunk, "pubDate")
        });
    }
    return items;
}
function feedItems(feedPath) {
    let url = feedPath.indexOf("http") === 0 ? feedPath : BASE_URL + feedPath;
    let text = fetchText(url);
    return text ? parseRss(text) : null;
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
