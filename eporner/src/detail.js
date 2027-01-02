load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return Response.error("Không tải được trang video Eporner");
    var name = metaContent(doc, "og:title").replace(/\s*-\s*EPORNER\s*$/i, "");
    if (!name) name = decodeText(doc.select("#video-info h1").first().text());
    if (!name) return Response.error("Không tìm thấy tiêu đề video Eporner");
    var cover = metaContent(doc, "og:image");
    var duration = clean(doc.select(".vid-length").first().text());
    var quality = clean(doc.select(".vid-quality").first().text());
    var author = clean(doc.select("#video-info-tags li.vit-uploader a").first().text());
    if (!author) author = clean(doc.select("#video-info-tags li.vit-channel a").first().text());
    var tags = [];
    var seen = {};
    var anchors = doc.select("#video-info-tags li.vit-category a, #video-info-tags li.vit-tag a");
    for (var i = 0; i < anchors.length; i++) {
        var tag = decodeText(anchors.get(i).text());
        if (tag && !seen[tag]) {
            seen[tag] = true;
            tags.push(tag);
        }
    }
    var genres = [];
    for (var j = 0; j < tags.length; j++) {
        genres.push({title: tags[j], input: tags[j], script: "search.js"});
    }
    var info = ["Thời lượng: " + duration + " · Chất lượng: " + quality, "Đăng bởi: " + author, "Thể loại: " + tags.join(", ")];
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
