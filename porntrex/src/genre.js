load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = getDoc(BASE_URL + "/categories/");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/\/categories\/([a-z0-9-]+)\/$/);
                if (!m) continue;
                var input = "/categories/" + m[1] + "/{page1}/";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "Amateur", input: "/categories/amateur/{page1}/", script: "search.js" },
        { title: "Asian", input: "/categories/asian/{page1}/", script: "search.js" },
        { title: "Homemade", input: "/categories/homemade/{page1}/", script: "search.js" },
        { title: "Milf", input: "/categories/milf/{page1}/", script: "search.js" },
        { title: "Teen", input: "/categories/teen/{page1}/", script: "search.js" },
        { title: "Lesbian", input: "/categories/lesbian/{page1}/", script: "search.js" },
        { title: "Blonde", input: "/categories/blonde/{page1}/", script: "search.js" },
        { title: "Brunette", input: "/categories/brunette/{page1}/", script: "search.js" },
        { title: "4K", input: "/categories/4k-porn/{page1}/", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
