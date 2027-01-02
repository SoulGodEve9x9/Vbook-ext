load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return Response.error("Không tải được trang video RedTube");
    var structured = jsonLd(doc);
    var name = metaContent(doc, "og:title");
    if (!name && structured) name = decodeText(structured.name);
    if (!name) name = decodeText(doc.select("h1").first().text());
    if (!name) return Response.error("Không tìm thấy tiêu đề video RedTube");
    var cover = metaContent(doc, "og:image");
    if (!cover && structured) cover = String(structured.thumbnailUrl || "");
    var author = clean(doc.select(".video-infobox-uploader-name a").first().text());
    if (!author && structured) {
        var uploader = String(structured.description || "").match(/Uploaded by ([^-]+?) -/);
        if (uploader) author = clean(uploader[1]);
    }
    var seconds = parseInt(metaContent(doc, "og:video:duration") || "0", 10);
    var duration = "";
    if (seconds > 0) {
        var minutes = Math.floor(seconds / 60);
        var rest = seconds % 60;
        duration = minutes + ":" + (rest < 10 ? "0" : "") + rest;
    }
    var rawDescription = structured ? String(structured.description || "") : "";
    var description = clean(rawDescription.replace(/^Watch video .*? on Redtube, home of free /, ""));
    var genres = [];
    var category = rawDescription.match(/home of free (.+?) porn videos/i);
    if (category && category[1]) genres.push({title: category[1], input: category[1], script: "search.js"});
    var info = ["Thời lượng: " + duration, "Đăng bởi: " + author, "Mô tả: " + description];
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
