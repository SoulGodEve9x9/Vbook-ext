function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Phim mới", "input": "danh-sach/phim-moi", "script": "search.js"}, {"title": "Phim bộ", "input": "danh-sach/phim-bo", "script": "search.js"}, {"title": "Phim lẻ", "input": "danh-sach/phim-le", "script": "search.js"}, {"title": "Hoạt hình", "input": "danh-sach/hoat-hinh", "script": "search.js"}]);
}
