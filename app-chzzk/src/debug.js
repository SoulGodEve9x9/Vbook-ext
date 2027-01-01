load('config.js');
// Debug đăng nhập: getUserStatus guest trả loggedIn=false (đã kiểm tra
// 2027-01-01). Chỉ in trạng thái, không in cookie.
function execute() {
    Log.log("Cookie Naver đã cấu hình: " + (hasAuth() ? "có" : "không (guest)"));
    Log.log("Đăng nhập tại trang hỗ trợ (Naver) rồi dán Cookie chứa NID_AUT và NID_SES vào cấu hình.");
    let r = fetch("https://comm-api.game.naver.com/nng_main/v1/user/getUserStatus", { headers: authHeaders() });
    Log.log("getUserStatus HTTP: " + r.status);
    if (r.ok) {
        try {
            let j = r.json();
            let logged = j && j.content && j.content.loggedIn;
            Log.log("Trạng thái đăng nhập: " + (logged ? "đã đăng nhập" : "chưa đăng nhập (guest hoặc cookie hết hạn)"));
        } catch (error) { Log.log("Không đọc được trạng thái đăng nhập."); }
    }
    return Response.success("done");
}
