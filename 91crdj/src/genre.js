load('config.js');
// Categories + real tag pages (/biaoqian/<slug>/) linked from the home page.
function execute() {
    let genres = SITE.tabs.map(function (t) {
        return { title: t[0], input: t[1], script: "search.js" };
    });
    let r = fetchPage(BASE_URL + "/");
    if (r.ok) {
        let seen = {};
        r.html().select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            let label = (a.text() || "").trim();
            if (/^\/biaoqian\/[a-z0-9-]+\/$/.test(href) && label && label.length <= 8 && !seen[href]) {
                seen[href] = true;
                genres.push({ title: label, input: href + "page/{page}/", script: "search.js" });
            }
        });
    }
    return Response.success(genres);
}
