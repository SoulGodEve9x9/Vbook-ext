load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        var listing = fetchListing(query, pageNo);
        if (!listing) return Response.error("Không tải được danh sách XVideos");
        return Response.success(listing.items, listing.next);
    }
    var url = BASE_URL + "/?k=" + encodeURIComponent(query);
    if (pageNo > 1) url += "&p=" + (pageNo - 1);
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return Response.error("Không tải được kết quả tìm kiếm XVideos");
    var r = parseListing(doc);
    return Response.success(r.items, r.hasNext ? String(pageNo + 1) : "");
}
