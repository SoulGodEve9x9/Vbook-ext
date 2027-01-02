load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/search?max-results=20", script: "search.js" },
        { title: "精选作品", input: "/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20", script: "search.js" },
        { title: "现代情色", input: "/search/label/%E7%8E%B0%E4%BB%A3%E6%83%85%E8%89%B2?max-results=20", script: "search.js" }
    ]);
}
