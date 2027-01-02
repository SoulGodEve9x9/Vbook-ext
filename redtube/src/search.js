load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        var listing = fetchListing(query, pageNo);
        if (!listing) return Response.error("Không tải được danh sách RedTube");
        return Response.success(listing.items, listing.next);
    }
    var url = BASE_URL + "/?search=" + encodeURIComponent(query).replace(/%20/g, "+");
    if (pageNo > 1) url += "&page=" + pageNo;
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return Response.error("Không tải được kết quả tìm kiếm RedTube");
    var r = parseListing(doc);
    return Response.success(r.items, r.hasNext ? String(pageNo + 1) : "");
}
