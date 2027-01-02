load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/newest?page={page}", script: "search.js" },
        { title: "Top Rated", input: "/top?page={page}", script: "search.js" },
        { title: "Amateur", input: "/redtube/amateur?page={page}", script: "search.js" }
    ]);
}
