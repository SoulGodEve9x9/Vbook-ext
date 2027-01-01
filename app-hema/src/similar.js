load('config.js');
// bookInfoVoList related titles from the detail payload.
function execute(url) {
    let pp = dramaData(url);
    if (!pp) return Response.error("Không tải được phim liên quan");
    let selfId = pp.bookInfoVo ? String(pp.bookInfoVo.bookId) : "";
    let items = mapBooks(pp.bookInfoVoList || []).filter(function (item) {
        return item.link !== BASE + "/drama/" + selfId;
    });
    return Response.success(items.slice(0, 12));
}
