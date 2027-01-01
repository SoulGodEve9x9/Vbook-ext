load('config.js');
function execute(url, page) {
    url = normalizeUrl(url);
    let n = parseInt(page) || 1;
    let pageUrl = url.replace(/\/+$/, "") + "/";
    if (n > 1) pageUrl += "page-" + n + "/";
    let html = fetchText(pageUrl);
    if (!html && n > 1) html = fetchText(url);
    if (!html) return Response.error("Không tải được chủ đề");
    let jobs = nextJobs(html);
    if (!jobs) return Response.error("Không đọc được dữ liệu chủ đề");
    let raw = null;
    let postsTotal = 0;
    for (let k in jobs) {
        if (jobs[k].posts) { raw = jobs[k].posts; postsTotal = jobs[k].posts_total || raw.length; break; }
    }
    if (!raw) return Response.error("Không có bài viết");
    let posts = [];
    for (let i = 0; i < raw.length; i++) {
        let p = raw[i];
        posts.push({
            id: String(p.post_id), is_op: !!p.post_is_first_post,
            time: p.post_create_date ? String(p.post_create_date * 1000) : "",
            user: { name: p.poster_username || "unknown" },
            content: cleanHtml(p.post_body_html || p.post_body || ""), content_format: "html"
        });
    }
    let perPage = Math.max(1, raw.length);
    let total = Math.max(n, Math.ceil(postsTotal / perPage));
    if (n === 1 && postsTotal <= raw.length) total = 1;
    return Response.success({ posts: posts, page: n, total_pages: total }, n < total ? String(n + 1) : "");
}
