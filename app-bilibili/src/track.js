load('config.js');
function execute(data) {
    data = String(data || "");
    let qn = hasAuth() ? 80 : 64;
    let ep = data.match(/\/bangumi\/play\/ep(\d+)/);
    let j = null;
    if (ep) {
        j = apiGet("/pgc/player/web/playurl?ep_id=" + ep[1] + "&qn=" + qn + "&fnval=0&fnver=0&fourk=0");
        let res = j && j.result ? j.result : null;
        if (res && res.durl && res.durl.length && !res.is_preview) {
            return Response.success({ type: "native", data: res.durl[0].url, host: BASE_URL,
                headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
        }
        if (res && res.is_preview)
            return Response.error(lockedError("Tập Đại hội viên Bilibili"));
        let msg = j && j.message ? String(j.message) : "";
        return Response.error("Không lấy được stream Bilibili" + (msg ? " (" + msg + ")" : "") +
            ": có thể giới hạn khu vực hoặc tập khoá hội viên.");
    }
    let bv = data.match(/(BV[0-9A-Za-z]+)/);
    let cid = data.match(/[?&]cid=(\d+)/);
    if (!bv) return Response.error("Link không hợp lệ");
    if (!cid) {
        let v = apiGet("/x/web-interface/view?bvid=" + bv[1]);
        if (v && v.data && v.data.cid) cid = [null, String(v.data.cid)];
    }
    if (!cid) return Response.error("Không lấy được cid");
    j = apiGet("/x/player/playurl?bvid=" + bv[1] + "&cid=" + cid[1] + "&qn=" + qn + "&fnval=0&fnver=0&fourk=0");
    let d = j && j.data ? j.data : null;
    if (d && d.durl && d.durl.length) {
        return Response.success({ type: "native", data: d.durl[0].url, host: BASE_URL,
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" },
            danmaku: [{ data: "https://api.bilibili.com/x/v1/dm/list.so?oid=" + cid[1], type: "" }] });
    }
    let msg2 = j && j.message ? String(j.message) : "";
    return Response.error("Không lấy được stream Bilibili" + (msg2 ? " (" + msg2 + ")" : "") +
        ": có thể khoá hội viên/giới hạn khu vực.");
}
