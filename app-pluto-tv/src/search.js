load('config.js');
function execute(query, page) {
    query = String(query || "6018833064d99100075a1e8a");
    let pn = parseInt(page, 10) || 1;
    if (/^[0-9a-f]{24}$/.test(query)) {
        let j = apiGet("https://service-vod.clusters.pluto.tv",
            "/v4/vod/categories/" + query + "/items?offset=" + ((pn - 1) * 20) + "&limit=20");
        let items = toItems(j && j.items ? j.items : []);
        if (!items.length) return Response.error("Không lấy được danh sách");
        return Response.success(items, items.length >= 20 ? String(pn + 1) : "");
    }
    let j = apiGet("https://service-media-search.clusters.pluto.tv", "/v1/search?q=" + encodeURIComponent(query) + "&limit=20");
    let data = j && j.data ? j.data : [];
    let items = [];
    data.forEach(function (v) {
        let id = v.id || v._id;
        if (!id || !v.name || (v.type && v.type !== "movie")) return;
        items.push({ name: v.name, cover: coverOf(v), link: BASE_URL + "/on-demand/movies/" + id + "?type=" + (v.type || "movie"),
            description: v.genre || "", tag: "" });
    });
    if (!items.length) return Response.error("Không có kết quả");
    return Response.success(items, "");
}
