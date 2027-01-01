load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0 || query === "") {
        let url = pageUrl(query === "" ? BASE_URL + "/" : normalizeUrl(query), page);
        let doc = fetchDoc(url);
        if (!doc) return Response.error("Cannot load list");
        let items = parseList(doc);
        return Response.success(items, items.length >= 5 ? String(parseInt(page) + 1) : "");
    }
    let response = fetch(BASE_URL + "/home-api/search?q=" + encodeURIComponent(query), { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let json = response.json();
    let raw = json.items || [];
    let items = [];
    for (let i = 0; i < raw.length; i++) {
        items.push({ name: raw[i].title || "", cover: raw[i].image || "", link: raw[i].url || "", description: raw[i].meta || "", tag: raw[i].type_label || "" });
    }
    return Response.success(items, "");
}
