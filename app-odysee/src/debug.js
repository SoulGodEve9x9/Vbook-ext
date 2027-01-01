load('config.js');
// Debug đăng nhập: chỉ in trạng thái cấu hình + probe guest RPC,
// không in auth_token/cookie.
function execute() {
    Log.log("Auth token đã cấu hình: " + (authToken() ? "có" : "không"));
    Log.log("Cookie đã cấu hình: " + (authCookie() ? "có" : "không (guest nếu cả hai trống)"));
    Log.log("Đăng nhập web: https://odysee.com/$/signin (SSO). API token cũ api.odysee.com chưa verify live.");
    let res = claimSearch(1, "trending_mixed");
    Log.log("RPC claim_search: " + (res && res.items ? "OK, " + res.items.length + " video" : "thất bại"));
    if (authToken()) {
        try {
            let r = fetch("https://api.odysee.com/user/me?auth_token=" + encodeURIComponent(authToken()),
                { headers: authHeaders({ "Origin": "https://odysee.com" }) });
            Log.log("user/me HTTP: " + r.status + (r.ok ? " (token còn hiệu lực)" : " (token hết hạn hoặc API cũ đã ngừng)"));
        } catch (error) { Log.log("user/me không gọi được (API cũ có thể đã ngừng)."); }
    }
    return Response.success("done");
}
