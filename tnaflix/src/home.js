load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/new/{page1}", script: "search.js" },
        { title: "Top Rated", input: "/toprated/{page1}", script: "search.js" },
        { title: "Amateur", input: "/amateur-porn/{page1}", script: "search.js" }
    ]);
}
