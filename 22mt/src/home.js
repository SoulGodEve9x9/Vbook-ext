function execute() {
    return Response.success([
        {title: "Mới cập nhật", input: "/lastupdate/", script: "updates.js"},
        {title: "Mới đăng", input: "/lastpost/", script: "updates.js"},
        {title: "Hoàn thành", input: "/full/", script: "updates.js"}
    ]);
}
