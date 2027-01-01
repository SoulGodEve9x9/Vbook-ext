load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let ss = url.match(/\/bangumi\/play\/ss(\d+)/);
    if (ss) {
        let j = apiGet("/pgc/view/web/season?season_id=" + ss[1]);
        let d = j && j.result ? j.result : null;
        if (!d) return Response.error("Không lấy được thông tin phim");
        return Response.success({ name: d.title || d.season_title, author: d.actors ? String(d.actors).split("\n")[0] : "",
            cover: httpsUrl(d.cover), description: d.evaluate || "", detail: d.index_show || "", url: url,
            type: "video", format: "series", ongoing: !d.is_finish, genres: [] });
    }
    let bv = url.match(/(BV[0-9A-Za-z]+)/);
    if (!bv) return Response.error("Link không hợp lệ");
    let j = apiGet("/x/web-interface/view?bvid=" + bv[1]);
    let d = j && j.data ? j.data : null;
    if (!d) return Response.error("Không lấy được thông tin video");
    return Response.success({ name: d.title, author: d.owner ? d.owner.name : "", cover: httpsUrl(d.pic),
        description: d.desc || "", detail: d.tname || "", url: url, type: "video", format: "series",
        ongoing: false, genres: [] });
}
