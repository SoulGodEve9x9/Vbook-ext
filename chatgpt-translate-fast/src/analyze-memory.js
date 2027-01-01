load('prompts.js');
load('client.js');
load('llm.js');

var ANALYSIS_TABLE = "translation_memory";
var ANALYSIS_MAX_CHAPTERS = 30;
var ANALYSIS_BLOCK_LENGTH = 24000;
var ANALYSIS_MAX_MEMORY_ROWS = 2000;
var ANALYSIS_MAX_CONTEXT_ROWS = 80;
var ANALYSIS_MAX_ENTITIES = 60;
var ANALYSIS_OVERLAP = 1500;
var ANALYSIS_MAX_CONTEXT_CHARS = 5000;

function execute() {
    var info;
    try {
        info = localBook.getInfo();
    } catch (e) {
        return Response.error("Không lấy được thông tin truyện: " + String(e));
    }
    if (!info || !info.id) {
        return Response.error("Action này chỉ dùng được khi mở cài đặt " + LLM_NAME + " Translate từ một truyện");
    }

    var apiKeys = analysisReadApiKeys();
    if (apiKeys.length === 0) {
        return Response.error("Vui lòng thêm " + LLM_NAME + " API key trong cài đặt extension");
    }

    var chapterLimit = analysisReadInteger("memory_analysis_chapters", 5, 1, ANALYSIS_MAX_CHAPTERS);
    var chapters = analysisCollectChapters(info, chapterLimit);
    if (chapters.length === 0) {
        return Response.error("Không tìm thấy nội dung chương gốc đã lưu từ chương đang đọc trở đi");
    }

    var memory = analysisLoadMemory(String(info.id));
    var languages = translationRecalledLanguages(String(info.id));
    llmTarget = languages.to || "";
    var analyzedBlocks = 0;
    var skippedBlocks = 0;
    var changedRows = 0;
    var failures = [];
    var checkpoint = analysisLoadCheckpoint(String(info.id));

    for (var chapterIndex = 0; chapterIndex < chapters.length; chapterIndex++) {
        var chapter = chapters[chapterIndex];
        var blocks = analysisSplitContent(chapter.text, ANALYSIS_BLOCK_LENGTH);

        for (var blockIndex = 0; blockIndex < blocks.length; blockIndex++) {
            var block = blocks[blockIndex];
            var blockKey = chapter.position + "|" + blockIndex + "|" +
                languages.from + "|" + languages.to + "|" + analysisTextHash(block);
            if (checkpoint[blockKey]) { skippedBlocks++; continue; }
            var result = analysisRequest(
                apiKeys,
                chapter,
                block,
                blockIndex,
                blocks.length,
                analysisBuildMemoryContext(memory, block),
                languages
            );
            if (result.error) {
                // Keep going: finished blocks are checkpointed, the rest can
                // be retried by running the action again.
                failures.push("chương " + chapter.position + " phần " +
                    (blockIndex + 1) + "/" + blocks.length + ": " + result.error);
                continue;
            }

            changedRows += analysisMergeEntities(
                String(info.id),
                memory,
                result.entities,
                block,
                chapter.position,
                translationIsChineseSource(block, languages.from),
                translationIsChineseLanguage(languages.to),
                languages
            );
            analyzedBlocks++;
            checkpoint[blockKey] = true;
            analysisSaveCheckpoint(String(info.id), checkpoint);
        }
    }

    var message = "Đã phân tích " + analyzedBlocks + " phần của " + chapters.length +
        " chương, thực hiện " + changedRows + " lượt cập nhật bộ nhớ dịch";
    if (skippedBlocks > 0) message += "; bỏ qua " + skippedBlocks + " phần đã phân tích trước đó";
    if (failures.length > 0) {
        message += "; " + failures.length + " phần lỗi (" + failures.join("; ") +
            "). Chạy lại action để thử tiếp các phần còn thiếu";
        if (analyzedBlocks === 0 && skippedBlocks === 0) return Response.error(message);
    }
    return Response.success(message);
}

