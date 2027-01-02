load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = fetchDoc(BASE_URL + "/tags", BASE_URL + "/");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/^\/search\/([A-Za-z][A-Za-z0-9+_-]{2,30})$/);
                if (!m) continue;
                var input = href + "/{page0}";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "Amateur", input: "/search/amateur/{page0}", script: "search.js" },
        { title: "Milf", input: "/search/milf/{page0}", script: "search.js" },
        { title: "Teen", input: "/search/teen/{page0}", script: "search.js" },
        { title: "Anal", input: "/search/anal/{page0}", script: "search.js" },
        { title: "Lesbian", input: "/search/lesbian/{page0}", script: "search.js" },
        { title: "Asian", input: "/search/asian/{page0}", script: "search.js" },
        { title: "Big Tits", input: "/search/big+tits/{page0}", script: "search.js" },
        { title: "Homemade", input: "/search/homemade/{page0}", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
