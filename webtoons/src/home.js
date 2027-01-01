function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/en", script: "search.js" },
        { title: "Thể loại", input: "/en/genres", script: "search.js" }
    ]);
}
