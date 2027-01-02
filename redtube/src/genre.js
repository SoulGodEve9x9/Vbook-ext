load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = fetchDoc(BASE_URL + "/categories", BASE_URL + "/");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/^\/redtube\/([a-z0-9-]+)$/);
                if (!m) continue;
                var input = href + "?page={page}";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "Amateur", input: "/redtube/amateur?page={page}", script: "search.js" },
        { title: "Asian", input: "/redtube/asian?page={page}", script: "search.js" },
        { title: "Anal", input: "/redtube/anal?page={page}", script: "search.js" },
        { title: "BBW", input: "/redtube/bbw?page={page}", script: "search.js" },
        { title: "Big Ass", input: "/redtube/bigass?page={page}", script: "search.js" },
        { title: "Big Tits", input: "/redtube/bigtits?page={page}", script: "search.js" },
        { title: "Blonde", input: "/redtube/blonde?page={page}", script: "search.js" },
        { title: "Brunette", input: "/redtube/brunette?page={page}", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
