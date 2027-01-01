function execute() {
    return Response.success([
        { title: "Trang chủ", input: "/", script: "search.js" },
        { title: "Nhiệt huyết", input: "/manhua-rexue/", script: "search.js" },
        { title: "Cập nhật", input: "/manhua-new/", script: "search.js" }
    ]);
}
