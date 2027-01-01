load("mf_prose.js");
load("mf_catalog.js");

function execute(){
    var id=mf22Book(),pick=mf22Resolve(localConfig,id);
    var state=mfOptions();
    state.prose=pick.text;
    var template=mfTemplate(pick.text,state.on);
    var editor=mfEditorRules(state);
    var rows=[];
    rows.push((id?"Truyện này":"Dùng chung")+" · "+mf22DisplayName(pick.name));
    if(pick.warning)rows.push("⚠ "+pick.warning);
    rows.push("");
    rows.push("=== 1. Mẫu đã chọn ("+pick.text.length+" ký tự) ===");
    rows.push(pick.text);
    rows.push("");
    rows.push("=== 2. Template lượt dịch đầu ("+template.length+" ký tự) ===");
    rows.push("Các ô {style_prompt}, {source_prompt}, {custom_instruction}, {memory_prompt} được bộ dịch gốc điền khi gửi; nội dung thật của chúng không hiện ở đây.");
    rows.push(template);
    rows.push("");
    rows.push("=== 3. Luật lượt soát ("+editor.length+" ký tự) ===");
    rows.push("Yêu cầu riêng của truyện, nếu có, được cộng thêm vào phần này khi soát.");
    rows.push(editor);
    return Response.success(rows.join("\n"));
}
