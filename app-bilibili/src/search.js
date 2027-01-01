load('config.js');
function execute(query, page) {
    query = String(query || "popular");
    let pn = parseInt(page, 10) || 1;
    let items = [];
    if (query === "popular") {
        let j = apiGet("/x/web-interface/popular?ps=20&pn=" + pn);
        let list = j && j.data && j.data.list ? j.data.list : [];
        list.forEach(function (v) { if (v.bvid) items.push(ugcItem(v)); });
        return Response.success(items, items.length >= 10 ? String(pn + 1) : "");
    }
    if (query.indexOf("pgc:") === 0) {
        let st = query.substring(4);
        let j = apiGet("/pgc/season/index/result?order=3&st=1&season_type=" + st + "&pagesize=20&type=1&page=" + pn + "&season_status=-1&year=-1&style_id=-1&copyright=-1&season_month=-1&quarter=-1&producer_id=-1&area=-1&is_finish=-1");
        let list = j && j.data && j.data.list ? j.data.list : [];
        list.forEach(function (v) { items.push(pgcItem(v)); });
        let hasNext = j && j.data && j.data.has_next;
        return Response.success(items, hasNext ? String(pn + 1) : "");
    }
    let j = apiGet("/x/web-interface/search/type?search_type=video&keyword=" + encodeURIComponent(query) + "&page=" + pn);
    let list = j && j.data && j.data.result ? j.data.result : [];
    list.forEach(function (v) { if (v.bvid) items.push(ugcItem(v)); });
    return Response.success(items, items.length >= 10 ? String(pn + 1) : "");
}
