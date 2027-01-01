load('config.js');
function execute(url) {
    let q = parseQuery(url);
    let genres = [];
    if (q.g) {
        q.g.split(",").forEach(function (g) {
            g = g.trim();
            if (g) genres.push({ title: g, input: "cat:" + g, script: "search.js" });
        });
    }
    return Response.success({
        name: q.t || "UAA Video",
        author: q.a || "UAA",
        cover: q.c || "",
        description: q.d || "",
        detail: q.g || "",
        url: url,
        type: "video",
        format: "stream",
        ongoing: false,
        genres: genres
    });
}
