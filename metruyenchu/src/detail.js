function execute(url) {
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var name = doc.select("meta[property=og:title]").attr("content").replace(/\s*-\s*Đọc Truyện.*$/, "");
        var cover = doc.select("meta[property=og:image]").attr("content");
        var author = doc.select(".book-info-text a[itemprop=author]").text();
        var genres = [];
        doc.select(".book-info-text .li--genres a").forEach(function (e) { genres.push(e.text()); });
        var desc = doc.select("#gioithieu .scrolltext").html();
        if (!desc) desc = doc.select("meta[property=og:description]").attr("content");
        return Response.success({
            name: name, cover: cover, author: author,
            description: desc,
            detail: "Tác giả: " + author + "<br>Thể loại: " + genres.join(", "),
            host: "https://metruyenchu.com.vn"
        });
    }
    return null;
}
