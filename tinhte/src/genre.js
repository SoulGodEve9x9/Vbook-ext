function execute() {
    return Response.success([
        { title: "Trang chủ", input: "/latest", script: "search.js" },
        { title: "Nổi bật", input: "/promoted", script: "search.js" }
    ]);
}
