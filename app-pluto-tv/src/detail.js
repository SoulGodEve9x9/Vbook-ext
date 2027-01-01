load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/movies\/([0-9a-f]{24})/);
    if (!m) return Response.error("Link không hợp lệ");
    let j = apiGet("https://service-vod.clusters.pluto.tv", "/v4/vod/items?ids=" + m[1]);
    let v = j && j.length ? j[0] : null;
    if (!v) return Response.error("Không lấy được thông tin phim");
    return Response.success({ name: v.name, author: "Pluto TV", cover: coverOf(v),
        description: v.summary || v.description || "", detail: (v.genre || "") + " " + (v.rating || "") + (hasAuth() ? " · đã cấu hình đăng nhập Pluto (tuỳ chọn)" : " · free guest, không cần tài khoản"),
        url: url, type: "video", format: "series", ongoing: false, genres: [] });
}
