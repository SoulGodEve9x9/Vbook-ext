load('config.js');
function slugOf(url) {
    let m = String(url).match(/\/phim\/([^\/\?#]+)/);
    return m ? m[1] : "";
}
function execute(url) {
    let slug = slugOf(url);
    let response = fetch("https://phimapi.com/phim/" + slug, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let movie = response.json().movie || {};
    let genres = [];
    let cats = movie.category || [];
    for (let i = 0; i < cats.length; i++) {
        genres.push({ title: cats[i].name, input: "the-loai/" + cats[i].slug, script: "search.js" });
    }
    return Response.success({
        name: movie.name || "", author: (movie.director || []).join(", "),
        cover: movie.poster_url || movie.thumb_url || "",
        description: movie.content || "",
        detail: (movie.origin_name || "") + " " + (movie.year || "") + " " + (movie.quality || "") + " " + (movie.lang || ""),
        url: BASE_URL + "/phim/" + slug, type: "video", format: "series",
        ongoing: movie.status !== "completed", genres: genres
    });
}
