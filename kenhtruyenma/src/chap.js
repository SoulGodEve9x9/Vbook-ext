load('config.js');
function execute(url) {
    let idx = 0;
    let m = String(url).match(/#mp3=(\d+)/);
    if (m) idx = parseInt(m[1]);
    let base = normalizeUrl(String(url).split("#")[0]);
    let data = detailData(base);
    if (!data || !data.postId) return Response.error("Không đọc được audio");
    let r = fetch(BASE_URL + "/nghe/" + data.postId + "/" + idx, { headers: { "Referer": base } });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let json = r.json();
    if (!json || !json.url) return Response.error("Không tìm thấy audio");
    return Response.success([{ title: "Mặc định", data: json.url }]);
}
