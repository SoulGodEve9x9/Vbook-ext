function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Trang chủ", "input": "/", "script": "search.js"}, {"title": "Phim chiếu rạp", "input": "/phim-chieu-rap/", "script": "search.js"}]);
}
