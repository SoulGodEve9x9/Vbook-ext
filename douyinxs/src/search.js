load("config.js");

function execute(key) {
    let response = fetch(BASE_URL + "/search/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/" },
        body: "searchkey=" + encodeURIComponent(key)
    });

    if (response.ok) {
        let doc = response.html();
        const books = [];
        doc.select(".read_book .bookbox").forEach(function (e) {
            books.push({
                name: e.select("h4").first().text(),
                link: BASE_URL + e.select("a").first().attr("href"),
                cover: e.select("a img").attr("src") || (BASE_URL + "/nocover.jpg"),
                description: e.select(".update a").text(),
                host: BASE_URL
            });
        });
        return Response.success(books);
    }

    return null;
}
