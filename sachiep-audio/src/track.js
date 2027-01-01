load('config.js');
function execute(data) {
    return Response.success({ data: data, headers: { "Referer": BASE_URL + "/" } });
}
