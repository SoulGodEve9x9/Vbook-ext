function execute() {
    return Response.success([
        { title: "Trang chủ", input: "", script: "explore.js", type: "explore" },
        { title: "Mới đăng", input: "/truyen-moi-dang", script: "search.js" }
    ]);
}
