function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/", script: "search.js" },
        { title: "Thể loại", input: "/the-loai/co-dai.html", script: "search.js" }
    ]);
}
