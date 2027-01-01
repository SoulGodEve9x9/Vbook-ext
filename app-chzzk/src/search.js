load('config.js');
function execute(query, page) {
    query = String(query || "lives");
    if (query === "lives" || query.indexOf("cat:") === 0) {
        let c = apiGet("/service/v1/lives?size=20&sortType=POPULAR");
        let items = liveItems(c && c.data ? c.data : []);
        if (query.indexOf("cat:") === 0) {
            let cat = query.substring(4);
            let filtered = [];
            ((c && c.data) || []).forEach(function (v) {
                if (v.liveCategory === cat || v.categoryId === cat) filtered.push(v);
            });
            if (filtered.length >= 5) items = liveItems(filtered);
        }
        if (!items.length) return Response.error("Không lấy được danh sách live");
        return Response.success(items, "");
    }
    let c = apiGet("/service/v1/search/channels?keyword=" + encodeURIComponent(query) + "&size=20&offset=0");
    let items = [];
    ((c && c.data) || []).forEach(function (v) {
        let ch = v.channel || v;
        if (!ch.channelId) return;
        items.push({ name: ch.channelName, cover: ch.channelImageUrl || "", link: BASE_URL + "/live/" + ch.channelId,
            description: ch.channelDescription || "", tag: v.openLive ? "LIVE" : "" });
    });
    if (!items.length) return Response.error("Không có kết quả");
    return Response.success(items, "");
}
