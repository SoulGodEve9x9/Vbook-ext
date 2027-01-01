load("config.js");
function execute(key, page) {
    if (!page) page = 1;
    var response = fetch(BASE_URL + "/q/" + encodeURIComponent(key) + "?page=" + page);
    if (response.ok) {
        var doc = response.html();
        var books = [];
        doc.select(".list-group .list-group-item a").forEach(function (e) {
            var href = e.attr("href");
            if (href && href.indexOf("/chapters/") === 0) {
                books.push({ name: e.text(), link: BASE_URL + href, cover: BASE_URL + "/logo.png", host: BASE_URL });
            }
        });
        return Response.success(books, (parseInt(page) + 1).toString());
    }
    return null;
}
