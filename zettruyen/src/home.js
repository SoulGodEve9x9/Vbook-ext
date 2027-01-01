function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/", script: "search.js" },
        { title: "Thể loại", input: "/the-loai/manhwa", script: "search.js" }
    ]);
}
