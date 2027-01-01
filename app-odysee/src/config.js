let BASE_URL = "https://odysee.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
function rpc(method, params) {
    let body = JSON.stringify({ jsonrpc: "2.0", method: method, params: params, id: 1 });
    let r = fetch("https://api.na-backend.odysee.com/api/v1/proxy", {
        method: "POST", body: body,
        headers: authHeaders({ "Content-Type": "application/json" })
    });
    if (!r.ok) return null;
    try { let j = r.json(); return j && j.result ? j.result : null; } catch (error) { return null; }
}
function claimItems(items) {
    let out = [];
    (items || []).forEach(function (it) {
        let v = it.value || {};
        if (!v.title) return;
        let thumb = v.thumbnail && v.thumbnail.url ? v.thumbnail.url : "";
        out.push({ name: v.title, cover: thumb, link: BASE_URL + "/" + encodeURIComponent(it.name) + ":" + it.claim_id,
            description: it.signing_channel && it.signing_channel.value ? (it.signing_channel.value.title || "") : "", tag: "" });
    });
    return out;
}
function claimSearch(page, order) {
    return rpc("claim_search", { claim_type: ["stream"], stream_types: ["video"], order_by: [order || "trending_mixed"],
        page: page, page_size: 20, has_source: true, no_totals: true });
}

// Đăng nhập chính chủ (tuỳ chọn): Odysee phần lớn free guest; tài khoản
// dùng cho membership/nội dung trả phí mà người dùng đã mua. Phiên web
// hiện qua SSO (sso.odysee.com), API cũ api.odysee.com dùng auth_token
// (header X-Lbry-Auth-Token) - từ cloud 2027-01-01 api.odysee.com
// không phản hồi nên đường token chưa verify live. Người dùng tự dán
// auth_token và/hoặc Cookie của họ; extension chỉ gắn vào request.
function authToken() { try { return String(AUTH_TOKEN || "").trim(); } catch (error) { return ""; } }
function authCookie() { try { return String(COOKIE || "").trim(); } catch (error) { return ""; } }
function hasAuth() { return !!(authToken() || authCookie()); }
function authHeaders(extra) {
    let h = { "User-Agent": UserAgent.chrome() };
    if (authToken()) h["X-Lbry-Auth-Token"] = authToken();
    if (authCookie()) h["Cookie"] = authCookie();
    if (extra) for (let k in extra) h[k] = extra[k];
    return h;
}
function feeNote(v) {
    if (v && v.fee && (v.fee.amount || v.fee.currency))
        return "Nội dung có phí/membership (" + (v.fee.amount || "") + " " + (v.fee.currency || "") + ")";
    return "";
}
