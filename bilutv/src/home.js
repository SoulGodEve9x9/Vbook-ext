function execute() {
    return Response.success([{"title": "Trang chủ", "input": "/", "script": "search.js"}, {"title": "Phim bộ", "input": "/phim-bo", "script": "search.js"}, {"title": "Phim lẻ", "input": "/phim-le", "script": "search.js"}]);
}
