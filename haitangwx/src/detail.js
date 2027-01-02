load('config.js');

function execute(url) {
    url = bookUrl(url);
    var doc = fetchGbk(url, SITE + "/");
    if (!doc) return Response.error("Không tải được trang chi tiết haitangwx");
    var name = firstText(doc, ".articleinfo .p1 h1");
    if (!name) return Response.error("Không tìm thấy tên truyện");
    var author = firstText(doc, ".articleinfo .p1 .author a");
    if (!author) author = firstText(doc, ".articleinfo .p1 .author").replace(/^作者[:：]\s*/, "");
    var category = "";
    var infoParagraphs = doc.select(".articleinfo .p2 p");
    for (var i = 0; i < infoParagraphs.length; i++) {
        var value = clean(infoParagraphs.get(i).text());
        if (value.indexOf("类型") === 0) {
            category = value.replace(/^类型[:：]\s*/, "");
            break;
        }
    }
    var description = firstText(doc, ".articleinfo .p3");
    var latest = firstText(doc, ".articleinfo .p4 a");
    var img = doc.select(".articleinfo .l img").first();
    var cover = img ? absUrl(img.attr("src"), SITE + "/") : coverForLink(url);

    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: description,
        detail: [
            "作者: " + author,
            "类型: " + category,
            "最新章节: " + latest
        ].join("\n"),
        url: url,
        type: "novel",
        format: "novel",
        ongoing: true,
        locale: "zh-CN"
    });
}
