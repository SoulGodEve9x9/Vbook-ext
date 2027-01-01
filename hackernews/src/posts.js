load('config.js');
function flatten(node, depth, out) {
    let children = node.children || [];
    for (let i = 0; i < children.length; i++) {
        let c = children[i];
        if (c.author && c.text) {
            let indent = "";
            for (let d = 0; d < depth && d < 6; d++) indent += "&nbsp;&nbsp;&nbsp;&nbsp;";
            out.push({
                id: String(c.id), time: c.created_at || "",
                user: { name: c.author, link: BASE_URL + "/user?id=" + c.author },
                content: indent + cleanHtml(c.text), content_format: "html"
            });
        }
        flatten(c, depth + 1, out);
    }
}
function execute(url, page) {
    let m = String(url).match(/id=(\d+)/);
    if (!m) return Response.error("URL không hợp lệ");
    let n = parseInt(page) || 1;
    let data = fetchJson(API + "/items/" + m[1]);
    if (!data) return Response.error("Không tải được chủ đề");
    let all = [];
    let opText = data.text || (data.url ? '<p><a href="' + data.url + '">' + data.url + "</a></p>" : "");
    all.push({ id: String(data.id), floor: "1", is_op: true, time: data.created_at || "",
        user: { name: data.author || "unknown", link: BASE_URL + "/user?id=" + (data.author || "") },
        content: cleanHtml(opText || data.title || ""), content_format: "html" });
    flatten(data, 0, all);
    let per = 30;
    let total = Math.max(1, Math.ceil(all.length / per));
    return Response.success({ posts: all.slice((n - 1) * per, n * per), page: n, total_pages: total },
        n < total ? String(n + 1) : "");
}
