load('config.js');
function execute(url) {
    let idx = 0;
    let m = String(url).match(/#mp3=(\d+)/);
    if (m) idx = parseInt(m[1]);
    let base = normalizeUrl(String(url).split("#")[0]);
    let html = fetchText(base);
    if (!html) return Response.error("Không tải được trang");
    let links = mp3Links(html);
    if (!links.length) return Response.error("Không tìm thấy audio");
    if (idx >= links.length) idx = 0;
    return Response.success([{ title: "Mặc định", data: links[idx] }]);
}
