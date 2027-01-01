load('config.js');
function execute(url) {
    url = normalizeUrl(url.split("#")[0]);
    let data = detailData(url);
    if (!data || !data.postId) return Response.error("Không đọc được mục lục");
    let tracks = [];
    for (let i = 0; i < data.titles.length; i++) {
        tracks.push({ name: data.titles[i], url: url + "#mp3=" + i });
    }
    return Response.success(tracks);
}
