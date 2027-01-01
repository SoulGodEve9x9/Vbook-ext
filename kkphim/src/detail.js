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
    let parts = [];
    if (movie.origin_name) parts.push(movie.origin_name);
    if (movie.year) parts.push(String(movie.year));
    if (movie.episode_current) parts.push(movie.episode_current + (movie.episode_total ? " / " + movie.episode_total + " tập" : ""));
    if (movie.status) parts.push(movie.status === "completed" ? "Hoàn thành" : "Đang cập nhật");
    if (movie.lang) parts.push(movie.lang);
    if (movie.quality) parts.push(movie.quality);
    if (movie.country && movie.country.length) parts.push(movie.country.map(function (c) { return c.name; }).join(", "));
    if (movie.actor && movie.actor.length) parts.push("Diễn viên: " + movie.actor.slice(0, 4).join(", "));
    return Response.success({
        name: movie.name || "", author: ((movie.director || []).filter(function (x) { return x && !/Đang cập nhật|Hoàn thành|Updating/i.test(x); }).length ? (movie.director || []).filter(function (x) { return x && !/Đang cập nhật|Hoàn thành|Updating/i.test(x); }) : (movie.actor || []).slice(0, 3)).join(", "),
        cover: movie.poster_url || movie.thumb_url || "",
        description: movie.content || "",
        detail: parts.join(" · "),
        url: BASE_URL + "/phim/" + slug, type: "video", format: "series",
        ongoing: movie.status !== "completed", genres: genres
    });
}
