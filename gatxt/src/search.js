load('config.js');
function execute(query, page) {
    query = query || ""; page = page || "1";
    let doc = null; let url = "";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
        doc = fetchDoc(url);
    } else if (SEARCH && SEARCH.method === "POST") {
        url = BASE_URL + SEARCH.url;
        let bodyParts = [];
        if (SEARCH.extra) { for (let k in SEARCH.extra) bodyParts.push(encodeURIComponent(k) + "=" + encodeURIComponent(SEARCH.extra[k])); }
        bodyParts.push(encodeURIComponent(SEARCH.field) + "=" + encodeURIComponent(query));
        let response = fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/" }, body: bodyParts.join("&") });
        if (!response.ok) return Response.error("HTTP " + response.status);
        doc = response.html(CHARSET);
    } else if (SEARCH) {
        let q = SEARCH.escape ? escape(query) : encodeURIComponent(query);
        url = SEARCH.url.replace("{q}", q).replace("{page}", page);
        if (url.indexOf("http") !== 0) url = BASE_URL + url;
        doc = fetchDoc(url);
    } else {
        return Response.error("Site has no usable search; use genre/home");
    }
    if (!doc) return Response.error("Fetch failed: " + url);
    let items = parseItems(doc, url);
    if (ENRICH_COVER) {
        for (let i = 0; i < items.length && i < 20; i++) {
            if (!items[i].cover) {
                let d = fetchDoc(items[i].link);
                if (d) {
                    let c = d.select('meta[property="og:image"]').attr("content") || d.select(".pic img").first().attr("src") || "";
                    if (c) items[i].cover = absUrl(c, items[i].link);
                }
            }
        }
    }
    let next = "";
    if (items.length > 0 && PAGE_MODE !== "none" && (hasNext(doc, page) || items.length >= 20)) next = String(parseInt(page) + 1);
    return Response.success(items, next);
}
