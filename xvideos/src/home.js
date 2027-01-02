load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/new/{page0}", script: "search.js" },
        { title: "Hay nhất", input: "/best", script: "search.js" },
        { title: "Amateur", input: "/c/Amateur-65/{page0}", script: "search.js" }
    ]);
}
