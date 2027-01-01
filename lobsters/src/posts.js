load('config.js');
function execute(url, page) {
    let m = String(url).match(/\/s\/([a-z0-9]+)/i);
    if (!m) return Response.error("URL không hợp lệ");
    let n = parseInt(page) || 1;
    let data = fetchJson(BASE_URL + "/s/" + m[1] + ".json");
    if (!data) return Response.error("Không tải được chủ đề");
    let all = [];
    let op = data.description || (data.url ? '<p><a href="' + data.url + '">' + data.url + "</a></p>" : data.title);
    all.push({ id: data.short_id, floor: "1", is_op: true, time: data.created_at || "",
        user: { name: typeof data.submitter_user === "string" ? data.submitter_user : (data.submitter_user ? data.submitter_user.username : "unknown") },
        content: cleanHtml(op), content_format: "html" });
    let comments = data.comments || [];
    for (let i = 0; i < comments.length; i++) {
        let c = comments[i];
        if (!c.commenting_user) continue;
        let indent = "";
        for (let d = 0; d < (c.depth || 0) && d < 6; d++) indent += "&nbsp;&nbsp;&nbsp;&nbsp;";
        all.push({ id: c.short_id, time: c.created_at || "",
            user: { name: typeof c.commenting_user === "string" ? c.commenting_user : c.commenting_user.username },
            content: indent + cleanHtml(c.comment || ""), content_format: "html" });
    }
    let per = 30;
    let total = Math.max(1, Math.ceil(all.length / per));
    return Response.success({ posts: all.slice((n - 1) * per, n * per), page: n, total_pages: total },
        n < total ? String(n + 1) : "");
}
