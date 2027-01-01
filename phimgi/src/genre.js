function execute() {
    return Response.success([
        {"title": "Hoạt hình 3D", "input": "/hoat-hinh-3d/", "script": "search.js"},
        {"title": "Anime", "input": "/anime/", "script": "search.js"},
        {"title": "Hành động", "input": "/the-loai/hanh-dong/", "script": "search.js"},
        {"title": "Huyền huyễn", "input": "/the-loai/huyen-huyen/", "script": "search.js"},
        {"title": "Hoàn thành", "input": "/hoan-thanh/", "script": "search.js"}
    ]);
}
