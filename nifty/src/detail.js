load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url), slug = url.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
        var name = humanize(slug);
        if (!name) return Response.error("Đường dẫn Nifty không hợp lệ");
        var parts = url.replace(/^https?:\/\/[^/]+\/nifty\//, "").split("/");
        var genres = [];
        if (parts.length >= 2 && parts[0] && parts[1]) genres = [humanize(parts[0]), humanize(parts[1])];
        var base = url.replace(/[?#].*$/, "").replace(/\/+$/, "") + "/";
        var chapters = chapterLinks(doc, base).length || 1;
        var authorNode = doc.select("a[href*='authors.html#']").first();
        var author = authorNode ? clean(authorNode.text()) : "";
        return Response.success({
            name: name,
            author: author,
            cover: "",
            description: "Truyện nhiều chương trong kho lưu trữ Nifty. " + (chapters ? chapters + " tệp chương được liệt kê." : ""),
            detail: "Phân loại: " + genres.join(" / ") + "<br>Số chương: " + chapters,
            genres: genres,
            url: url,
            type: "novel",
            format: "text",
            ongoing: true
        });
    } catch (error) {
        return Response.error("Lỗi Nifty: " + String(error));
    }
}
