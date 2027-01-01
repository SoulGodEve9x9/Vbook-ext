load('config.js');
function execute(url) {
    let s = storyDetail(normalizeUrl(url));
    if (!s || !s.mp3) return Response.error("Không tìm thấy audio");
    return Response.success([{ title: "Mặc định", data: s.mp3 }]);
}
