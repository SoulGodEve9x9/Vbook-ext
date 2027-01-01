load('config.js');
function execute(input, page) {
    page = page || 1;
    let kind = String(input || "ranking");
    if (kind === "ranking" || kind === "free" || kind === "new") {
        let filter = kind === "free" ? "free" : "all";
        let data = apiList("/v2/content-list/ranking?rankType=realtime&filter=" + filter + "&limit=30");
        if (!data && kind === "free") data = apiList("/v2/content-list/ranking?rankType=realtime&filter=all&limit=30");
        if (!data) return Response.error("Không tải được danh sách Lezhin");
        let items = mapItems(data);
        if (items.length === 0) return Response.error("Danh sách trống");
        return Response.success(items);
    }
    // genre/tag input: use advanced-search by tag keyword
    let data2 = apiList("/v2/advanced-search?q=" + encodeURIComponent(kind) + "&t=tag&order=popular&offset=" + ((page - 1) * 30) + "&limit=30");
    if (!data2) return Response.error("Không tải được thể loại");
    return Response.success(mapItems(data2), page + 1);
}
