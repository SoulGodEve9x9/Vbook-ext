load('config.js');
// Real category routes verified on the live site (static menu).
function execute() {
    return Response.success([
        { title: "校园", input: "/xiaoyuan_{page}.html", script: "search.js" },
        { title: "都市", input: "/dushi_{page}.html", script: "search.js" },
        { title: "古言", input: "/gudai_{page}.html", script: "search.js" },
        { title: "耽美", input: "/danmei_{page}.html", script: "search.js" },
        { title: "百合", input: "/baihe_{page}.html", script: "search.js" },
        { title: "恐怖", input: "/kongbu_{page}.html", script: "search.js" },
        { title: "网游", input: "/wangyou_{page}.html", script: "search.js" },
        { title: "其他", input: "/qita_{page}.html", script: "search.js" },
        { title: "罗曼史", input: "/luoman_{page}.html", script: "search.js" },
        { title: "同人小说", input: "/tongren_{page}.html", script: "search.js" },
        { title: "奇幻玄幻", input: "/qihuan_{page}.html", script: "search.js" },
        { title: "完本小说", input: "/wanben_{page}.html", script: "search.js" },
        { title: "排行榜", input: "/paihang/allvisit_{page}.html", script: "search.js" },
        { title: "最新入库", input: "/paihang/postdate_{page}.html", script: "search.js" },
        { title: "最近更新", input: "/paihang/lastupdate_{page}.html", script: "search.js" }
    ]);
}
