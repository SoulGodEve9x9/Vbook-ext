load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let name = cleanText(doc.select("h1.post-title").first().text()) || cleanText(doc.title()) || cleanText(doc.select("meta[property=og:title]").attr("content"));
    let cover = absUrl(doc.select("meta[property=og:image]").attr("content"));
    let desc = doc.select("meta[name=description]").attr("content") || "";
    return Response.success({ name: name, author: "", cover: cover, description: desc + " (chỉ liệt kê tập miễn phí; tập VIP giữ theo site)", detail: desc, url: url, type: "audio", format: "album", ongoing: true, genres: [] });
}