function analysisTextHash(value) {
    var text = String(value || "");
    var hash = 5381;
    for (var i = 0; i < text.length; i++) {
        hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
    }
    return (hash >>> 0).toString(36) + "_" + text.length;
}

function analysisLoadCheckpoint(bookId) {
    try {
        var data = JSON.parse(privateGet("memory_analysis_checkpoint_" + bookId) || "{}");
        return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch (e) { return {}; }
}

function analysisSaveCheckpoint(bookId, checkpoint) {
    try {
        var keys = [];
        for (var key in checkpoint) {
            if (checkpoint.hasOwnProperty(key)) keys.push(key);
        }
        if (keys.length > 500) {
            var trimmed = {};
            for (var i = keys.length - 500; i < keys.length; i++) trimmed[keys[i]] = true;
            checkpoint = trimmed;
        }
        privateSet("memory_analysis_checkpoint_" + bookId, JSON.stringify(checkpoint));
    } catch (e) {}
}

function analysisCollectChapters(info, limit) {
    var toc;
    try {
        toc = localBook.getTableOfContent();
    } catch (e) {
        return [];
    }
    if (!Array.isArray(toc) || toc.length === 0) return [];

    toc.sort(function (left, right) {
        return Number(left.position || 0) - Number(right.position || 0);
    });

    var startPosition = parseInt(info.lastReadChapterIndex, 10);
    if (isNaN(startPosition) || startPosition < 0) startPosition = 0;
    var selected = [];
    var seenPositions = {};
    for (var index = 0; index < toc.length && selected.length < limit; index++) {
        var tocItem = toc[index];
        var position = Number(tocItem.position);
        if (isNaN(position) || position < startPosition) continue;
        if (String(tocItem.id || "").indexOf("_section_") >= 0) continue;
        if (seenPositions[position]) continue;

        var content;
        try {
            content = localBook.getChapterContent(position);
        } catch (e2) {
            continue;
        }
        if (!content || !content.content) continue;

        var raw = content.content.raw;
        if (raw === null || raw === undefined) raw = content.content[""];
        if (raw === null || raw === undefined || String(raw).trim() === "") continue;
        var cleaned = analysisCleanContent(String(raw));
        if (!cleaned) continue;

        seenPositions[position] = true;
        selected.push({
            position: position,
            title: analysisChapterTitle(tocItem.title, position),
            text: cleaned
        });
    }
    return selected;
}

function analysisChapterTitle(value, position) {
    if (value && value.raw) return String(value.raw);
    if (value && value[""]) return String(value[""]);
    if (value) {
        for (var key in value) {
            if (value.hasOwnProperty(key) && value[key]) return String(value[key]);
        }
    }
    return "Chương " + position;
}

function analysisCleanContent(value) {
    var text = String(value || "");
    if (/<[a-z][\s\S]*>/i.test(text)) {
        try {
            text = Html.parse(text).text();
        } catch (e) {}
    }
    return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
}

function analysisSplitContent(text, maxLength) {
    var blocks = [];
    var remaining = String(text || "").trim();
    while (remaining.length > maxLength) {
        var cut = remaining.lastIndexOf("\n\n", maxLength);
        if (cut < Math.floor(maxLength * 0.6)) cut = remaining.lastIndexOf("\n", maxLength);
        if (cut < Math.floor(maxLength * 0.6)) cut = maxLength;
        blocks.push(remaining.substring(0, cut).trim());
        // Overlap so entities/relationships crossing a block boundary are
        // seen whole in at least one block.
        var next = Math.max(0, cut - ANALYSIS_OVERLAP);
        var boundary = remaining.indexOf("\n\n", next);
        if (boundary >= 0 && boundary < cut) next = boundary;
        remaining = remaining.substring(next).trim();
        if (remaining.length >= maxLength && blocks.length > 200) break;
    }
    if (remaining) blocks.push(remaining);
    return blocks;
}

function analysisRequest(apiKeys, chapter, text, blockIndex, blockCount, memoryContext, languages) {
    var chinese = translationIsChineseSource(text, languages.from);
    var sourceName = chinese ? translationLanguageName("zh") : translationLanguageName(languages.from);
    var targetName = translationLanguageName(languages.to);
    var instruction = "Bạn là biên tập viên phân tích truyện để xây dựng bộ nhớ dịch bền vững từ " + sourceName +
        " sang " + targetName + ". " +
        "Chỉ trích xuất thông tin có độ tin cậy cao từ đoạn được cung cấp; không dịch toàn chương và không suy đoán khi thiếu bằng chứng. " +
        "Tên/cách dịch đã có trong BỘ NHỚ HIỆN TẠI là chuẩn bắt buộc, không tự đổi. " +
        "Phân biệt nhân vật trùng họ, gộp biệt danh vào đúng nhân vật, và ghi quan hệ theo góc nhìn của nhân vật đang xét. " +
        "Xưng hô chỉ ghi khi lời thoại hoặc vai vế cho thấy rõ. " +
        "Trả về duy nhất một JSON hợp lệ, không Markdown, dạng: " +
        '{"entities":[{"source":"tên/thuật ngữ đúng như nguyên văn","target":"cách dịch ổn định sang ngôn ngữ đích",' +
        '"kind":"character|place|organization|term","aliases":["biệt danh đúng như nguyên văn"],' +
        '"gender":"male|female|unknown","role":"vai trò ngắn gọn",' +
        '"relationships":[{"with":"tên nguyên văn của người kia","type":"quan hệ",' +
        '"addressTo":"nhân vật này gọi người kia","addressFrom":"người kia gọi nhân vật này"}],' +
        '"note":"ghi chú ngắn cần cho các chương sau","confidence":0.9}]}. ' +
        "Ưu tiên thực thể xuất hiện lặp lại hoặc quan trọng với truyện; bỏ qua thực thể chỉ thoáng qua một lần nếu không chắc chắn. " +
        "source và aliases phải là chuỗi xuất hiện nguyên văn trong đoạn hoặc đã có trong bộ nhớ; target viết bằng " + targetName + ". " +
        "Không lấy đại từ, từ thông thường, câu dài, dữ liệu mơ hồ; tối đa " + ANALYSIS_MAX_ENTITIES + " mục.";

    var userText = "CHƯƠNG: " + chapter.title + " (vị trí " + chapter.position +
        ", phần " + (blockIndex + 1) + "/" + blockCount + ")";
    if (memoryContext) userText += "\n\nBỘ NHỚ HIỆN TẠI:\n" + memoryContext;
    userText += "\n\nNỘI DUNG CẦN PHÂN TÍCH:\n" + text;

    var result = llmRequest(
        apiKeys,
        llmBuildBody(LLM_ANALYSIS_MODEL, instruction, userText, { temperature: 0.1, maxTokens: 8192, json: true }),
        120000
    );
    if (result.error) {
        analysisLog(
            "chapter=" + chapter.position +
            " part=" + (blockIndex + 1) + "/" + blockCount +
            " error=" + result.error
        );
        return { entities: [], error: result.error };
    }
    var parsed = analysisParseEntities(result.text);
    if (parsed.error) analysisLog("chapter=" + chapter.position + " parseError=" + parsed.error);
    return parsed;
}

function analysisParseEntities(value) {
    var text = analysisStripFence(value);
    var data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        var objectMatch = text.match(/\{[\s\S]*\}/);
        try {
            data = objectMatch ? JSON.parse(objectMatch[0]) : null;
        } catch (e2) {
            data = null;
        }
    }
    var entities = null;
    if (Array.isArray(data)) {
        entities = data;
    } else if (data && Array.isArray(data.entities)) {
        entities = data.entities;
    } else if (data && Array.isArray(data.items)) {
        entities = data.items;
    } else if (data && data.result && Array.isArray(data.result.entities)) {
        entities = data.result.entities;
    } else if (data && data.data && Array.isArray(data.data.entities)) {
        entities = data.data.entities;
    }
    // No recognised entity list = a failed block, not a successful empty
    // analysis; it must stay out of the checkpoint so it can be retried.
    if (!entities) return { entities: [], error: LLM_NAME + " trả về JSON không thể phân tích" };
    return { entities: entities.slice(0, ANALYSIS_MAX_ENTITIES), error: "" };
}

