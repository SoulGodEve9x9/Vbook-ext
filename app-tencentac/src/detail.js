load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/comic\/index\/id\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let response = authFetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = doc.select("meta[property=\"og:title\"]").attr("content") || "";
    if (!name) name = cleanText(doc.title()).split("漫画")[0];
    let cover = doc.select("meta[property=\"og:image\"]").attr("content") || "";
    let desc = doc.select("meta[property=\"og:description\"]").attr("content") || "";
    return Response.success({
        name: name, author: "", cover: cover, description: desc, detail: desc,
        url: BASE_URL + "/comic/index/id/" + m[1], type: "comic", format: "comic", ongoing: true, genres: []
    });
}
