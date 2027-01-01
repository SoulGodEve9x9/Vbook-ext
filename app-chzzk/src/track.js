load('config.js');
function execute(data) {
    data = String(data || "");
    let m = data.match(/\/live\/([0-9a-f]{32})/);
    if (!m) return Response.error("Link không hợp lệ");
    let c = apiGet("/service/v2/channels/" + m[1] + "/live-detail");
    if (!c) return Response.error("Kênh không đang live");
    if (!c.livePlaybackJson) {
        let note = lockNote(c);
        return Response.error(note
            ? "Live khoá: " + note + (hasAuth() ? ". Cookie có thể hết hạn hoặc tài khoản chưa đủ quyền/xác minh tuổi." : ". Dán cookie NID_AUT/NID_SES của tài khoản Naver của bạn trong cấu hình.")
            : "Kênh không đang live hoặc server chưa trả stream");
    }
    let pb = null;
    try { pb = JSON.parse(c.livePlaybackJson); } catch (error) {}
    let media = pb && pb.media ? pb.media : [];
    for (let i = 0; i < media.length; i++) {
        if (media[i].protocol === "HLS" && media[i].path) {
            return Response.success({ type: "native", data: media[i].path, host: BASE_URL,
                headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
        }
    }
    return Response.error("Không lấy được stream HLS");
}
