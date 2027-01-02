load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Đề cử", input: "/featured/{page1}/", script: "search.js" },
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "原创", input: "/tag/%E5%8E%9F%E5%88%9B/{page1}/", script: "search.js" }
    ]);
}
