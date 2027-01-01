load('config.js');
function dramaId(url) { let m = String(url).match(/[?&]id=(\d+)/); return m ? m[1] : ""; }
function execute(url) {
    let id = dramaId(url);
    let response = fetch(BASE_URL + "/api/DramaList/Drama/" + id + "?isq=false", { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let json = response.json();
    return Response.success({
        name: json.title || "", author: json.country || "", cover: json.thumbnail || "",
        description: json.description || "", detail: [json.country || "", json.status || "", json.releaseDate ? String(json.releaseDate).substring(0, 4) : "", json.episodesCount ? json.episodesCount + " tập" : ""].filter(function (x) { return x; }).join(" · "),
        url: url, type: "video", format: "series", ongoing: json.status !== "Completed", genres: []
    });
}
