load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/videos/{page1}", script: "search.js" },
        { title: "Amateur", input: "/amateur-porn/{page1}", script: "search.js" },
        { title: "4K", input: "/4k-porn/{page1}", script: "search.js" }
    ]);
}
