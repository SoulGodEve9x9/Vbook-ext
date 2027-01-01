function execute() {
    return Response.success([
        { title: "玄幻奇幻", input: "/category/xuanhuan/", script: "cate.js" },
        { title: "武侠仙侠", input: "/category/wuxia/", script: "cate.js" },
        { title: "现代都市", input: "/category/dushi/", script: "cate.js" },
        { title: "历史军事", input: "/category/lishi/", script: "cate.js" },
        { title: "游戏竞技", input: "/category/youxi/", script: "cate.js" },
        { title: "科幻灵异", input: "/category/kehuan/", script: "cate.js" },
        { title: "女生言情", input: "/category/yanqing/", script: "cate.js" }
    ]);
}
