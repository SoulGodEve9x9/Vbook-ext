load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let ss = url.match(/\/bangumi\/play\/ss(\d+)/);
    if (ss) {
        let j = apiGet("/pgc/view/web/season?season_id=" + ss[1]);
        let eps = j && j.result && j.result.episodes ? j.result.episodes : [];
        let state = null;
        let items = [];
        eps.forEach(function (ep, i) {
            let badge = ep.badge || "";
            let vipEp = badge.indexOf("会员") >= 0;
            if (vipEp && state === null) state = loginState();
            let locked = vipEp && !(state && state.vip);
            items.push({ name: (ep.title ? "Tập " + ep.title : "Tập " + (i + 1)) + (ep.long_title ? " - " + ep.long_title : ""),
                url: BASE_URL + "/bangumi/play/ep" + ep.id,
                description: vipEp ? (locked ? "Đại hội viên — đăng nhập + mua VIP để xem" : "Đại hội viên") : badge,
                lock: locked, pay: locked });
        });
        if (!items.length) return Response.error("Không có tập nào (có thể giới hạn khu vực)");
        return Response.success(items);
    }
    let bv = url.match(/(BV[0-9A-Za-z]+)/);
    if (!bv) return Response.error("Link không hợp lệ");
    let j = apiGet("/x/web-interface/view?bvid=" + bv[1]);
    let pages = j && j.data && j.data.pages ? j.data.pages : [];
    if (!pages.length && j && j.data && j.data.cid) pages = [{ cid: j.data.cid, part: j.data.title }];
    let items = [];
    pages.forEach(function (p, i) {
        items.push({ name: p.part || ("Phần " + (i + 1)), url: BASE_URL + "/video/" + bv[1] + "?p=" + (i + 1) + "&cid=" + p.cid });
    });
    if (!items.length) return Response.error("Không có tập nào");
    return Response.success(items);
}
