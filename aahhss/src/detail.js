load("config.js");
function execute(url) {
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var img = doc.select("#fmimg img").first();
        var cover = img ? (img.attr("data-original") || img.attr("src")) : "";
        if (cover && cover.indexOf("http") !== 0) cover = BASE_URL + cover;
        var author = doc.select("#info p a").first();
        return Response.success({
            name: doc.select("#info h1").text(),
            cover: cover,
            author: author ? author.text() : "",
            description: doc.select("#intro").html(),
            detail: doc.select("#info").text(),
            host: BASE_URL
        });
    }
    return null;
}
