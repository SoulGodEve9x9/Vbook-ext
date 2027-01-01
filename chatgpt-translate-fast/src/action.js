load('llm.js');

// NOTE (v24): operational actions such as "check ChatGPT login", "clear
// Baidu token" or "export/import prompts" cannot be added from here alone:
// each action needs its own script file to run, and this file only declares
// the list. Add small mf_*.js scripts for those and register them in
// plugin.json (group B) instead of pointing an action at a script whose
// execute() does something else.
function execute() {
    var actions = {
        restore_defaults: {
            name: "Khôi phục prompt gốc",
            description: "Đặt lại prompt/style gốc của " + LLM_NAME + " Translate về mặc định (có sao lưu prompt cũ trước). " +
                "Không đụng kho prompt cá nhân, lựa chọn theo truyện, công tắc mf hay bộ nhớ dịch.",
            script: "reset-defaults.js"
        }
    };
    try {
        var book = localBook.getInfo();
        if (book && book.id) {
            actions.analyze_translation_memory = {
                name: "Phân tích tên và quan hệ",
                description: "Phân tích từ chương đang đọc và các chương kế sau để cập nhật bộ nhớ dịch của truyện",
                script: "analyze-memory.js"
            };
        }
    } catch (e) {}
    return Response.success(actions);
}
