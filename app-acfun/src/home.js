function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Bảng xếp hạng", input: "0", script: "search.js" },
        { title: "动画", input: "1", script: "search.js" },
        { title: "生活", input: "86", script: "search.js" },
        { title: "虚拟偶像", input: "207", script: "search.js" }
    ]);
}
