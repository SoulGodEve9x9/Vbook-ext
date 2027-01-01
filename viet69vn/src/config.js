let LIST_PATH = "/phim-sex-moi";
let SEARCH_PATH = "/phim-sex-tim-kiem?q=";
let BASE_URL = "https://viet69vn.com";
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
        let link = absUrl(el.attr("href"));
        if (!/\/phim-sex\/[^/]+$/.test(link.split("?")[0])) return;
        let img = el.select("img").first();
        let cover = absUrl(img.attr("data-src") || img.attr("data-original") || img.attr("src") || "");
        if (cover.indexOf("perf-thumb") !== -1) {
            let m = cover.match(/[?&]src=([^&]+)/);
            if (m) { try { cover = BASE_URL + decodeURIComponent(m[1]); } catch (e) {} }
        }
        let name = cleanText(el.attr("title") || img.attr("alt") || el.text());
        if (seen[link]) {
            for (let i = 0; i < items.length; i++) if (items[i].link === link) {
                if (!items[i].cover && cover) items[i].cover = cover;
                if (name.length > items[i].name.length) items[i].name = name;
            }
            return;
        }
        if (!name) return;
        seen[link] = 1;
        items.push({ name: name, cover: cover, link: link, description: "", tag: "" });
    });
    return items;
}
