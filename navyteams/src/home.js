function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, {"title": "Truyện tranh", "input": "/danh-sach-truyen/truyen-tranh", "script": "search.js"}, {"title": "Trang chủ", "input": "/", "script": "search.js"}]);
}
