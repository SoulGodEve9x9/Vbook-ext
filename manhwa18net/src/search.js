load('config.js');
function execute(query, page) {
    query = query || "";
    let pageNum = parseInt(page) || 1;
    if (query && query.length >= 2 && query.indexOf("/") !== 0 && query.indexOf("http") !== 0) {
        let r = fetch(BASE_URL + "/action/search?q=" + encodeURIComponent(query), { headers: { "Referer": BASE_URL + "/" } });
        if (!r.ok) return Response.error("HTTP " + r.status);
        let data = r.json().data || [];
        let out = [];
        for (let i = 0; i < data.length; i++) { let it = itemOf(data[i]); if (it) out.push(it); }
        return Response.success(out, "");
    }
    let url = query ? normalizeUrl(query) : BASE_URL + "/manga-list";
    if (pageNum > 1) url += (url.indexOf("?") === -1 ? "?" : "&") + "page=" + pageNum;
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = propsOf(response.html());
    if (!props) return Response.error("No page data");
    let items = listingFromProps(props);
    let next = "";
    if (props.paginate && props.paginate.current_page < props.paginate.last_page) next = String(pageNum + 1);
    return Response.success(items, next);
}
