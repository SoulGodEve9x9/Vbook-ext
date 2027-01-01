let BASE_URL = "https://www.acfun.cn";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
function apiGet(path) {
    let r = fetch(BASE_URL + path, { headers: authHeaders() });
    if (!r.ok) return null;
    try { return r.json(); } catch (error) { return null; }
}
function rankItems(channelId, limit) {
    let j = apiGet("/rest/pc-direct/rank/channel?channelId=" + channelId + "&subChannelId=&rankLimit=" + limit + "&rankPeriod=DAY");
    let list = j && j.rankList ? j.rankList : [];
    let items = [];
    list.forEach(function (v) {
        if (!v.contentId) return;
        items.push({ name: v.contentTitle || "", cover: v.videoCover || "", link: BASE_URL + "/v/ac" + v.contentId,
            description: v.userName || "", tag: v.channelName || "" });
    });
    return items;
}

// Đăng nhập chính chủ (tuỳ chọn): AcFun web login tại acfun.cn/login,
// phiên nằm ở cookie acPasstoken + auth_key (cùng các cookie phụ).
// Người dùng tự dán Cookie của họ; guest vẫn xem video free như cũ,
// cookie giúp xem nội dung yêu cầu đăng nhập/độ tuổi nếu tài khoản đủ quyền.
function authCookie() { try { return String(COOKIE || "").trim(); } catch (error) { return ""; } }
function hasAuth() { return !!authCookie(); }
function authHeaders(referer) {
    let h = { "User-Agent": UserAgent.chrome(), "Referer": referer || (BASE_URL + "/") };
    if (authCookie()) h["Cookie"] = authCookie();
    return h;
}
