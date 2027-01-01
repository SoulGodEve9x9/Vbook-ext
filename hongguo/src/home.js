load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "真人剧", input: "/category/real-drama?page={page}", script: "search.js" },
        { title: "漫剧", input: "/category/comic-drama?page={page}", script: "search.js" },
        { title: "AI剧", input: "/category/ai-drama?page={page}", script: "search.js" },
        { title: "热播榜", input: "/rank/hot-drama?page={page}", script: "search.js" }
    ]);
}
