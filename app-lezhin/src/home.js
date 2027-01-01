load('config.js');
function execute() {
    return Response.success([
        { title: "Xếp hạng", script: "genre.js", input: "ranking" },
        { title: "Miễn phí", script: "genre.js", input: "free" },
        { title: "Mới cập nhật", script: "genre.js", input: "new" }
    ]);
}
