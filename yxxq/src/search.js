load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    let isList = query.indexOf("/") === 0 || query.indexOf("http") === 0;
    if (isList) {
        let path = query.indexOf("http") === 0 ? query.replace(/^https?:\/\/[^\/]+/i, "") : query;
        url = listUrl(path, page);
    } else if (SITE.searchPost) {
        let r = fetch(BASE_URL + SITE.searchPath, {
            method: "POST",
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/",
                       "Content-Type": "application/x-www-form-urlencoded" },
            body: SITE.searchPost + "=" + encodeURIComponent(query)
        });
        if (!r.ok) return Response.error("HTTP " + r.status);
        let items0 = parseCards(r.html());
        return Response.success(items0, "");
    } else {
        url = BASE_URL + SITE.searchPath.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
        if (SITE.searchToken) {
            let home = fetchPage(BASE_URL + "/");
            if (home.ok) {
                let mt = home.text().match(/name="t" value="([^"]+)"/);
                if (mt) url = url + "&t=" + encodeURIComponent(mt[1]);
            }
        }
    }

    if (SITE.listApi === "dsapi" && isList) {
        // MacCMS DS template: listing cards come from POST /index.php/ds_api/vod
        let tid = query.replace(/\/+$/, "").split("/").pop();
        let body = "type=" + tid + "&class=&area=&year=&lang=&version=&state=&letter=&time=&level=0&weekday=&by=time&page=" + page;
        let r = fetch(BASE_URL + "/index.php/ds_api/vod", {
            method: "POST",
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/",
                       "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest" },
            body: body
        });
        if (!r.ok) return Response.error("HTTP " + r.status);
        let json = r.json();
        let items = [];
        let list = (json && json.list) || [];
        list.forEach(function (it) {
            if (it.vod_name && it.url) items.push({ name: it.vod_name, cover: it.vod_pic || "", link: absUrl(it.url), description: it.vod_remarks || "", tag: "" });
        });
        let hasNext = json && parseInt(page, 10) < (json.pagecount || 1);
        return Response.success(items, hasNext ? String(parseInt(page, 10) + 1) : "");
    }

    if (SITE.mode === "mxpro" && !isList) {
        // Search page is Cloudflare-challenged; site JS uses /api/v2/page/search JSON.
        let api = BASE_URL + "/api/v2/page/search?wd=" + encodeURIComponent(query) +
                  "&scope=all&year=&type_id=0&page=" + page + "&ads=0";
        let r = fetch(api, { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
        if (!r.ok) return Response.error("HTTP " + r.status);
        let json = r.json();
        let payload = json && json.data && json.data.payload;
        let items = [];
        ((payload && payload.items) || []).forEach(function (it) {
            if (it.vod_name && it.vod_id) items.push({ name: it.vod_name, cover: it.vod_pic || "",
                link: BASE_URL + "/v/" + it.vod_id + "-v.html", description: it.vod_remarks || "", tag: "" });
        });
        return Response.success(items, payload && payload.has_more ? String(parseInt(page, 10) + 1) : "");
    }
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseCards(response.html());
    let hasNext = false;
    if (isList && (query.indexOf("{page}") >= 0 || SITE.pageSuffix) && items.length >= 5) hasNext = true;
    return Response.success(items, hasNext ? String(parseInt(page, 10) + 1) : "");
}
