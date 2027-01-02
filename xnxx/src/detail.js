load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return Response.error("Không tải được trang video XNXX");
    var name = metaContent(doc, "og:title");
    if (!name) name = decodeText(doc.select(".video-title strong").first().text());
    if (!name) return Response.error("Không tìm thấy tiêu đề video XNXX");
    var cover = metaContent(doc, "og:image");
    var metadata = doc.select(".video-title-container .metadata").first();
    var author = metadata ? clean(metadata.select("a").first().text()) : "";
    var metaText = metadata ? clean(metadata.text()) : "";
    var tags = [];
    var tagLinks = doc.select(".video-tags a.is-keyword");
    for (var i = 0; i < tagLinks.length; i++) {
        var tag = clean(tagLinks.get(i).text());
        if (tag) tags.push(tag);
    }
    var genres = [];
    for (var j = 0; j < tags.length; j++) {
        genres.push({title: tags[j], input: tags[j], script: "search.js"});
    }
    var info = ["Thông tin: " + metaText, "Đăng bởi: " + author, "Thể loại: " + tags.join(", ")];
    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: info.join("\n"),
        detail: info.join("<br>"),
        url: url,
        type: "video",
        format: "series",
        ongoing: false,
        genres: genres
    });
}
