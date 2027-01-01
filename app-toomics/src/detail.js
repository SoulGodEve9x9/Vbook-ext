load('config.js');
function execute(url) {
    let r = fetch(url, { headers: headers() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let html = r.text();
    let title = html.match(/<meta property="og:title" content="([^"]*)"/);
    let desc = html.match(/<meta property="og:description" content="([^"]*)"/);
    let cover = html.match(/<meta property="og:image" content="([^"]*)"/);
    let name = title ? decodeEntities(title[1]).replace(/^Toomics\s*-\s*/, "") : "";
    return Response.success({
        name: name || "Toomics",
        cover: cover ? decodeEntities(cover[1]) : "",
        author: "",
        description: desc ? decodeEntities(desc[1]) : "",
        detail: hasAuth() ? "Đã gắn tài khoản Toomics: mục lục hiện cả tập VIP/coin (tập chưa có quyền cần tự mua/mở trên web/app, extension không tự trừ coin)." : "Guest: chỉ liệt kê tập miễn phí. Điền email/mật khẩu hoặc Cookie phiên trong cấu hình để đọc tập VIP/coin đã mua.",
        genres: [],
        host: BASE
    });
}
