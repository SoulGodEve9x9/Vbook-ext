load('config.js');
function execute(key, page) {
    key = String(key || "");
    let p = page ? parseInt(page, 10) : 1;
    if (!p || p < 1) p = 1;
    if (key === "rank") {
        let res = apiGet("/novel/app/novel/rank?page=" + p + "&size=20");
        if (!res || !res.json.model) return Response.error(LOGIN_ERROR);
        let items = mapNovels(res.json.model);
        return Response.success(items.slice(0, 20), items.length > 20 ? String(p + 1) : "");
    }
    let path = "/novel/app/novel/search?page=" + p + "&size=20";
    if (key.indexOf("cat:") === 0) {
        path += "&keyword=&category=" + encodeURIComponent(key.substring(4));
    } else {
        path += "&keyword=" + encodeURIComponent(key);
    }
    let res = apiGet(path);
    if (!res || !res.json.model) return Response.error(LOGIN_ERROR);
    let items = mapNovels(res.json.model.data);
    let next = "";
    if (res.json.model.currentPage && res.json.model.totalPage && res.json.model.currentPage < res.json.model.totalPage) {
        next = String(p + 1);
    }
    return Response.success(items, next);
}
