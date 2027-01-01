
let BASE_URL = "https://manhwa18.net";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
function cleanText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function propsOf(doc) {
    let raw = doc.select("[data-page]").attr("data-page");
    if (!raw) return null;
    try { return JSON.parse(raw).props; } catch (e) { return null; }
}
function itemOf(m) {
    if (!m || !m.slug || !m.name) return null;
    return { name: m.name, cover: m.cover_url || (m.cover_image && m.cover_image.src) || "", link: BASE_URL + "/manga/" + m.slug };
}
function listingFromProps(props) {
    let out = []; let seen = {};
    function addList(list) {
        if (!list) return;
        for (let i = 0; i < list.length; i++) {
            let it = itemOf(list[i]);
            if (it && !seen[it.link]) { seen[it.link] = true; out.push(it); }
        }
    }
    if (props.paginate && props.paginate.data) addList(props.paginate.data);
    addList(props.latestManhwaMain); addList(props.latestUncensored); addList(props.popularManga); addList(props.featuredManga);
    return out;
}
