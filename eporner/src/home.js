load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/cat/all/{page1}/", script: "search.js" },
        { title: "Hay nhất", input: "/best-videos/{page1}/", script: "search.js" },
        { title: "Đánh giá cao", input: "/top-rated/{page1}/", script: "search.js" }
    ]);
}
