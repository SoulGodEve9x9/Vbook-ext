function execute(url) {
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var name = doc.select("h1").text();
        var author = "";
        var first = doc.select(".list-group .list-group-item a").first();
        if (first) {
            var m = first.text().match(/\u4f5c\u8005\uff1a(.+)$/);
            if (m) author = m[1].trim();
        }
        var desc = doc.select("meta[name=description]").attr("content");
        return Response.success({
            name: name,
            cover: "https://www.book18.org/logo.png",
            author: author,
            detail: author ? ("\u4f5c\u8005: " + author) : "",
            description: desc || "",
            host: "https://www.book18.org"
        });
    }
    return null;
}
