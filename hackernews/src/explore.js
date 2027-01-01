load('config.js');
// Fanqie-style forum discover page: front-page threads (author, points and
// comment counts on each item), topic chips and Ask/Show shelves.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let data = fetchJson(API + "/search?tags=front_page&hitsPerPage=12");
    if (!data || !data.hits) return Response.error("Không tải được Hacker News");
    let topics = [["Front page", "front_page"], ["Stories", "story"], ["Ask HN", "ask_hn"],
        ["Show HN", "show_hn"], ["Jobs", "job"]];
    return Response.success([
        { id: "featured", title: "Nổi bật", subtitle: "Front page · Điểm, tác giả và bình luận trên từng chủ đề",
            type: "thread_list", items: hitItems(data.hits || []), more: moreList("Front page", "front_page") },
        { id: "topics", title: "Chủ đề", subtitle: "Chọn theo loại chủ đề", type: "chip",
            items: topics.map(function (t) { return { name: t[0], action: moreList(t[0], t[1]) }; }) },
        { id: "ask", title: "Ask HN", subtitle: "Câu hỏi từ cộng đồng", type: "thread_list",
            script: "search.js", input: "ask_hn", more: moreList("Ask HN", "ask_hn") },
        { id: "latest", title: "Cập nhật gần đây", subtitle: "Stories trên Hacker News", type: "thread_list",
            script: "search.js", input: "story", more: moreList("Stories", "story") }
    ]);
}
