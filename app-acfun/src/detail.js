load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/ac(\d+)/);
    if (!m) return Response.error("Link không hợp lệ");
    let r = fetch("https://m.acfun.cn/v/?ac=" + m[1], { headers: authHeaders("https://m.acfun.cn/") });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let doc = r.html();
    let name = doc.select("meta[property='og:title']").attr("content") || doc.select("title").text();
    let cover = doc.select("meta[property='og:image']").attr("content");
    if (!cover) {
        let cm = r.text().match(/https:\/\/tx-free-imgs\.acfun\.cn\/[^"'\\]+?\.(?:jpg|png)[^"'\\]*/);
        if (cm) cover = cm[0];
    }
    name = String(name).split(" - AcFun")[0];
    let desc = doc.select("meta[name='description']").attr("content");
    return Response.success({ name: name, author: "AcFun", cover: cover, description: desc || "", detail: hasAuth() ? "Đã cấu hình cookie đăng nhập AcFun" : "Guest (video free; dán cookie trong cấu hình nếu video yêu cầu đăng nhập)",
        url: url, type: "video", format: "series", ongoing: false, genres: [] });
}
