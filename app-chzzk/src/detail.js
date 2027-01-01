load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/live\/([0-9a-f]{32})/);
    if (!m) return Response.error("Link không hợp lệ");
    let c = apiGet("/service/v2/channels/" + m[1] + "/live-detail");
    if (!c) return Response.error("Kênh không đang live");
    let cover = String(c.liveImageUrl || "").replace("{type}", "480");
    return Response.success({ name: c.liveTitle || "CHZZK Live", author: c.channel && c.channel.channelName ? c.channel.channelName : "",
        cover: cover, description: c.liveCategoryValue || "",
        detail: (lockNote(c) || "Live free") + (hasAuth() ? " · đã cấu hình cookie Naver" : " · guest (dán cookie NID_AUT/NID_SES nếu live yêu cầu đăng nhập)"),
        url: url, type: "video",
        format: "stream", ongoing: c.status === "OPEN", genres: [] });
}
