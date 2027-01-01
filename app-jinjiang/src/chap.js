load('config.js');
function chapterText(doc) {
    if (!doc) return null;
    let el = doc.select("ul.content_ul li").first();
    let html = el ? el.html() : "";
    let text = html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
    if (text.length < 30) return null;
    let paras = html.split(/<br\s*\/?>/i);
    let out = [];
    for (let i = 0; i < paras.length; i++) {
        let p = paras[i].replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
        if (p) out.push("<p>" + p + "</p>");
    }
    return out.join("");
}
function execute(url) {
    url = normalizeUrl(url);
    let out = chapterText(fetchDoc(url));
    if (out) return Response.success(out, "");
    // Chương VIP: thử thêm đường /vip/{id}/{n} (guest bị trả trang đăng nhập,
    // tài khoản đã mua chương thì server trả nội dung kèm cookie phiên).
    let m = url.match(/\/book2\/(\d+)\/(\d+)/);
    if (m) {
        out = chapterText(fetchDoc(BASE_URL + "/vip/" + m[1] + "/" + m[2]));
        if (out) return Response.success(out, "");
    }
    return Response.error(lockedError("Chương VIP Tấn Giang"));
}
