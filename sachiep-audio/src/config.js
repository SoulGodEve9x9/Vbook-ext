let BASE_URL = "https://www.sachiep.site";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).replace(/&amp;/g, "&");
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") !== 0) return BASE_URL + "/" + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}
function absUrl(url) {
    if (!url) return "";
    url = String(url).replace(/&amp;/g, "&").trim();
    if (!url || url.indexOf("data:") === 0) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.indexOf("http") === 0) return url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return BASE_URL + "/" + url;
}
function cleanText(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function parseList(doc) {
    let items = []; let seen = {};
    doc.select("a[href]").forEach(function (el) {
        let link = absUrl(el.attr("href")).split("?")[0];
        if (!/\/\d{4}\/\d{2}\/[^/]+\.html$/.test(link)) return;
        let img = el.select("img").first();
        let cover = absUrl(img.attr("data-src") || img.attr("src") || "");
        let name = cleanText(el.attr("title") || img.attr("alt") || el.text());
        if (seen[link]) {
            for (let i = 0; i < items.length; i++) if (items[i].link === link) {
                if (!items[i].cover && cover) items[i].cover = cover;
                if (name.length > items[i].name.length && name.length < 160) items[i].name = name;
            }
            return;
        }
        if (!name || name.length > 200) return;
        seen[link] = 1;
        items.push({ name: name, cover: cover, link: link, description: "", tag: "" });
    });
    return items;
}
