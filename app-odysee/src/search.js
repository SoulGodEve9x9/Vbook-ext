load('config.js');
function execute(query, page) {
    query = String(query || "trending_mixed");
    let pn = parseInt(page, 10) || 1;
    if (query === "trending_mixed" || query === "release_time" || query === "effective_amount") {
        let res = claimSearch(pn, query);
        let items = claimItems(res && res.items ? res.items : []);
        if (!items.length) return Response.error("Không lấy được danh sách");
        return Response.success(items, String(pn + 1));
    }
    let r = fetch("https://lighthouse.odysee.com/search?s=" + encodeURIComponent(query) + "&size=20&from=" + ((pn - 1) * 20) + "&claimType=file&mediaType=video",
        { headers: authHeaders() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let hits = r.json();
    let urls = [];
    (hits || []).forEach(function (h) { if (h.name && h.claimId) urls.push("lbry://" + h.name + "#" + h.claimId); });
    if (!urls.length) return Response.error("Không có kết quả");
    let res = rpc("resolve", { urls: urls });
    let items = [];
    if (res) {
        for (let k in res) {
            let it = res[k];
            if (it && it.value && it.value.title) items.push(claimItems([it])[0]);
        }
    }
    if (!items.length) return Response.error("Không có kết quả");
    return Response.success(items, hits.length >= 20 ? String(pn + 1) : "");
}
