load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/{page1}", script: "search.js" },
        { title: "Amateur", input: "/categories/amateur/{page1}", script: "search.js" },
        { title: "4K", input: "/4k/{page1}", script: "search.js" }
    ]);
}
