load('config.js');
function execute(key, page) {
    key = String(key || "");
    let p = page ? parseInt(page, 10) : 1;
    if (!p || p < 1) p = 1;
    let path = "/video/app/video/search?page=" + p + "&size=20";
    if (key.indexOf("cat:") === 0) {
        path += "&keyword=&category=" + encodeURIComponent(key.substring(4));
    } else {
        path += "&keyword=" + encodeURIComponent(key);
    }
    let json = apiGet(path);
    if (!json || !json.model) return Response.error("Không gọi được API UAA. Kiểm tra email/mật khẩu trong cấu hình extension.");
    let items = mapItems(json.model.data);
    let next = "";
    if (json.model.currentPage && json.model.totalPage && json.model.currentPage < json.model.totalPage) {
        next = String(p + 1);
    }
    return Response.success(items, next);
}
