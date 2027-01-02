load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = getDoc(BASE_URL + "/categories");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/^https:\/\/www\.tnaflix\.com\/([a-z0-9-]+-porn)$/);
                if (!m) continue;
                title = title.replace(/\s+[\d.]+[KM]$/, "");
                var input = "/" + m[1] + "/{page1}";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "Amateur", input: "/amateur-porn/{page1}", script: "search.js" },
        { title: "Asian", input: "/asian-porn/{page1}", script: "search.js" },
        { title: "Anal", input: "/anal-porn/{page1}", script: "search.js" },
        { title: "BBW", input: "/bbw-porn/{page1}", script: "search.js" },
        { title: "Blonde", input: "/blonde-porn/{page1}", script: "search.js" },
        { title: "Brunette", input: "/brunette-porn/{page1}", script: "search.js" },
        { title: "Cartoon", input: "/cartoon-porn/{page1}", script: "search.js" },
        { title: "Celebrity", input: "/celebrity-porn/{page1}", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
