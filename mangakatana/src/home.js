function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/latest", script: "search.js" },
        { title: "Thể loại", input: "/genre/manhwa", script: "search.js" }
    ]);
}
