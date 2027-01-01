load('config.js');
function execute(key, page) {
    page = parseInt(page, 10) || 1;
    let r = fetch(BASE + "/seo/video/6007", {
        method: "POST",
        headers: (function () { let h = headers(); h["Content-Type"] = "application/json"; h["pname"] = "www.kuaikaw.cn"; if (!h["tmpid"]) h["tmpid"] = ""; h["Referer"] = BASE + "/search"; return h; })(),
        body: JSON.stringify({ keyword: key || "", index: page })
    });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let j = r.json();
    if (!j || j.retCode !== 0 || !j.data) return Response.error("Tìm kiếm thất bại");
    let items = mapBooks(j.data.bookList);
    return Response.success(items, j.data.isMore ? page + 1 : null);
}
