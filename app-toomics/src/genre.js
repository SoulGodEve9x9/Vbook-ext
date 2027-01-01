load('config.js');
function execute(input, page) {
    let kind = String(input || "ranking");
    let path = "/en/webtoon/ranking";
    if (kind === "recent") path = "/en/webtoon/recent";
    else if (kind.indexOf("genre/") === 0) path = "/en/webtoon/ranking/" + kind;
    let items = listingPage(path);
    if (!items || items.length === 0) return Response.error("Không tải được danh sách Toomics");
    return Response.success(items);
}
