load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "成人短剧", input: "/duanju/page/{page}/", script: "search.js" },
        { title: "成人漫剧", input: "/manju/page/{page}/", script: "search.js" },
        { title: "真人剧", input: "/zhenrenju/page/{page}/", script: "search.js" },
        { title: "热播榜", input: "/paihang/page/{page}/", script: "search.js" },
        { title: "追剧日历", input: "/calendar/", script: "search.js" }
    ]);
}
