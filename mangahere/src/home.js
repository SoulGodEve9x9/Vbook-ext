function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/directory/", script: "search.js" },
        { title: "Thể loại", input: "/directory/", script: "search.js" }
    ]);
}
