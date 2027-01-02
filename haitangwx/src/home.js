load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới cập nhật", input: "/paihang/lastupdate_{page}.html", script: "search.js" },
        { title: "Xếp hạng", input: "/paihang/allvisit_{page}.html", script: "search.js" },
        { title: "都市", input: "/dushi_{page}.html", script: "search.js" }
    ]);
}
