load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = buildPageUrl(normalizeUrl(query), page);
    } else if (SEARCH_TEMPLATE) {
        url = BASE_URL + SEARCH_TEMPLATE.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
        if (SEARCH_TEMPLATE.indexOf("{page}") === -1 && parseInt(page) > 1) url = buildPageUrl(url, page);
    } else {
        if (parseInt(page) > 1) return Response.success([], "");
        let pages = ["/gallery/", "/military/", "/t/%E5%8F%98%E6%B3%95%E4%B8%8E%E6%94%B9%E9%9D%A9/"];
        let found = [], seen = {};
        for (let i = 0; i < pages.length; i++) {
            let u = BASE_URL + pages[i];
            let resp = fetch(u);
            if (!resp.ok) continue;
            resp.html().select("a[href]").forEach(function (a) {
                let href = absUrl(a.attr("href"), u).split("#")[0];
                if (!/^\/(p|e)\/[^/]+\/$/.test(pathOf(href)) || seen[href]) return;
                let name = titleFrom(a);
                let extra = cleanText(a.text());
                if (name.indexOf(query) === -1 && extra.indexOf(query) === -1) return;
                seen[href] = 1;
                found.push({ name: name, link: href, cover: coverFromContainer(a, u), description: "", tag: "" });
            });
        }
        if (!found.length) return Response.error("Không tìm thấy \"" + query + "\" trên Sơn Hà Tuế Thì");
        return Response.success(found.slice(0, 60), "");
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let items = parseList(doc, url);
    let next = "";
    if (items.length >= 3 && (hasNextPage(doc, page) || (FORCE_NEXT_MIN > 0 && items.length >= FORCE_NEXT_MIN))) {
        next = String(parseInt(page) + 1);
    }
    return Response.success(items, next);
}
