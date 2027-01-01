function execute() {
    return Response.success([{"title": "Phim bộ", "input": "/danh-sach/phim-bo", "script": "search.js"}, {"title": "Phim lẻ", "input": "/danh-sach/phim-le", "script": "search.js"}]);
}
