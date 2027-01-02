load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var doc = fetchGbk(url, SITE + "/");
    if (!doc) return Response.error("Không tải được chương haitangwx");
    var content = doc.select("#content").first();
    if (!content) return Response.error("Không tìm thấy nội dung chương haitangwx");
    var html = content.html();
    if (!clean(content.text())) return Response.error("Nội dung chương haitangwx rỗng");
    return Response.success(html);
}
