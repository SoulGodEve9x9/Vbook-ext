function execute() {
    return Response.success([{"title": "Phim bộ", "input": "/phim-bo", "script": "search.js"}, {"title": "Phim lẻ", "input": "/phim-le", "script": "search.js"}]);
}
