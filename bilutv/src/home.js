function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Trang chủ", "input": "/", "script": "search.js"}, {"title": "Phim bộ", "input": "/phim-bo", "script": "search.js"}, {"title": "Phim lẻ", "input": "/phim-le", "script": "search.js"}]);
}
