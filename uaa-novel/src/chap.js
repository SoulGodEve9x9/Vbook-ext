load('config.js');
function fetchChapter(id, token) {
    let r = fetch(WEB + "/novel/chapter?id=" + id, {
        headers: { "User-Agent": UserAgent.chrome(), "Cookie": "token=" + token }
    });
    if (!r.ok) return null;
    let doc = r.html();
    let paras = [];
    doc.select(".reader-body p").forEach(function (el) {
        el.select("button").remove();
        let text = (el.text() || "").replace(/\s+/g, " ").trim();
        if (text) paras.push(text);
    });
    return paras;
}
function execute(url) {
    let id = novelIdOf(url);
    if (!id) return Response.error("Link chương không hợp lệ");
    let token = anyToken(false);
    if (!token) return Response.error(LOGIN_ERROR);
    let paras = fetchChapter(id, token);
    // Không cookie hợp lệ server chỉ render đoạn đầu kèm marker ẩn nội dung;
    // text ngắn bất thường thì login lại lấy JWT mới rồi thử lần nữa.
    let total = 0;
    if (paras) paras.forEach(function (t) { total += t.length; });
    if (!paras || total < 500) {
        token = anyToken(true);
        if (token) {
            let retry = fetchChapter(id, token);
            let retryTotal = 0;
            if (retry) retry.forEach(function (t) { retryTotal += t.length; });
            if (retryTotal > total) { paras = retry; total = retryTotal; }
        }
    }
    if (!paras || total < 200) {
        return Response.error("Không lấy được nội dung chương UAA. Kiểm tra tài khoản trong cấu hình, hoặc đổi WEB_HOST sang mirror UAA đang sống.");
    }
    return Response.success(paras.join("<br><br>"));
}
