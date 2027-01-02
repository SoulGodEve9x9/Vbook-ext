load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/search?max-results=20", script: "search.js" },
        { title: "少年阿宾", input: "/search/label/%E5%B0%91%E5%B9%B4%E9%98%BF%E5%AE%BE?max-results=20", script: "search.js" },
        { title: "姐夫的荣耀", input: "/search/label/%E5%A7%90%E5%A4%AB%E7%9A%84%E8%8D%A3%E8%80%80?max-results=20", script: "search.js" }
    ]);
}
