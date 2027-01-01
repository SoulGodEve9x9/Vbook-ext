load('config.js');
function execute(data) {
    return Response.success({ data: String(data || ""), headers: { "Referer": BASE_URL + "/" } });
}
