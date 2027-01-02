load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = fetchDoc(BASE_URL + "/cat/all/", BASE_URL + "/");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/^\/cat\/([a-z0-9-]+)\/$/);
                if (!m || m[1] === "all") continue;
                for (var k = 1; k <= 4; k++) {
                    if (title.length > 2 * k && title.substring(k, 2 * k) === title.substring(0, k)) { title = title.substring(k); break; }
                }
                var input = href + "{page1}/";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "Amateur", input: "/cat/amateur/{page1}/", script: "search.js" },
        { title: "Asian", input: "/cat/asian/{page1}/", script: "search.js" },
        { title: "Milf", input: "/cat/milf/{page1}/", script: "search.js" },
        { title: "Lesbian", input: "/cat/lesbian/{page1}/", script: "search.js" },
        { title: "Anal", input: "/cat/anal/{page1}/", script: "search.js" },
        { title: "Big Tits", input: "/cat/big-tits/{page1}/", script: "search.js" },
        { title: "HD 1080p", input: "/cat/hd-1080p/{page1}/", script: "search.js" },
        { title: "4K", input: "/cat/4k-porn/{page1}/", script: "search.js" },
        { title: "AI", input: "/cat/ai/{page1}/", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
