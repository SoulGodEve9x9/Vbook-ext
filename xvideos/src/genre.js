load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = fetchDoc(BASE_URL + "/", BASE_URL + "/");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/^\/c\/[A-Za-z0-9_]+-\d+$/);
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
        { title: "Amateur", input: "/c/Amateur-65/{page0}", script: "search.js" },
        { title: "Asian", input: "/c/Asian_Woman-32/{page0}", script: "search.js" },
        { title: "Milf", input: "/c/Milf-19/{page0}", script: "search.js" },
        { title: "Teen", input: "/c/Teen-13/{page0}", script: "search.js" },
        { title: "Lesbian", input: "/c/Lesbian-26/{page0}", script: "search.js" },
        { title: "Big Tits", input: "/c/Big_Tits-23/{page0}", script: "search.js" },
        { title: "Anal", input: "/c/Anal-12/{page0}", script: "search.js" },
        { title: "Creampie", input: "/c/Creampie-40/{page0}", script: "search.js" },
        { title: "Blonde", input: "/c/Blonde-20/{page0}", script: "search.js" },
        { title: "Mature", input: "/c/Mature-38/{page0}", script: "search.js" },
        { title: "AI", input: "/c/AI-239/{page0}", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
