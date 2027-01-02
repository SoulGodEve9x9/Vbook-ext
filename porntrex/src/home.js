load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/latest-updates/{page1}/", script: "search.js" },
        { title: "Phổ biến", input: "/most-popular/{page1}/", script: "search.js" },
        { title: "Top Rated", input: "/top-rated/{page1}/", script: "search.js" }
    ]);
}
