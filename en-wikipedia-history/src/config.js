// Wikimedia history extension (Nahona) - Rhino-safe, official API, free/guest
let BASE_URL = "https://en.wikipedia.org";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let API_URL = BASE_URL + "/w/api.php";
let FALLBACK_COVER = "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Wikipedia-logo-v2.svg/400px-Wikipedia-logo-v2.svg.png";
let TOC_NAME = "Full article";
let HOME_TABS = [{"title": "Ancient history", "input": "ancient history empire civilization"}, {"title": "Dynasties & empires", "input": "dynasty empire emperor history"}, {"title": "Wars & battles", "input": "war battle history"}, {"title": "Chinese history", "input": "history of China dynasty emperor"}];
let GENRE_TABS = [{"title": "Ancient History", "input": "ancient history"}, {"title": "Empires", "input": "empire history"}, {"title": "Wars", "input": "war battle history"}];
function api(params) {
    let qs = [];
    for (let k in params) qs.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
    let response = fetch(API_URL + "?" + qs.join("&"), {
        headers: { "User-Agent": "Nahona-vBook-history/1.0 (free reading extension)" }
    });
    if (!response.ok) return null;
    return response.json();
}
function titleOf(url) {
    let m = (url || "").split("#")[0].match(/\/wiki\/(.+)$/);
    if (!m) return "";
    try { return decodeURIComponent(m[1]).replace(/_/g, " "); } catch (e) { return m[1].replace(/_/g, " "); }
}
function linkOf(title) {
    return BASE_URL + "/wiki/" + encodeURIComponent(title.replace(/ /g, "_"));
}
function cleanText(t) { return (t || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }
function searchItems(query, page) {
    page = parseInt(page) || 1;
    let data = api({
        action: "query", format: "json", generator: "search",
        gsrsearch: query, gsrnamespace: "0", gsrlimit: "30",
        gsroffset: String((page - 1) * 30),
        prop: "pageimages|extracts", piprop: "thumbnail", pithumbsize: "400",
        exintro: "1", explaintext: "1", exchars: "220", exlimit: "max"
    });
    if (!data || !data.query || !data.query.pages) return { items: [], next: "" };
    let pages = [];
    for (let id in data.query.pages) pages.push(data.query.pages[id]);
    pages.sort(function (a, b) { return (a.index || 99) - (b.index || 99); });
    let items = pages.map(function (p) {
        return {
            name: p.title, link: linkOf(p.title),
            cover: p.thumbnail ? p.thumbnail.source : FALLBACK_COVER,
            description: cleanText(p.extract || ""), tag: ""
        };
    });
    return { items: items, next: items.length >= 30 ? String(page + 1) : "" };
}
