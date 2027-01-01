load('config.js');
function execute(url, page) {
    url = normalizeUrl(url);
    let n = parseInt(page) || 1;
    let m = url.match(/\/t\/(?:[^\/?#]+\/)?(\d+)/);
    if (!m) return Response.error("URL chủ đề không hợp lệ");
    let data = fetchJson(BASE_URL + "/t/" + m[1] + ".json?page=" + n);
    if (!data || !data.post_stream) return Response.error("Không tải được bài viết");
    let raw = data.post_stream.posts || [];
    let posts = [];
    for (let i = 0; i < raw.length; i++) {
        let p = raw[i];
        posts.push({
            id: String(p.id), floor: String(p.post_number), is_op: p.post_number === 1,
            time: p.created_at || "",
            user: { name: p.name || p.username, avatar: avatarUrl(p.avatar_template),
                    link: BASE_URL + "/u/" + p.username },
            content: cleanHtml(p.cooked || ""), content_format: "html"
        });
    }
    let total = Math.max(n, Math.ceil((data.posts_count || posts.length) / 20));
    return Response.success({ posts: posts, page: n, total_pages: total }, n < total ? String(n + 1) : "");
}