function analysisLoadMemory(bookId) {
    var memory = {};
    try {
        var total = localDatabase.count(bookId, ANALYSIS_TABLE);
        var rows;
        if (total > ANALYSIS_MAX_MEMORY_ROWS) {
            var half = Math.floor(ANALYSIS_MAX_MEMORY_ROWS / 2);
            rows = localDatabase.list(bookId, ANALYSIS_TABLE, 0, half) || [];
            var recent = localDatabase.list(bookId, ANALYSIS_TABLE, Math.max(0, total - half), half);
            for (var r = 0; recent && r < recent.length; r++) rows.push(recent[r]);
        } else {
            rows = localDatabase.list(bookId, ANALYSIS_TABLE, 0, Math.min(total, ANALYSIS_MAX_MEMORY_ROWS));
        }
        for (var index = 0; rows && index < rows.length; index++) {
            var key = analysisOneLine(rows[index].key);
            if (!key) continue;
            memory[key] = analysisParseMemoryValue(rows[index].value);
        }
    } catch (e) {}
    return memory;
}

function analysisParseMemoryValue(value) {
    var raw = String(value || "");
    try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.target) return parsed;
    } catch (e) {}
    return { target: raw, kind: "term", note: "", aliases: [], relationships: [], chapters: [] };
}

