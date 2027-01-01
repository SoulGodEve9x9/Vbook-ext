let BASE_URL = "https://chzzk.naver.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
function apiGet(path) {
    let r = fetch("https://api.chzzk.naver.com" + path, { headers: authHeaders() });
    if (!r.ok) return null;
    try { let j = r.json(); return j && j.content ? j.content : null; } catch (error) { return null; }
}
function liveItems(data) {
    let items = [];
    (data || []).forEach(function (v) {
        let ch = v.channel || {};
        if (!ch.channelId) return;
        let cover = String(v.liveImageUrl || "").replace("{type}", "480");
        items.push({ name: v.liveTitle || ch.channelName, cover: cover, link: BASE_URL + "/live/" + ch.channelId,
            description: ch.channelName || "", tag: (v.adult ? "19+ · " : "") + (v.liveCategoryValue || "") });
    });
    return items;
}

// Đăng nhập chính chủ (tuỳ chọn): CHZZK dùng tài khoản Naver, phiên ở
// cookie NID_AUT + NID_SES. Guest xem live free; cookie giúp xem live
// 19+ (tài khoản đã xác minh tuổi), nội dung hội viên/subscriber mà
// tài khoản đã mua/đăng ký. Không bypass: server quyết định trả stream.
function authCookie() { try { return String(COOKIE || "").trim(); } catch (error) { return ""; } }
function hasAuth() { return !!authCookie(); }
function authHeaders() {
    let h = { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" };
    if (authCookie()) h["Cookie"] = authCookie();
    return h;
}
function lockNote(c) {
    if (!c) return "";
    let notes = [];
    if (c.adult) notes.push("19+ cần đăng nhập Naver đã xác minh tuổi");
    if (c.membershipBenefitType) notes.push("có quyền lợi hội viên (" + c.membershipBenefitType + ")");
    if (c.paidProduct) notes.push("nội dung trả phí");
    return notes.join(" · ");
}
