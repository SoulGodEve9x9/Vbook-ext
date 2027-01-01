load('config.js');
function execute() {
    return Response.success([
        { title: "Bảng xếp hạng", input: "rank", script: "search.js" },
        { title: "都市", input: "cat:都市", script: "search.js" },
        { title: "玄幻", input: "cat:玄幻", script: "search.js" },
        { title: "系统", input: "cat:系统", script: "search.js" },
        { title: "同人", input: "cat:同人", script: "search.js" }
    ]);
}
