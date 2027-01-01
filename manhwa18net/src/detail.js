load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let props = propsOf(response.html());
    if (!props || !props.manga) return Response.error("No manga data");
    let m = props.manga;
    let genres = [];
    let gs = m.genres || [];
    for (let i = 0; i < gs.length; i++) {
        let slug = (gs[i].name || "").toLowerCase().replace(/\s+/g, "-");
        genres.push({ title: gs[i].name, input: "/genre/" + slug, script: "search.js" });
    }
    let desc = cleanText((m.pilot || "").replace(/<[^>]+>/g, " "));
    return Response.success({
        name: m.name, author: "", cover: m.cover_url || "", description: desc, detail: desc,
        url: url, type: "comic", format: "comic", ongoing: true, genres: genres
    });
}
