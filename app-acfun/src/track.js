load('config.js');
function execute(data) {
    data = String(data || "");
    let m = data.match(/ac(\d+)/);
    if (!m) return Response.error("Link không hợp lệ");
    let part = 1;
    let pm = data.match(/[?&]part=(\d+)/);
    if (pm) part = parseInt(pm[1], 10) || 1;
    let url = "https://m.acfun.cn/v/?ac=" + m[1] + (part > 1 ? "_" + part : "");
    let r = fetch(url, { headers: authHeaders("https://m.acfun.cn/") });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let text = r.text().replace(/\\\//g, "/");
    let streams = [];
    let re = /https?:\/\/[^\s"'\\]+?\.m3u8(?:\?[^\s"'\\]*)?/g;
    let x;
    while ((x = re.exec(text))) {
        if (streams.indexOf(x[0]) < 0) streams.push(x[0]);
    }
    if (!streams.length) return Response.error(hasAuth()
        ? "Không lấy được stream: video có thể khoá theo tài khoản/khu vực hoặc cookie đã hết hạn"
        : "Không lấy được stream: video có thể yêu cầu đăng nhập, dán cookie AcFun của bạn trong cấu hình");
    let pick = streams[0];
    for (let i = 0; i < streams.length; i++) {
        if (streams[i].indexOf("720p") >= 0) { pick = streams[i]; break; }
    }
    return Response.success({ type: "native", data: pick, host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": "https://m.acfun.cn/" } });
}
