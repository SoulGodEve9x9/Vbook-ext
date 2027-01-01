// Wikimedia history extension (Nahona) - Rhino-safe, official API, free/guest
let BASE_URL = "https://zh.wikisource.org";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let API_URL = BASE_URL + "/w/api.php";
let FALLBACK_COVER = "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Wikisource-logo.svg/400px-Wikisource-logo.svg.png";
let TOC_NAME = "全文";
let HOME_TABS = [{"title": "史记 Sử Ký", "input": "intitle:史记"}, {"title": "资治通鉴 Tư Trị Thông Giám", "input": "intitle:资治通鉴"}, {"title": "汉书 Hán Thư", "input": "intitle:汉书"}, {"title": "三国志 Tam Quốc Chí", "input": "intitle:三国志"}];
let GENRE_TABS = [{"title": "史记", "input": "intitle:史记"}, {"title": "资治通鉴", "input": "intitle:资治通鉴"}, {"title": "汉书", "input": "intitle:汉书"}];
function api(params) {
    let qs = [];
    for (let k in params) qs.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
    let url = API_URL + "?" + qs.join("&");
    let headers = { "User-Agent": "Nahona-vBook-history/1.0 (free reading extension)" };
    let response = fetch(url, { headers: headers });
    if (!response.ok) response = fetch(url, { headers: headers });
    if (!response.ok) return null;
    try { return response.json(); } catch (e) { return null; }
}
function titleOf(url) {
    let m = (url || "").split("#")[0].split("?")[0].match(/\/wiki\/(.+)$/);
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
    if (!data) return { items: [], next: "", error: "api" };
    if (!data.query || !data.query.pages) return { items: [], next: "" };
    let pages = [];
    for (let id in data.query.pages) pages.push(data.query.pages[id]);
    pages.sort(function (a, b) { return (a.index || 99) - (b.index || 99); });
    let rawCount = pages.length;
    pages = pages.filter(function (p) {
        return !/(判决书|裁定书|纠纷|法院|信用卡|民间借贷|民事一审|民事二审)/.test(p.title);
    });
    let bare = query.replace(/^intitle:/, "");
    pages.sort(function (a, b) {
        let sa = a.title === bare ? 0 : (a.title.indexOf(bare) === 0 ? 1 : 2);
        let sb = b.title === bare ? 0 : (b.title.indexOf(bare) === 0 ? 1 : 2);
        return sa - sb;
    });
    let items = pages.map(function (p) {
        return {
            name: p.title, link: linkOf(p.title),
            cover: p.thumbnail ? p.thumbnail.source : FALLBACK_COVER,
            description: cleanText(p.extract || ""), tag: ""
        };
    });
    return { items: items, next: rawCount >= 30 ? String(page + 1) : "" };
}
