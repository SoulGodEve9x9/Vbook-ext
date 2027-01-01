function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Trang chủ", "input": "/", "script": "search.js"}, {"title": "Bảng xếp hạng", "input": "/bang-xep-hang.html", "script": "search.js"}]);
}
