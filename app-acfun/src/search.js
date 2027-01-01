load('config.js');
function execute(query, page) {
    query = String(query || "0");
    if (/^\d+$/.test(query)) {
        let items = rankItems(query, 30);
        if (!items.length) return Response.error("Không lấy được danh sách");
        return Response.success(items, "");
    }
    return Response.error("AcFun search API cần chữ ký app; dùng mục thể loại/bảng xếp hạng");
}
