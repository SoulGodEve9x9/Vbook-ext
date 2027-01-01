load('config.js');
function execute(query, page) {
    query = query || "/latest";
    let n = parseInt(page) || 1;
    if (query.charAt(0) === "/") {
        let data = fetchJson(BASE_URL + query + ".json?page=" + (n - 1));
        if (!data) return Response.error("Không tải được danh sách");
        let items = topicItems(data);
        let hasNext = !!(data.topic_list && data.topic_list.more_topics_url) && items.length > 0;
        return Response.success(items, hasNext ? String(n + 1) : "");
    }
    let data = fetchJson(BASE_URL + "/search.json?q=" + encodeURIComponent(query) + "&page=" + n);
    if (!data) return Response.error("Không tìm được");
    let topics = data.topics || [];
    let items = [];
    for (let i = 0; i < topics.length; i++) {
        items.push({ name: topics[i].title, link: BASE_URL + "/t/" + topics[i].slug + "/" + topics[i].id,
            replies: String(Math.max(0, (topics[i].posts_count || 1) - 1)), time: topics[i].last_posted_at || "" });
    }
    return Response.success(items, topics.length >= 50 ? String(n + 1) : "");
}
