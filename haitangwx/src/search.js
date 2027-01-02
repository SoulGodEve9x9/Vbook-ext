load('config.js');
load('gbk.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        var listing = fetchListing(query, pageNo);
        if (!listing) return Response.error("Không tải được danh sách Hải Đường Văn Học");
        return Response.success(listing.items, listing.next);
    }
    var url = SITE + "/modules/article/search.php?searchkey=" + encodeGbk(query);
    var doc = fetchGbk(url, SITE + "/");
    if (!doc) return Response.error("Không tải được kết quả tìm kiếm haitangwx");
    if (doc.text().indexOf("两次搜索的间隔时间不得少于") !== -1) {
        return Response.error("海棠文学 giới hạn tìm kiếm 30 giây một lần. Vui lòng thử lại sau ít phút.");
    }
    var r = parseListing(doc);
    return Response.success(r.items, "");
}
