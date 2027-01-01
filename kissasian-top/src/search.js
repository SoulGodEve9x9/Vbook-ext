load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
    } else if (query === "") {
        url = pageUrl(BASE_URL + "/", page);
    } else {
        let base = BASE_URL + SEARCH_TMPL.replace("{q}", encodeURIComponent(query));
        url = pageUrl(base, page);
    }
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("Cannot load " + url);
    // Search endpoint returns JSON: {status, data:[{title, slug, year, poster_url}]}
    let text = response.text();
    if (text.replace(/^\s+/, "").charAt(0) === "{") {
        try {
            let json = JSON.parse(text);
            let data = (json && json.data) || [];
            if (Array.isArray(data) && data.length && data[0].slug) {
                let items = [];
                data.forEach(function (it) {
                    if (!it.slug || !it.title) return;
                    let slug = it.slug;
                    if (it.year && !new RegExp("-" + it.year + "$").test(slug)) slug = slug + "-" + it.year;
                    items.push({ name: it.title, cover: it.poster_url || it.thumb_url || "",
                                 link: BASE_URL + "/" + slug,
                                 description: it.year ? String(it.year) : "", tag: it.status || "" });
                });
                if (items.length) return Response.success(items, "");
            }
        } catch (error) {}
    }
    let doc = Html.parse(text);
    let items = parseList(doc);
    let hasNext = items.length >= 5 && doc.select("a[href]").size() > 0;
    return Response.success(items, hasNext ? String(parseInt(page) + 1) : "");
}
