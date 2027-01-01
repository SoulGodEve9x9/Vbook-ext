load('config.js');
// Real subcategories from the category pages: /category/<type>/<slug>.
function execute() {
    let types = [["真人", "/category/real-drama"], ["漫剧", "/category/comic-drama"], ["AI", "/category/ai-drama"]];
    let genres = [];
    let seen = {};
    types.forEach(function (tp) {
        genres.push({ title: tp[0] + "剧 · 全部", input: tp[1] + "?page={page}", script: "search.js" });
        let r = fetchPage(BASE_URL + tp[1]);
        if (!r.ok) return;
        r.html().select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            let label = (a.text() || "").trim();
            if (href.indexOf(tp[1] + "/") !== 0 || !label || label.length > 8 || seen[href]) return;
            seen[href] = true;
            genres.push({ title: tp[0] + " · " + label, input: href + "?page={page}", script: "search.js" });
        });
    });
    if (genres.length <= types.length) {
        return Response.success(SITE.tabs.map(function (t) {
            return { title: t[0], input: t[1], script: "search.js" };
        }));
    }
    return Response.success(genres);
}