function analysisCountOccurrences(text, needle) {
    if (!needle) return 0;
    var count = 0, position = String(text).indexOf(needle);
    while (position >= 0 && count < 50) {
        count++;
        position = String(text).indexOf(needle, position + needle.length);
    }
    return count;
}

function analysisBuildMemoryContext(memory, text) {
    var scored = [];
    for (var source in memory) {
        if (!memory.hasOwnProperty(source)) continue;
        var data = memory[source] || {};
        var aliases = Array.isArray(data.aliases) ? data.aliases : [];
        var frequency = analysisCountOccurrences(text, source);
        for (var aliasIndex = 0; aliasIndex < aliases.length; aliasIndex++) {
            frequency += analysisCountOccurrences(text, String(aliases[aliasIndex]));
        }
        if (frequency === 0 && !translationTermInText(text, source)) continue;

        var line = "- " + source;
        if (aliases.length > 0) line += " (còn gọi: " + aliases.join(", ") + ")";
        line += " => " + String(data.target || "") + " [" + String(data.kind || "term") + "]";
        var details = [];
        if (data.gender && data.gender !== "unknown") details.push("giới tính " + data.gender);
        if (data.role) details.push(String(data.role));
        if (data.note) details.push(String(data.note));
        if (data.autoNote) details.push(String(data.autoNote));
        if (Array.isArray(data.relationships)) {
            for (var relationshipIndex = 0; relationshipIndex < data.relationships.length; relationshipIndex++) {
                var relationship = data.relationships[relationshipIndex];
                if (!relationship || !relationship.with || !relationship.type) continue;
                var relationshipText = relationship.with + ": " + relationship.type;
                if (relationship.addressTo) relationshipText += ", gọi " + relationship.addressTo;
                if (relationship.addressFrom) relationshipText += ", được gọi " + relationship.addressFrom;
                details.push(relationshipText);
            }
        }
        if (details.length > 0) line += " — " + details.join("; ");
        if (line.length > 400) line = line.substring(0, 400);
        var kindScore = data.kind === "character" ? 50 :
            data.kind === "place" || data.kind === "organization" ? 40 : 30;
        scored.push({
            line: line,
            score: kindScore + Math.min(frequency, 10) * 5 + Math.min(source.length, 12) * 2
        });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    var lines = [], chars = 0;
    for (var i = 0; i < scored.length && lines.length < ANALYSIS_MAX_CONTEXT_ROWS; i++) {
        if (chars + scored[i].line.length > ANALYSIS_MAX_CONTEXT_CHARS && lines.length > 0) continue;
        chars += scored[i].line.length;
        lines.push(scored[i].line);
    }
    return lines.join("\n");
}

function analysisMergeEntities(bookId, memory, entities, text, position, chinese, chineseTarget, languages) {
    if (!Array.isArray(entities) || entities.length === 0) return 0;
    var records = [];
    var touched = {};
    // Repeated/important entities first, so the cap keeps the right ones.
    entities = entities.slice().sort(function (a, b) {
        var aScore = analysisCountOccurrences(text, analysisOneLine(a && a.source)) * 10 +
            (a && a.kind === "character" ? 5 : 0);
        var bScore = analysisCountOccurrences(text, analysisOneLine(b && b.source)) * 10 +
            (b && b.kind === "character" ? 5 : 0);
        return bScore - aScore;
    });

    for (var index = 0; index < entities.length; index++) {
        var entity = entities[index];
        if (!entity) continue;
        var source = analysisOneLine(entity.source);
        var target = analysisOneLine(entity.target);
        if (!source || !target) continue;
        // A Chinese "translation" makes the model keep the source text; see translate.js.
        if (analysisContainsChinese(target) && !chineseTarget) continue;

        if (source.length < 2) continue;
        var canonical = analysisFindCanonical(memory, source);
        if (!canonical) {
            // A rich record may sit in the unloaded middle of a large
            // memory; load it before merging instead of overwriting it.
            try {
                var storedValue = localDatabase.get(bookId, ANALYSIS_TABLE, source);
                if (storedValue) {
                    memory[source] = analysisParseMemoryValue(storedValue);
                    canonical = source;
                }
            } catch (e) {}
        }
        if (!canonical && !translationIsMemoryTerm(source, target, text, chinese)) continue;
        if (!canonical) canonical = source;
        if (touched[canonical]) continue;

        var old = memory[canonical] || {};
        var merged = {};
        var confidence = parseFloat(entity.confidence);
        if (isNaN(confidence)) {
            confidence = Math.min(0.95, 0.6 + analysisCountOccurrences(text, source) * 0.08);
        }
        var oldConfidence = parseFloat(old.confidence);
        if (isNaN(oldConfidence)) oldConfidence = old.target ? 0.85 : 0;
        merged.target = analysisOneLine(old.target) || target;
        // Correct an auto-learned target only on clearly stronger evidence;
        // manual/analysis targets stay locked.
        if (old.target && old.provenance === "auto" && target !== old.target &&
                confidence > oldConfidence + 0.15) {
            merged.target = target;
        }
        merged.confidence = Math.max(oldConfidence, confidence);
        merged.provenance = old.provenance && old.provenance !== "auto" ? old.provenance : "analysis";
        if (languages) { merged.from = languages.from; merged.to = languages.to; }
        else if (old.from || old.to) { merged.from = old.from; merged.to = old.to; }
        merged.kind = analysisNormalizeKind(old.kind || entity.kind);
        merged.note = analysisOneLine(old.note || "");
        merged.aliases = analysisMergeAliases(old.aliases, entity.aliases, canonical, text, chinese);
        if (source !== canonical && merged.aliases.indexOf(source) < 0) merged.aliases.push(source);
        merged.gender = analysisMergeSingle(old.gender, entity.gender, "unknown");
        merged.role = analysisMergeText(old.role, entity.role, 400);
        merged.relationships = analysisMergeRelationships(old.relationships, entity.relationships);
        merged.autoNote = analysisMergeText(old.autoNote, entity.note, 500);
        merged.chapters = analysisMergeChapters(old.chapters, position);
        merged.updatedAt = Date.now();

        memory[canonical] = merged;
        records.push({ key: canonical, value: JSON.stringify(merged) });
        touched[canonical] = true;
    }

    if (records.length === 0) return 0;
    try {
        var written = Number(localDatabase.upsertAll(bookId, ANALYSIS_TABLE, records));
        return written > 0 ? written : records.length;
    } catch (e) {
        return 0;
    }
}

function analysisFindCanonical(memory, source) {
    if (memory[source]) return source;
    for (var key in memory) {
        if (!memory.hasOwnProperty(key)) continue;
        var aliases = memory[key] && Array.isArray(memory[key].aliases) ? memory[key].aliases : [];
        for (var index = 0; index < aliases.length; index++) {
            if (String(aliases[index]) === source) return key;
        }
    }
    return "";
}

function analysisMergeAliases(oldAliases, newAliases, source, text, chinese) {
    var result = [];
    var lists = [Array.isArray(oldAliases) ? oldAliases : [], Array.isArray(newAliases) ? newAliases : []];
    for (var listIndex = 0; listIndex < lists.length; listIndex++) {
        for (var index = 0; index < lists[listIndex].length; index++) {
            var alias = analysisOneLine(lists[listIndex][index]);
            if (!alias || alias === source) continue;
            if (chinese && !analysisContainsChinese(alias)) continue;
            if (listIndex === 1 && !translationTermInText(text, alias)) continue;
            if (result.indexOf(alias) < 0) result.push(alias);
            if (result.length >= 20) return result;
        }
    }
    return result;
}

function analysisMergeRelationships(oldRelationships, newRelationships) {
    var result = [];
    var seen = {};
    var lists = [
        Array.isArray(oldRelationships) ? oldRelationships : [],
        Array.isArray(newRelationships) ? newRelationships : []
    ];
    for (var listIndex = 0; listIndex < lists.length; listIndex++) {
        for (var index = 0; index < lists[listIndex].length; index++) {
            var item = lists[listIndex][index];
            if (!item) continue;
            var withName = analysisOneLine(item.with);
            var type = analysisOneLine(item.type);
            if (!withName || !type) continue;
            var key = withName.toLowerCase() + "|" + type.toLowerCase();
            if (seen[key]) continue;
            seen[key] = true;
            result.push({
                with: withName,
                type: type,
                addressTo: analysisOneLine(item.addressTo || ""),
                addressFrom: analysisOneLine(item.addressFrom || "")
            });
            if (result.length >= 20) return result;
        }
    }
    return result;
}

function analysisMergeChapters(oldChapters, position) {
    var result = Array.isArray(oldChapters) ? oldChapters.slice(0) : [];
    if (result.indexOf(position) < 0) result.push(position);
    if (result.length > 30) result = result.slice(result.length - 30);
    return result;
}

function analysisMergeSingle(oldValue, newValue, fallback) {
    var oldText = analysisOneLine(oldValue || "");
    var newText = analysisOneLine(newValue || "");
    if (oldText && oldText !== fallback) return oldText;
    return newText || oldText || fallback;
}

function analysisMergeText(oldValue, newValue, maxLength) {
    var oldText = analysisOneLine(oldValue || "");
    var newText = analysisOneLine(newValue || "");
    if (!oldText) return newText.substring(0, maxLength);
    if (!newText || oldText.indexOf(newText) >= 0) return oldText.substring(0, maxLength);
    return (oldText + "; " + newText).substring(0, maxLength);
}

function analysisNormalizeKind(value) {
    var kind = String(value || "term").toLowerCase();
    if (kind === "character" || kind === "place" || kind === "organization" || kind === "term") return kind;
    return "term";
}

// ChatGPT uses the signed-in Plus account; no API key is involved.
function analysisReadApiKeys() {
    return ["gpt-6-2"];
}

function analysisReadConfig(key, fallback) {
    var value = localConfig.getItem(translationConfigKey(key));
    return value === null || value === undefined || value === "" ? fallback : String(value);
}

function analysisReadInteger(key, fallback, min, max) {
    var value = parseInt(analysisReadConfig(key, String(fallback)), 10);
    if (isNaN(value)) value = fallback;
    if (value < min) value = min;
    if (value > max) value = max;
    return value;
}



function analysisStripFence(value) {
    var text = String(value || "").trim();
    var match = text.match(/^```[^\n]*\n([\s\S]*?)\n```$/);
    return match ? match[1] : text;
}

function analysisContainsChinese(value) {
    return /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3007]|[\ud840-\ud87f][\udc00-\udfff]|[\ud880-\ud88f][\udc00-\udfff]/.test(String(value || ""));
}

function analysisOneLine(value) {
    return String(value || "").replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function analysisLog(message) {
    console.log("[" + LLM_NAME + " Memory Analysis] " + String(message));
}
