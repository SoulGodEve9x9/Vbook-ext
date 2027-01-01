load('config.js');
function execute(url) {
    let r = fetch(url, { headers: headers() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let html = r.text();
    let re = /data-src="(https:\/\/toon[^"]+)"/g;
    let m, images = [];
    while ((m = re.exec(html)) !== null) {
        images.push({ link: decodeEntities(m[1]), referrerpolicy: "origin" });
    }
    if (images.length === 0) {
        // Phiên hết hạn: login lại một lần bằng email/mật khẩu rồi thử lại.
        if (cfgText("EMAIL") && cfgText("PASSWORD")) {
            try { localStorage.removeItem("toomics_cookie"); } catch (error) {}
            AUTH_COOKIE_CACHE = null;
            if (loginToomics()) {
                let r2 = fetch(url, { headers: headers() });
                if (r2.ok) {
                    let html2 = r2.text();
                    while ((m = re.exec(html2)) !== null) {
                        images.push({ link: decodeEntities(m[1]), referrerpolicy: "origin" });
                    }
                }
            }
        }
    }
    if (images.length === 0) {
        return Response.error(hasAuth()
            ? "Không thấy ảnh tập này: tài khoản Toomics của bạn có thể chưa có quyền VIP/coin cho tập (mua/mở trên web/app trước, extension không tự trừ coin), hoặc phiên đăng nhập đã hết hạn."
            : "Không thấy ảnh tập free (tập khoá login/VIP — điền email/mật khẩu hoặc Cookie phiên của tài khoản đã mua trong cấu hình).");
    }
    return Response.success(images);
}
