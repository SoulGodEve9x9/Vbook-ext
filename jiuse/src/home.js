load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "list:latest", script: "search.js" },
        { title: "Đang hot", input: "list:hot", script: "search.js" },
        { title: "原创", input: "\u539f\u521b", script: "search.js" }
    ]);
}
