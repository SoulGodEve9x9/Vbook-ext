load('config.js');
function execute(url) {
    url = normalizeUrl(url.split("#")[0]);
    let html = fetchText(url);
    if (!html) return Response.error("Không tải được trang");
    let links = mp3Links(html);
    if (!links.length) return Response.error("Không tìm thấy audio");
    let tracks = [];
    for (let i = 0; i < links.length; i++) {
        let file = links[i].split("/").pop().split("?")[0];
        tracks.push({ name: decodeURIComponent(file).replace(/\.mp3$/i, ""), url: url + "#mp3=" + i });
    }
    return Response.success(tracks);
}
