load('config.js');
// Debug đăng nhập: gọi personalInfo (guest trả 401, đã kiểm tra
// 2027-01-01). Chỉ in trạng thái, không in cookie.
function execute() {
    Log.log("Cookie đã cấu hình: " + (hasAuth() ? "có" : "không (guest)"));
    Log.log("Đăng nhập web: https://www.acfun.cn/login/ rồi dán Cookie (acPasstoken, auth_key) vào cấu hình.");
    let r = fetch(BASE_URL + "/rest/pc-direct/user/personalInfo", { headers: authHeaders() });
    Log.log("personalInfo HTTP: " + r.status + (r.ok ? " (cookie còn hiệu lực)" : " (guest hoặc cookie hết hạn)"));
    return Response.success("done");
}
