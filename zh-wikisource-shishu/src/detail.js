load('config.js');
function execute(url) {
    let title = titleOf(url);
    let data = api({
        action: "query", format: "json", titles: title, redirects: "1",
        prop: "pageimages|extracts|categories", piprop: "thumbnail", pithumbsize: "600",
        exintro: "1", explaintext: "1", exchars: "1200", cllimit: "20", clshow: "!hidden"
    });
    if (!data || !data.query || !data.query.pages) return Response.error("Không lấy được bài");
    let page = null;
    for (let id in data.query.pages) page = data.query.pages[id];
    if (!page || page.missing !== undefined) return Response.error("Bài không tồn tại");
    let genres = [];
    if (page.categories) {
        page.categories.forEach(function (c) {
            let t = c.title.replace(/^[^:]+:/, "");
            if (/\(提及\)|^\d+年|使用.*的条目|维基.*条目/.test(t)) return;
            if (genres.length < 10) genres.push({ title: t, input: t, script: "search.js" });
        });
    }
    return Response.success({
        name: page.title, author: "",
        cover: page.thumbnail ? page.thumbnail.source : FALLBACK_COVER,
        description: cleanText(page.extract || ""),
        detail: genres.map(function (g) { return g.title; }).join(", "),
        url: linkOf(page.title), type: "novel", format: "novel", ongoing: false, genres: genres
    });
}
