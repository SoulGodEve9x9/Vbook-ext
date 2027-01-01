load('prompts.js');

function execute() {
    var definitions = translationDefaultStyleDefinitions();
    var styles = [];
    var byId = {};
    for (var definitionIndex = 0; definitionIndex < definitions.length; definitionIndex++) {
        var item = {
            id: definitions[definitionIndex].id,
            name: definitions[definitionIndex].name,
            description: definitions[definitionIndex].description
        };
        styles.push(item);
        byId[item.id] = item;
    }

    try {
        var total = Number(localDatabase.count(TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE)) || 0;
        var limit = Math.min(total, 1000);
        if (total > limit) {
            console.log("[style] " + total + " prompt rows, only first " + limit + " listed");
        }
        var offset = 0;
        while (offset < limit) {
            var rows = localDatabase.list(
                TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE, offset, Math.min(200, limit - offset)) || [];
            if (!rows.length) break;
            offset += rows.length;
            for (var rowIndex = 0; rowIndex < rows.length; rowIndex++) {
                var id = String(rows[rowIndex].key || "").trim();
                if (!id) continue;
                if (byId[id]) {
                    // A stored row with a default id overrides that default
                    // prompt when translating; say so instead of hiding it.
                    if (byId[id].description.indexOf("Đã tùy chỉnh") !== 0) {
                        byId[id].name = byId[id].name + " (đã sửa)";
                        byId[id].description = "Đã tùy chỉnh — đang ghi đè mẫu mặc định cùng mã. " +
                            "Dùng Khôi phục prompt gốc để quay về mặc định.";
                    }
                    continue;
                }
                // Never echo prompt content into the picker description.
                var custom = {
                    id: id,
                    name: id,
                    description: "Prompt tùy chỉnh (nội dung không hiển thị ở đây)"
                };
                styles.push(custom);
                byId[id] = custom;
            }
        }
    } catch (e) {
        console.log("[style] cannot list custom prompts: " + String(e));
    }

    return Response.success(styles);
}
