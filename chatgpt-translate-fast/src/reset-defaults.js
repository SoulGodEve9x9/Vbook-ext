load('prompts.js');

// Scope: only the original prompt/style table. The mf prompt library
// (mf22_prompts), per-book prompt choices, mf_* toggles and translation
// memory are NOT touched here.
//
// Safer order than clear-then-write:
//   1. snapshot current rows into a backup table (abort if that fails,
//      nothing has changed yet),
//   2. upsert the defaults over the same keys (custom rows still present),
//   3. only then delete leftover custom keys.
// If step 2 fails, the snapshot is written back. If step 3 fails, the
// defaults are already in place and the backup still holds the old rows.
var RESET_BACKUP_TABLE = "translation_prompts_backup";
var RESET_BACKUP_AT_KEY = "translation_prompts_backup_at";

function resetListAllRows() {
    var rows = [];
    var total = 0;
    try { total = Number(localDatabase.count(TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE)) || 0; } catch (e) {}
    var offset = 0;
    while (offset < total) {
        var page = localDatabase.list(TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE, offset, 200) || [];
        if (!page.length) break;
        for (var i = 0; i < page.length; i++) rows.push({ key: String(page[i].key || ""), value: String(page[i].value || "") });
        offset += page.length;
    }
    return rows;
}

function execute() {
    try {
        var snapshot = resetListAllRows();
        var defaults = translationDefaultPrompts();
        var defaultRows = [];
        var defaultKeys = {};
        for (var style in defaults) {
            if (Object.prototype.hasOwnProperty.call(defaults, style)) {
                defaultRows.push({ key: style, value: defaults[style] });
                defaultKeys[style] = true;
            }
        }

        // 1. Backup first. Any failure here aborts before touching prompts.
        try {
            localDatabase.clear(TRANSLATION_PROMPT_SCOPE, RESET_BACKUP_TABLE);
            if (snapshot.length > 0) {
                var backedUp = Number(localDatabase.upsertAll(
                    TRANSLATION_PROMPT_SCOPE, RESET_BACKUP_TABLE, snapshot));
                if (backedUp !== snapshot.length) {
                    return Response.error("Không sao lưu được prompt hiện tại (" + backedUp + "/" +
                        snapshot.length + " dòng) nên chưa đặt lại gì cả.");
                }
            }
            privateSet(RESET_BACKUP_AT_KEY, String(Date.now()));
        } catch (eBackup) {
            return Response.error("Không sao lưu được prompt hiện tại nên chưa đặt lại gì cả: " + String(eBackup));
        }

        // 2. Write defaults over existing keys; custom rows are still there
        //    if this fails, and the snapshot can be restored.
        if (defaultRows.length > 0) {
            var inserted = 0;
            try {
                inserted = Number(localDatabase.upsertAll(
                    TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE, defaultRows));
            } catch (eWrite) {
                inserted = -1;
            }
            if (inserted !== defaultRows.length) {
                try {
                    if (snapshot.length > 0) {
                        localDatabase.upsertAll(TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE, snapshot);
                    }
                } catch (eRestore) {}
                return Response.error("Không ghi đủ prompt mặc định; đã cố khôi phục prompt cũ từ bản sao lưu.");
            }
        }

        // 3. Delete leftover custom keys only now that defaults are in.
        var failedDeletes = 0;
        for (var i = 0; i < snapshot.length; i++) {
            var key = snapshot[i].key;
            if (key && !defaultKeys[key]) {
                try {
                    localDatabase.delete(TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE, key);
                } catch (eDelete) {
                    failedDeletes++;
                }
            }
        }
        if (failedDeletes > 0) {
            return Response.error("Prompt mặc định đã khôi phục, nhưng còn " + failedDeletes +
                " prompt tùy chỉnh chưa xóa được. Bản sao lưu trước khi đặt lại vẫn được giữ.");
        }

        translationNextConfigGeneration();
        return Response.success("Đã khôi phục prompt/style gốc về mặc định. Kho prompt cá nhân, lựa chọn prompt theo truyện, " +
            "các công tắc mf và bộ nhớ dịch không bị đụng tới. Prompt cũ đã được sao lưu trước khi đặt lại. " +
            "Hãy mở lại trang cài đặt extension.");
    } catch (e) {
        return Response.error("Không thể khôi phục prompt gốc: " + String(e));
    }
}
