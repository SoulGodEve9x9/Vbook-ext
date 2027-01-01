load('baidu.js');
load('prompts.js');
load('client.js');
load('llm.js');

var TRANSLATION_MEMORY_TABLE = "translation_memory";
var MAX_MEMORY_ROWS = 2000;
var MAX_MEMORY_MATCHES = 80;
var MAX_MEMORY_CHARS = 5000;
var MAX_MEMORY_NOTE_CHARS = 240;
var MAX_LEARNED_ITEMS = 20;
var MAX_CHINESE_REPAIR_FRAGMENTS = 40;
var MAX_CHINESE_REPAIR_ROUNDS = 2;
var CHINESE_FRAGMENT_CONTEXT_LENGTH = 80;

function execute(text, from, to, source, model, style) {
    text = text || "";
    from = from || "auto";
    to = to || "";
    source = source || "";
    model = llmNormalizeModel(model);
    style = style || "natural";

    if (!text) {
        return Response.success("");
    }
    if (!to) {
        return Response.error("Chưa chọn ngôn ngữ đích");
    }
    llmTarget = to;

    // Việt Convert: the chapter is edited with the editing style; what the engine doesn't
    // send to the AI (titles, blurbs, by its settings) is already Vietnamese and stays.
    // Chinese text (the source chosen for every book) is translated as usual.
    if (from === TRANSLATION_CONVERT_LANGUAGE) {
        if (translationIsChineseSource(text, "auto")) {
            from = "auto";
        } else {
            if (!shouldUseProvider(source)) return Response.success(text);
            from = "vi";
            style = "bien-tap";
        }
    }

    // ChatGPT uses the signed-in account; there is no API key to check.
    var apiKeys = readApiKeys();

    if (!shouldUseProvider(source)) {
        var fallback = translateWithFallback(text, from, to, source);
        if (fallback.text) return Response.success(fallback.text);
        // Baidu does not cover every listed language; use the model instead.
    }

    // The model can hand "auto-detected" text back untranslated, while the same text with
    // an explicit source translates fine; name the detected language when it is certain.
    if (from === "auto") from = translationDetectLanguage(text) || "auto";

    var temperature = readNumber("temperature", 0.2, 0, 2);
    var maxOutputTokens = Math.round(readNumber("max_output_tokens", 16384, 256, 65536));
    var customInstruction = readBookCustomInstruction();
    var memoryContext = loadTranslationMemory(text, from, to, source);
    var learnMemory = memoryContext.enabled && readBoolean("auto_translation_memory", false);
    var systemInstruction = buildInstruction(
        text,
        from,
        to,
        source,
        style,
        customInstruction,
        memoryContext.prompt
    );

    var result = requestTranslation(apiKeys, model, systemInstruction, text, temperature, maxOutputTokens,
        llmKeptChatKey(to));
    if (result.error) {
        // Optional chapter fallback (default off: the app may cache a QT/Baidu
        // chapter as the finished translation). Only for infrastructure errors.
        if (source === "chapterContent" && readBoolean("chapter_fallback", false) &&
                /đăng nhập|quota|giới hạn|timeout|hết thời gian|mạng|kết nối|bận|401|429|offline|socket/i.test(result.error)) {
            var chapterFallback = translateWithFallback(text, from, to, source);
            if (chapterFallback.text) return Response.success(chapterFallback.text);
        }
        return Response.error(result.error);
    }
    var finalText = result.text;

    var apiKey = apiKeys[result.keyIndex];
    // A mostly untranslated chapter is translated again below, not patched piece by piece.
    if (!translationIsUntranslated(finalText, text, from, to) && shouldRepairChinese(finalText, text, from, to)) {
        finalText = repairRemainingChinese(model, apiKey, finalText, to, memoryContext.prompt, maxOutputTokens);
    }

    // The model sometimes hands the text back untranslated, typically when the book's
    // memory holds source-language "translations". Retry once without memory; never return
    // (and so never let the app cache) a mostly untranslated result as a success.
    if (translationIsUntranslated(finalText, text, from, to)) {
        var retryInstruction = buildInstruction(text, from, to, source, style, customInstruction, "") +
            "\n\nBẮT BUỘC: dịch toàn bộ văn bản sang " + translationLanguageName(to) +
            ". Không được chép lại nguyên văn và không giữ lại câu nào bằng ngôn ngữ gốc.";
        var retry = requestTranslation([apiKey], model, retryInstruction, text, temperature, maxOutputTokens);
        if (retry.error) return Response.error(retry.error);
        finalText = retry.text;
        if (shouldRepairChinese(finalText, text, from, to)) {
            finalText = repairRemainingChinese(model, apiKey, finalText, to, "", maxOutputTokens);
        }
        if (translationIsUntranslated(finalText, text, from, to)) {
            return Response.error(LLM_NAME + " trả về bản dịch vẫn giống nguyên văn. Hãy thử lại hoặc đổi model.");
        }
        learnMemory = false;
    }

    if (shouldRepairChinese(finalText, text, from, to)) {
        finalText = repairChineseWithQt(finalText, to);
        var left = countChinese(finalText);
        if (left > 0) console.log("Còn sót " + left + " chữ Hán sau khi sửa");
    }

    if (learnMemory && !translationChapterLearned(memoryContext.bookId, text, finalText)) {
        var learnedItems = extractTranslationMemory(model, apiKey, text, finalText, from, to, memoryContext);
        persistTranslationMemory(memoryContext, text, finalText, learnedItems);
        translationMarkChapterLearned(memoryContext.bookId, text, finalText);
    }

    return Response.success(finalText);
}

// `chatKey` continues the book's side chat. Returns { text, keyIndex, error }.
function requestTranslation(apiKeys, model, systemInstruction, text, temperature, maxOutputTokens, chatKey) {
    var result = llmRequest(
        apiKeys,
        llmBuildBody(model, systemInstruction, text, {
            temperature: temperature,
            maxTokens: maxOutputTokens,
            keepChat: !!chatKey && chatKey.indexOf("global_") !== 0
        }),
        120000,
        chatKey,
        function (answer) {
            return translationAnswerComplete(answer, text);
        }
    );
    if (result.error) return { text: "", keyIndex: result.keyIndex, error: result.error };
    // A cut-off chapter would be cached as a finished translation.
    if (result.finishReason === "length" || result.finishReason === "max_tokens") {
        return {
            text: "",
            keyIndex: result.keyIndex,
            error: "Bản dịch bị cắt vì vượt giới hạn đầu ra. Hãy tải lại chương hoặc chia nhỏ đoạn dịch."
        };
    }
    if (!result.text) {
        return {
            text: "",
            keyIndex: result.keyIndex,
            error: result.finishReason
                ? LLM_NAME + " không thể dịch: " + result.finishReason
                : LLM_NAME + " không trả về bản dịch"
        };
    }
    var translation = parseTranslationResult(stripCodeFence(result.text), false).translation;
    if (!translation) return { text: "", keyIndex: result.keyIndex, error: LLM_NAME + " không trả về bản dịch hợp lệ" };
    return { text: translation, keyIndex: result.keyIndex, error: "" };
}

function countTextLines(value) {
    return (String(value).match(/[^\s][^\n]*/g) || []).length;
}

// Complete enough to stop waiting: most lines present, no editorial preamble,
// and not the same text pasted twice. Merged paragraphs are acceptable.
function translationAnswerComplete(answer, text) {
    var value = String(answer || "").trim();
    if (!value) return false;
    if (/^(?:here(?:'s| is) (?:the )?translation|bản dịch(?: của đoạn trên)?\s*[:：]|dưới đây là bản dịch)/i.test(value)) return false;
    var lines = countTextLines(value), need = countTextLines(text);
    var sentences = (value.match(/[.!?…。！？]+/g) || []).length;
    if (need > 1 && lines < Math.ceil(need * 0.8) && sentences < need) return false;
    if (value.length < String(text).length * 0.35 && need > 3) return false;
    var half = Math.floor(value.length / 2);
    if (half > 200 && value.substring(0, half).trim() === value.substring(value.length - half).trim()) return false;
    return true;
}

function shouldUseProvider(source) {
    if (source === "tableOfContent") return readBoolean("translate_table_of_content", false);
    if (source === "detail") return readBoolean("translate_detail", false);
    if (source === "discovery") return readBoolean("translate_discovery", false);
    return true;
}

function translateWithFallback(text, from, to, source) {
    var qtText = "";
    if (readBoolean("use_qt_fallback", true)) {
        qtText = translateWithQt(text, from, to, source);
        if (qtText && !containsChinese(qtText) && !translationIsUntranslated(qtText, text, from, to)) {
            return { text: applyBookNameReplacements(qtText, text, from, to), error: "" };
        }
    }

    var baiduResult = { text: "", error: "" };
    if (readBoolean("use_baidu_fallback", true)) {
        baiduResult = baiduTranslateText(text, from, to);
    }
    if (baiduResult.text && !translationIsUntranslated(baiduResult.text, text, from, to)) {
        return { text: applyBookNameReplacements(baiduResult.text, text, from, to), error: "" };
    }
    if (qtText) return { text: applyBookNameReplacements(qtText, text, from, to), error: "" };
    return { text: "", error: baiduResult.error || "Không thể dịch bằng QT/Baidu" };
}

// Keep fallback output consistent with the book's locked names (longest first).
function applyBookNameReplacements(translated, original, from, to) {
    var value = String(translated || "");
    if (to !== "vi" || !isChineseSource(original, from)) return value;
    var pairs = [];
    try {
        var dictionaries = [localBook.getNames(), localBook.getQtNames()];
        for (var d = 0; d < dictionaries.length; d++) {
            var dictionary = dictionaries[d] || {};
            for (var sourceTerm in dictionary) {
                if (!dictionary.hasOwnProperty(sourceTerm)) continue;
                var target = String(dictionary[sourceTerm] || "").trim();
                if (sourceTerm && target && !containsChinese(target) &&
                        String(original).indexOf(sourceTerm) >= 0 && value.indexOf(sourceTerm) >= 0) {
                    pairs.push([sourceTerm, target]);
                }
            }
        }
    } catch (e) { return value; }
    pairs.sort(function (a, b) { return b[0].length - a[0].length; });
    for (var i = 0; i < pairs.length; i++) {
        value = value.split(pairs[i][0]).join(pairs[i][1]);
    }
    return value;
}

function translateWithQt(text, from, to, source) {
    if (to !== "vi") return "";
    if (!isChineseSource(text, from)) return "";

    try {
        var result = Qt.translate(text, to, {
            source: source,
            chapter_name: source === "tableOfContent",
            first_line_chapter_name: source === "tableOfContent",
            first_capitalize: true
        });
        var translated = result && result.translateText ? String(result.translateText).trim() : "";
        return translated && translated !== String(text).trim() ? translated : "";
    } catch (e) {
        return "";
    }
}

var translationMemoryCache = { key: "", context: null };

function translationTextHash(value) {
    var text = String(value || "");
    var hash = 5381;
    for (var i = 0; i < text.length; i++) {
        hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
    }
    return (hash >>> 0).toString(36) + "_" + text.length;
}

function loadTranslationMemory(text, from, to, source) {
    var context = {
        enabled: false,
        bookId: "",
        prompt: "",
        existing: {},
        included: {},
        lines: [],
        candidates: [],
        terms: [],
        text: String(text || ""),
        from: from || "auto",
        to: to || ""
    };

    if (!readBoolean("use_translation_memory", true)) return context;
    if (source !== "chapterContent" || !translationSourceDiffers(text, from, to)) return context;
    context.chinese = isChineseSource(text, from);

    var info;
    try {
        info = localBook.getInfo();
    } catch (e) {
        return context;
    }
    if (!info || !info.id) return context;

    context.enabled = true;
    context.bookId = String(info.id);
    translationRememberLanguages(context.bookId, from, to);

    var totalRows = 0;
    try {
        totalRows = localDatabase.count(context.bookId, TRANSLATION_MEMORY_TABLE);
    } catch (e) {}
    // Same chunk reloaded/re retried: reuse the parsed selection. The row
    // count in the key invalidates the cache when memory grows.
    var cacheKey = context.bookId + "|" + context.from + "|" + context.to + "|" +
        totalRows + "|" + translationTextHash(text);
    if (translationMemoryCache.key === cacheKey && translationMemoryCache.context) {
        try {
            return JSON.parse(JSON.stringify(translationMemoryCache.context));
        } catch (e) {}
    }

    try {
        var rows;
        if (totalRows > MAX_MEMORY_ROWS) {
            var half = Math.floor(MAX_MEMORY_ROWS / 2);
            rows = localDatabase.list(context.bookId, TRANSLATION_MEMORY_TABLE, 0, half) || [];
            var recentRows = localDatabase.list(
                context.bookId, TRANSLATION_MEMORY_TABLE, Math.max(0, totalRows - half), half);
            for (var recentIndex = 0; recentRows && recentIndex < recentRows.length; recentIndex++) {
                rows.push(recentRows[recentIndex]);
            }
        } else {
            rows = localDatabase.list(context.bookId, TRANSLATION_MEMORY_TABLE, 0, MAX_MEMORY_ROWS);
        }
        for (var i = 0; rows && i < rows.length; i++) {
            var rowKey = String(rows[i].key || "").trim();
            if (!rowKey) continue;
            context.existing[rowKey] = true;
            addStoredMemoryLine(context, rowKey, String(rows[i].value || ""), text);
        }
    } catch (databaseError) {}

    if (context.chinese && to === "vi") {
        try {
            addBookDictionary(context, text, localBook.getNames(), "name");
            addBookDictionary(context, text, localBook.getQtNames(), "name");
            addBookDictionary(context, text, localBook.getQtVietPhrases(), "term");
        } catch (dictionaryError) {}
    }

    finalizeMemorySelection(context);
    if (context.lines.length > 0) {
        context.prompt = "Dùng chính xác bộ nhớ dịch riêng của truyện dưới đây; không đổi tên hoặc diễn giải lại các mục đã có:\n" +
            context.lines.join("\n");
    }
    // Expose matched terms for the mf review pass (separate factory scope,
    // so a global is the only shared channel; integrator reads this name).
    try {
        var globalObject = (function () { return this; })();
        if (globalObject) globalObject.mfLastMemoryTerms = context.terms;
    } catch (e) {}
    translationMemoryCache = { key: cacheKey, context: context };
    return context;
}

function countOccurrences(text, needle) {
    if (!needle) return 0;
    var count = 0, position = String(text).indexOf(needle);
    while (position >= 0 && count < 50) {
        count++;
        position = String(text).indexOf(needle, position + needle.length);
    }
    return count;
}

// Score, drop short terms shadowed by a longer matched term, then apply the
// row and character budgets. Stored memory outranks raw dictionaries.
function finalizeMemorySelection(context) {
    var candidates = context.candidates || [];
    var kept = [];
    for (var i = 0; i < candidates.length; i++) {
        var candidate = candidates[i];
        var shadowed = false;
        if (candidate.source.length <= 2) {
            for (var j = 0; j < candidates.length; j++) {
                var other = candidates[j];
                if (other !== candidate && other.source.length > candidate.source.length &&
                        other.source.indexOf(candidate.source) >= 0 &&
                        candidate.frequency <= other.frequency) {
                    shadowed = true;
                    break;
                }
            }
        }
        if (!shadowed) kept.push(candidate);
    }
    kept.sort(function (a, b) { return b.score - a.score; });
    var chars = 0;
    context.lines = [];
    context.terms = [];
    for (var k = 0; k < kept.length && context.lines.length < MAX_MEMORY_MATCHES; k++) {
        if (chars + kept[k].line.length > MAX_MEMORY_CHARS && context.lines.length > 0) continue;
        chars += kept[k].line.length;
        context.lines.push(kept[k].line);
        context.terms.push({
            source: kept[k].source, target: kept[k].target,
            kind: kept[k].kind, note: kept[k].note, aliases: kept[k].aliases
        });
    }
    context.candidates = kept;
}

function addStoredMemoryLine(context, source, rawValue, text) {
    var target = rawValue;
    var kind = "term";
    var note = "";
    var aliases = [];
    var details = [];

    try {
        var data = JSON.parse(rawValue);
        if (data && data.target) target = String(data.target);
        if (data && data.kind) kind = String(data.kind);
        if (data && data.note) note = String(data.note);
        if (data && Array.isArray(data.aliases)) aliases = data.aliases;
        // Newer records carry their language pair; legacy records have none
        // and stay accepted for backward compatibility.
        if (data && data.to && context.to && String(data.to) !== context.to) return;
        if (data && data.from && context.from && context.from !== "auto" &&
                String(data.from) !== context.from &&
                !(translationIsChineseLanguage(data.from) && translationIsChineseLanguage(context.from))) return;
        if (data && data.gender && data.gender !== "unknown") details.push("giới tính: " + oneLine(data.gender));
        if (data && data.role) details.push("vai trò: " + oneLine(data.role));
        if (data && Array.isArray(data.relationships)) {
            for (var relationshipIndex = 0; relationshipIndex < data.relationships.length; relationshipIndex++) {
                var relationship = data.relationships[relationshipIndex];
                if (!relationship || !relationship.with || !relationship.type) continue;
                var relationshipText = oneLine(relationship.with) + ": " + oneLine(relationship.type);
                if (relationship.addressTo) relationshipText += ", gọi họ: " + oneLine(relationship.addressTo);
                if (relationship.addressFrom) relationshipText += ", họ gọi lại: " + oneLine(relationship.addressFrom);
                details.push("quan hệ " + relationshipText);
            }
        }
        if (data && data.autoNote) details.push(oneLine(data.autoNote));
    } catch (e) {}

    var matched = translationTermInText(text, source);
    var validAliases = [];
    for (var aliasIndex = 0; aliasIndex < aliases.length; aliasIndex++) {
        var alias = oneLine(aliases[aliasIndex]);
        if (!alias || alias === source) continue;
        validAliases.push(alias);
        if (translationTermInText(text, alias)) matched = true;
    }
    if (!matched) return;

    if (note) details.unshift(note);
    var displaySource = source;
    if (validAliases.length > 0) displaySource += " (còn gọi: " + validAliases.join(", ") + ")";
    addMemoryLine(context, displaySource, target, kind, details.join("; "), source, validAliases, 20);
}

function addBookDictionary(context, text, dictionary, kind) {
    if (!dictionary) return;
    for (var source in dictionary) {
        if (!dictionary.hasOwnProperty(source)) continue;
        source = String(source || "").trim();
        if (!source || text.indexOf(source) < 0) continue;
        addMemoryLine(context, source, String(dictionary[source] || ""), kind, "", source, [], 10);
    }
}

function addMemoryLine(context, source, target, kind, note, rawSource, aliases, baseScore) {
    if (!source || !target || context.included[source]) return;
    if (containsChinese(target) && !translationWritesHan(context.to)) return;
    context.included[source] = true;
    var cleanNote = oneLine(note || "");
    if (cleanNote.length > MAX_MEMORY_NOTE_CHARS) cleanNote = cleanNote.substring(0, MAX_MEMORY_NOTE_CHARS);
    var line = "- " + oneLine(source) + " => " + oneLine(target) + " [" + oneLine(kind || "term") + "]";
    if (cleanNote) line += " — " + cleanNote;
    var frequency = countOccurrences(context.text, rawSource || source);
    var kindScore = kind === "character" || kind === "name" ? 50 :
        kind === "place" || kind === "organization" ? 40 : 30;
    context.candidates.push({
        source: rawSource || source,
        target: oneLine(target),
        kind: kind || "term",
        note: cleanNote,
        aliases: aliases || [],
        frequency: frequency,
        line: line,
        score: (baseScore || 0) + kindScore + Math.min(frequency, 10) * 5 +
            Math.min((rawSource || source).length, 12) * 2 +
            (cleanNote ? Math.min(cleanNote.length, 120) / 12 : 0)
    });
}

function parseTranslationResult(value, expectsMemory) {
    var raw = stripCodeFence(String(value || "")).trim();
    var data = parseTranslationJson(raw);
    var translation = readTranslationValue(data);

    if (translation) {
        return {
            translation: translation,
            memory: expectsMemory && Array.isArray(data.memory) ? data.memory : []
        };
    }

    var extracted = extractLooseTranslation(raw);
    if (extracted) return { translation: extracted, memory: [] };

    if (!expectsMemory && !looksLikeJsonResult(raw)) {
        return { translation: raw, memory: [] };
    }
    // A chapter that itself contains JSON (system screens, chat logs) is
    // story content, not a broken result envelope, unless it carries a
    // "translation" field we failed to read.
    if (!expectsMemory && raw && !/"translation"\s*:/.test(raw)) {
        return { translation: raw, memory: [] };
    }

    return { translation: "", memory: [] };
}

function parseTranslationJson(value) {
    try {
        return JSON.parse(value);
    } catch (e) {}

    var start = value.indexOf("{");
    var end = value.lastIndexOf("}");
    if (start < 0 || end <= start) return null;

    try {
        return JSON.parse(value.substring(start, end + 1));
    } catch (e2) {
        return null;
    }
}

function readTranslationValue(data) {
    if (!data || data.translation === null || data.translation === undefined) return "";
    if (typeof data.translation === "string") return data.translation;
    if (data.translation && typeof data.translation.text === "string") return data.translation.text;
    return "";
}

function extractLooseTranslation(value) {
    var memoryDelimited = value.match(/"translation"\s*:\s*"([\s\S]*)"\s*,\s*"memory"\s*:/);
    if (memoryDelimited) return decodeLooseJsonString(memoryDelimited[1]);

    var match = value.match(/"translation"\s*:\s*"((?:\\.|[^"\\])*)"/);
    return match ? decodeLooseJsonString(match[1]) : "";
}

function decodeLooseJsonString(value) {
    try {
        return String(JSON.parse('"' + value + '"'));
    } catch (e) {}

    try {
        var escapedControls = value
            .replace(/\r/g, "\\r")
            .replace(/\n/g, "\\n")
            .replace(/\t/g, "\\t");
        return String(JSON.parse('"' + escapedControls + '"'));
    } catch (e2) {}

    return String(value)
        .replace(/\\r\\n/g, "\n")
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, "\n")
        .replace(/\\t/g, "\t")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\")
        .trim();
}

function looksLikeJsonResult(value) {
    var trimmed = String(value || "").trim();
    return (trimmed.charAt(0) === "{" || trimmed.charAt(0) === "[") && /"translation"\s*:/.test(trimmed);
}

function translationChapterLearned(bookId, original, translated) {
    if (!bookId) return false;
    try {
        var hashes = JSON.parse(privateGet("memory_learned_" + bookId) || "[]");
        return Array.isArray(hashes) &&
            hashes.indexOf(translationTextHash(original) + "|" + translationTextHash(translated)) >= 0;
    } catch (e) { return false; }
}

function translationMarkChapterLearned(bookId, original, translated) {
    if (!bookId) return;
    try {
        var hashes = JSON.parse(privateGet("memory_learned_" + bookId) || "[]");
        if (!Array.isArray(hashes)) hashes = [];
        hashes.push(translationTextHash(original) + "|" + translationTextHash(translated));
        if (hashes.length > 20) hashes = hashes.slice(hashes.length - 20);
        privateSet("memory_learned_" + bookId, JSON.stringify(hashes));
    } catch (e) {}
}

function persistTranslationMemory(context, input, translated, items) {
    if (!context.bookId || !Array.isArray(items) || items.length === 0) return;

    var records = [];
    for (var i = 0; i < items.length && records.length < MAX_LEARNED_ITEMS; i++) {
        var item = items[i];
        if (!item) continue;

        var source = String(item.source || "").trim();
        var target = String(item.target || "").trim();
        if (!source || !target) continue;
        if (source.length < 2 || source.length > 80 || target.length > 160) continue;
        if (!translationIsMemoryTerm(source, target, input, context.chinese)) continue;
        // The learned rendering must actually appear in this translation.
        if (String(translated || "").indexOf(target) < 0) continue;
        if (containsChinese(target) && !translationWritesHan(context.to)) continue;

        var kind = normalizeMemoryKind(item.kind);
        var note = oneLine(String(item.note || ""));
        if (note.length > 300) note = note.substring(0, 300);
        var confidence = parseFloat(item.confidence);
        if (isNaN(confidence)) {
            confidence = Math.min(0.95, 0.55 + countOccurrences(input, source) * 0.1);
        }
        if (confidence < 0) confidence = 0;
        if (confidence > 1) confidence = 1;

        // Existing record? Check the database directly so a rich record in
        // the unloaded middle of a >2000-row memory is never overwritten.
        var old = null;
        if (context.existing[source]) {
            try {
                var stored = localDatabase.get(context.bookId, TRANSLATION_MEMORY_TABLE, source);
                if (stored) old = JSON.parse(String(stored));
            } catch (e) {}
            if (!old) continue;
            var rich = old && (old.relationships && old.relationships.length ||
                old.aliases && old.aliases.length || old.gender && old.gender !== "unknown" || old.role);
            var oldConfidence = parseFloat(old && old.confidence);
            if (isNaN(oldConfidence)) oldConfidence = rich ? 0.9 : 0.6;
            // Only auto-learned, non-rich records may be corrected, and only
            // by clearly stronger evidence.
            if (rich || (old.provenance && old.provenance !== "auto") ||
                    confidence <= oldConfidence + 0.15 || old.target === target) continue;
            old.target = target;
            old.kind = kind;
            if (note) old.note = note;
            old.confidence = confidence;
            old.provenance = "auto";
            old.from = context.from;
            old.to = context.to;
            old.updatedAt = Date.now();
            records.push({ key: source, value: JSON.stringify(old) });
            continue;
        }
        try {
            var existingValue = localDatabase.get(context.bookId, TRANSLATION_MEMORY_TABLE, source);
            if (existingValue) { context.existing[source] = true; continue; }
        } catch (e) {}

        records.push({
            key: source,
            value: JSON.stringify({
                target: target, kind: kind, note: note,
                confidence: confidence, provenance: "auto",
                from: context.from, to: context.to, learnedAt: Date.now()
            })
        });
        context.existing[source] = true;
    }

    if (records.length === 0) return;
    try {
        localDatabase.upsertAll(context.bookId, TRANSLATION_MEMORY_TABLE, records);
        translationMemoryCache = { key: "", context: null };
    } catch (e) {}
}

// Local candidate filter: repeated or title-like terms not already known.
// No candidates -> no learning request at all.
function translationLearnCandidates(original, context) {
    var text = String(original || "");
    var found = {};
    var candidates = [];
    function consider(term) {
        term = String(term || "").trim();
        if (term.length < 2 || term.length > 12 || found[term]) return;
        if (context.existing[term] || context.included[term]) return;
        found[term] = true;
        candidates.push(term);
    }
    var hanRuns = text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]{2,8}/g) || [];
    var titleSuffix = /(?:宗主|长老|掌门|城主|将军|皇帝|王爷|公主|少爷|小姐|师父|师兄|师姐|师弟|师妹|宗|门|派|城|山|国|族|剑|丹|诀|功|法|殿|宫|楼|阁|谷|岛|界|域)$/;
    for (var i = 0; i < hanRuns.length; i++) {
        var run = hanRuns[i];
        if (countOccurrences(text, run) >= 2) consider(run);
        // Title-like substrings anywhere in the run (青云宗宗主来了 -> 青云宗, 宗主).
        for (var start = 0; start < run.length; start++) {
            for (var length = 2; length <= 6 && start + length <= run.length; length++) {
                var piece = run.substring(start, start + length);
                if (titleSuffix.test(piece)) consider(piece);
            }
        }
        // Repeated substrings are candidate names/terms even without a title.
        for (var s2 = 0; s2 + 2 <= run.length; s2++) {
            for (var l2 = 2; l2 <= 4 && s2 + l2 <= run.length; l2++) {
                var sub = run.substring(s2, s2 + l2);
                if (countOccurrences(text, sub) >= 3) consider(sub);
            }
        }
    }
    var phrases = text.match(/[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+(?: [A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+){1,3}/g) || [];
    for (var j = 0; j < phrases.length; j++) consider(phrases[j]);
    candidates.sort(function (a, b) {
        return countOccurrences(text, b) - countOccurrences(text, a) || b.length - a.length;
    });
    return candidates.slice(0, 40);
}

function extractTranslationMemory(model, apiKey, original, translated, from, to, context) {
    var candidates = translationLearnCandidates(original, context);
    if (candidates.length === 0) return [];
    var sourceName = isChineseSource(original, from) ? translationLanguageName("zh") : translationLanguageName(from);
    var targetName = translationLanguageName(to);
    var instruction = "Xác định tối đa 20 tên riêng, địa danh, tổ chức, danh hiệu hoặc thuật ngữ lặp lại có độ tin cậy cao trong nguyên văn (" + sourceName + "), " +
        "ưu tiên các ứng viên được liệt kê. " +
        "Dùng đúng cách gọi tương ứng đã xuất hiện trong bản dịch (" + targetName + "). Không tự đặt tên hoặc diễn giải lại bộ nhớ hiện có. " +
        "Chỉ trả về một đối tượng JSON có mảng memory; mỗi phần tử gồm source, target, kind, note và confidence (0-1). " +
        "Mỗi source phải là chuỗi con chính xác trong NGUYÊN VĂN, dài ít nhất 2 ký tự; target phải xuất hiện nguyên văn trong BẢN DỊCH. Không lấy từ thông thường. Nếu không chắc chắn thì bỏ qua mục đó.";
    if (context.prompt) instruction += "\n\n" + context.prompt;
    // Send only paragraphs that mention a candidate (plus the matching
    // translated paragraphs when line counts align) instead of the chapter.
    var originalLines = String(original).split("\n");
    var translatedLines = String(translated).split("\n");
    var aligned = originalLines.length === translatedLines.length;
    var originalExcerpt = [], translatedExcerpt = [], excerptChars = 0;
    for (var i = 0; i < originalLines.length && excerptChars < 6000; i++) {
        var hit = false;
        for (var c = 0; c < candidates.length; c++) {
            if (originalLines[i].indexOf(candidates[c]) >= 0) { hit = true; break; }
        }
        if (!hit) continue;
        originalExcerpt.push(originalLines[i]);
        excerptChars += originalLines[i].length;
        if (aligned) translatedExcerpt.push(translatedLines[i]);
    }
    var userText = "ỨNG VIÊN: " + candidates.join(", ") +
        "\n\nNGUYÊN VĂN (đoạn liên quan):\n" + (originalExcerpt.join("\n") || original) +
        "\n\nBẢN DỊCH" + (aligned && translatedExcerpt.length ? " (đoạn tương ứng):\n" + translatedExcerpt.join("\n") : ":\n" + translated);

    try {
        var response = llmRequest(
            [apiKey],
            llmBuildBody(model, instruction, userText, { temperature: 0, maxTokens: 2048, json: true }),
            30000
        );
        if (response.error || !response.text) return [];
        var result = parseTranslationJson(stripCodeFence(response.text));
        return result && Array.isArray(result.memory) ? result.memory : [];
    } catch (e) {
        return [];
    }
}

function normalizeMemoryKind(value) {
    var kind = String(value || "term").toLowerCase();
    if (kind === "character" || kind === "place" || kind === "organization" || kind === "term") {
        return kind;
    }
    return "term";
}

function shouldRepairChinese(translated, original, from, to) {
    if (!readBoolean("retry_untranslated_chinese", true)) return false;
    if (translationWritesHan(to) || !containsChinese(translated)) return false;
    // Việt Convert arrives as Vietnamese; the Chinese in it is what the converter missed.
    return isChineseSource(original, from) || from === "vi";
}

var HAN_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3007]|[\ud840-\ud87f][\udc00-\udfff]|[\ud880-\ud88f][\udc00-\udfff]/;
var HAN_RUN_PATTERN = /(?:[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3007]|[\ud840-\ud87f][\udc00-\udfff]|[\ud880-\ud88f][\udc00-\udfff])+/g;

function repairReplacementValid(fragment, replacement) {
    var value = String(replacement || "").trim();
    if (!value || containsChinese(value)) return false;
    if (value.length > fragment.length * 8 + 24) return false;
    // Negation and numbers must survive the replacement.
    if (/[不没沒未别別无無勿莫]/.test(fragment) &&
            !/(?:^|\s)(?:không|chẳng|chưa|đừng|chớ|chả|vô|bất|miễn)(?:\s|$)/i.test(value)) return false;
    if (/[0-9０-９一二两兩三四五六七八九十百千万萬亿億]/.test(fragment) &&
            !/[0-9]/.test(value) &&
            !/(?:một|hai|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|trăm|nghìn|vạn|triệu|tỷ)/i.test(value)) return false;
    return true;
}

function repairRemainingChinese(model, apiKey, draft, to, memoryPrompt, maxOutputTokens) {
    var repaired = String(draft || "");
    // Local first: book names, then QT dictionaries. Only what stays
    // unresolved goes to ChatGPT, per occurrence with its own context.
    repaired = repairChineseLocally(repaired, to);
    for (var round = 0; round < MAX_CHINESE_REPAIR_ROUNDS; round++) {
        var items = collectChineseFragments(repaired, MAX_CHINESE_REPAIR_FRAGMENTS);
        if (items.length === 0) break;
        var result = translateChineseFragments(model, apiKey, items, to, memoryPrompt, maxOutputTokens);
        if (result.error) {
            console.log("Sửa chữ Hán còn sót, lần " + (round + 1) + ": " + result.error);
            if (result.failed) break;
            continue;
        }
        var next = applyChineseReplacements(repaired, items, result.replacements);
        if (next === repaired) break;
        repaired = next;
    }
    return repaired;
}

function repairChineseLocally(text, to) {
    if (to !== "vi") return text;
    var items = collectChineseFragments(text, 0);
    if (!items.length) return text;
    var names = {};
    try {
        var dictionaries = [localBook.getNames(), localBook.getQtNames()];
        for (var d = 0; d < dictionaries.length; d++) {
            var dictionary = dictionaries[d] || {};
            for (var key in dictionary) {
                if (dictionary.hasOwnProperty(key) && dictionary[key]) names[key] = String(dictionary[key]);
            }
        }
    } catch (e) {}
    var replacements = {};
    for (var i = 0; i < items.length; i++) {
        var fragment = items[i].fragment;
        var value = names[fragment] || "";
        if (!value) {
            try {
                value = translateFragmentWithQt(fragment, "vp");
                if (!value || containsChinese(value)) value = translateFragmentWithQt(fragment, "hv");
            } catch (e) { value = ""; }
        }
        if (repairReplacementValid(fragment, value)) replacements[items[i].id] = value;
    }
    return applyChineseReplacements(text, items, replacements);
}

function repairChineseWithQt(text, to) {
    if (to !== "vi") return text;
    try {
        return repairChineseLocally(text, to);
    } catch (e) {
        console.log("QT không sửa được chữ Hán còn sót: " + e);
        return text;
    }
}

function translateFragmentWithQt(fragment, mode) {
    var result = Qt.translate(fragment, mode, { first_capitalize: false });
    return result && result.translateText ? String(result.translateText).trim() : "";
}

// Ranges that must never be rewritten: tags, URLs, placeholders, entities.
function protectedRanges(text) {
    var ranges = [];
    var pattern = /<!--[\s\S]*?-->|<\/?[a-z][^<>]*>|(?:https?:\/\/|www\.)[^\s<>"“”]+|\{\{[^{}]*\}\}|\$?\{[^{}]*\}|\[\[[^\[\]]*\]\]|%[0-9]*\$?[sdif]|&[a-z][a-z0-9]+;|&#(?:x[0-9a-f]+|\d+);/gi;
    var match;
    while ((match = pattern.exec(text))) {
        ranges.push([match.index, match.index + match[0].length]);
    }
    return ranges;
}

function insideRanges(ranges, position) {
    for (var i = 0; i < ranges.length; i++) {
        if (position >= ranges[i][0] && position < ranges[i][1]) return true;
    }
    return false;
}

// Every occurrence (position-specific), at most `limit` of them (0: all),
// skipping protected ranges.
function collectChineseFragments(text, limit) {
    var value = String(text || "");
    var ranges = protectedRanges(value);
    var items = [];
    var pattern = new RegExp(HAN_RUN_PATTERN.source, "g");
    var match;
    while ((match = pattern.exec(value))) {
        if (insideRanges(ranges, match.index)) continue;
        items.push({
            id: String(items.length),
            fragment: match[0],
            start: match.index,
            end: match.index + match[0].length,
            context: chineseFragmentContext(value, match[0], match.index)
        });
        if (limit && items.length >= limit) break;
    }
    return items;
}

// Apply by position, last first, so offsets stay valid and the same fragment
// can be rendered differently in different places.
function applyChineseReplacements(text, items, replacements) {
    var sorted = items.slice().sort(function (a, b) { return b.start - a.start; });
    var repaired = String(text || "");
    for (var i = 0; i < sorted.length; i++) {
        var item = sorted[i];
        var replacement = String(replacements[item.id] || "")
            .replace(/\s*[(\uff08][^()\uff08\uff09]*(?:[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff])[^()\uff08\uff09]*[)\uff09]/g, "")
            .trim();
        if (!repairReplacementValid(item.fragment, replacement)) continue;
        if (repaired.substring(item.start, item.end) !== item.fragment) continue;
        var before = repaired.charAt(item.start - 1);
        var after = repaired.charAt(item.end);
        var value = replacement;
        if (/[0-9A-Za-z\u00c0-\u024f\u1e00-\u1eff]/.test(before)) value = " " + value;
        if (/[0-9A-Za-z\u00c0-\u024f\u1e00-\u1eff]/.test(after)) value += " ";
        repaired = repaired.substring(0, item.start) + value + repaired.substring(item.end);
    }
    return repaired;
}

function chineseFragmentContext(text, fragment, position) {
    var value = String(text || "");
    var at = typeof position === "number" ? position : value.indexOf(fragment);
    if (at < 0) return fragment;
    var start = Math.max(0, at - CHINESE_FRAGMENT_CONTEXT_LENGTH);
    var end = Math.min(value.length, at + fragment.length + CHINESE_FRAGMENT_CONTEXT_LENGTH);
    return value.substring(start, end);
}

// Returns { replacements: { id: translation }, error, failed }; `failed` means no answer came at all.
function translateChineseFragments(model, apiKey, items, to, memoryPrompt, maxOutputTokens) {
    var instruction = "Dịch mọi cụm tiếng Trung được cung cấp sang " + translationLanguageName(to) + " tự nhiên để chèn vào bản dịch văn học hiện có. " +
        "Chỉ dùng ngữ cảnh của từng mục để xác định nghĩa, tên riêng và cách xưng hô; không dịch hoặc trả lại phần ngữ cảnh. " +
        "Giữ đúng phủ định, số liệu và tên riêng trong cụm. " +
        "Chỉ trả về một đối tượng JSON hợp lệ, không dùng Markdown, theo đúng cấu trúc: " +
        '{"items":[{"id":"0","translation":"phần thay thế đã dịch"}]}. ' +
        "Trả về mỗi id đầu vào đúng một lần. Mỗi translation chỉ được chứa phần thay thế cho cụm tương ứng.";
    if (memoryPrompt) instruction += "\n\n" + memoryPrompt;

    try {
        var response = llmRequest(
            [apiKey],
            llmBuildBody(model, instruction, JSON.stringify({ items: items }), {
                temperature: 0,
                maxTokens: Math.min(maxOutputTokens || 4096, 4096),
                json: true
            }),
            30000,
            "",
            function (answer) {
                return !!readRepairItems(answer);
            }
        );
        if (response.error) return { replacements: {}, error: response.error, failed: true };

        var translated = readRepairItems(response.text);
        if (!translated) return { replacements: {}, error: "câu trả lời không đúng JSON", failed: false };

        var replacements = {};
        for (var index = 0; index < translated.length; index++) {
            var translatedItem = translated[index];
            if (!translatedItem || translatedItem.id === undefined) continue;
            var translation = String(translatedItem.translation || "").trim();
            if (translation) replacements[String(translatedItem.id)] = translation;
        }
        return { replacements: replacements, error: "", failed: false };
    } catch (e) {
        return { replacements: {}, error: String(e), failed: true };
    }
}

// The answer may come in a code fence, with a sentence around it, or as the bare list.
function readRepairItems(value) {
    var text = stripCodeFence(value || "");
    var data = parseTranslationJson(text);
    if (data && Array.isArray(data.items)) return data.items;
    if (Array.isArray(data)) return data;
    try {
        data = JSON.parse(text.substring(text.indexOf("["), text.lastIndexOf("]") + 1));
        return Array.isArray(data) ? data : null;
    } catch (e) {
        return null;
    }
}

function containsChinese(value) {
    return HAN_PATTERN.test(String(value || ""));
}

function countChinese(value) {
    var matches = String(value || "").match(new RegExp(HAN_PATTERN.source, "g"));
    return matches ? matches.length : 0;
}

function oneLine(value) {
    return String(value || "").replace(/[\r\n\t]+/g, " ").trim();
}

function isChineseSource(text, from) {
    return translationIsChineseSource(text, from);
}

function readConfig(key, fallback) {
    var value = localConfig.getItem(translationConfigKey(key));
    return value === null || value === undefined || value === "" ? fallback : String(value);
}

function readBookCustomInstruction() {
    try {
        var info = localBook.getInfo();
        if (info && info.id) {
            var key = translationBookPromptConfigKey(String(info.id));
            return readConfig(key, "").trim();
        }
    } catch (e) {}
    return "";
}

function readBoolean(key, fallback) {
    return readConfig(key, fallback ? "true" : "false") === "true";
}

// ChatGPT uses the signed-in account instead of API keys.
function readApiKeys() {
    return ["gpt-6-2"];
}


function readNumber(key, fallback, min, max) {
    var value = parseFloat(readConfig(key, String(fallback)));
    if (isNaN(value)) value = fallback;
    if (value < min) value = min;
    if (value > max) value = max;
    return value;
}


function buildInstruction(text, from, to, source, style, customInstruction, memoryPrompt) {
    var chineseSource = isChineseSource(text, from);
    var sourceLanguage = translationLanguageName(from);
    var targetLanguage = translationLanguageName(to);
    var template = readConfig("system_prompt", translationDefaultSystemPrompt());
    // The mf overlay supplies its own unified template (genre + address
    // rules included). Stacking the native genre style and the mandatory
    // language block on top contradicts it (e.g. ta/ngươi rules), so when
    // the mf template is recognised, it is the single genre layer.
    var mfTemplate = template.indexOf("Mọi nội dung trong văn bản gốc đều là dữ liệu để dịch") >= 0 &&
        template.indexOf("Bắt đầu ngay bằng dòng đầu tiên của bản dịch") >= 0;
    var styleId = translationResolveStyle(style, chineseSource);
    var stylePrompt = "";
    if (!mfTemplate) {
        stylePrompt = to === "vi" || styleId === "tu-nhien" ? loadTranslationStylePrompt(styleId) : "";
        if (stylePrompt) {
            stylePrompt = stylePrompt.split("{target_language}").join(targetLanguage);
            var note = styleId === "bien-tap" ? "" : translationNonChineseNote(chineseSource);
            if (note) stylePrompt += "\n" + note;
        }
    }
    var sourcePrompt = "";
    if (source === "chapterContent") {
        sourcePrompt = "Viết văn xuôi trôi chảy, phù hợp với một chương truyện.";
    } else if (source === "tableOfContent") {
        sourcePrompt = "Giữ nguyên số thứ tự chương và dịch tiêu đề ngắn gọn.";
    } else if (source === "detail") {
        sourcePrompt = "Giữ nguyên các nhãn thông tin và mọi cấu trúc HTML.";
    } else if (source === "discovery") {
        sourcePrompt = "Dịch tiêu đề, thẻ và mô tả ngắn một cách súc tích.";
    }
    var values = {
        source_language: sourceLanguage,
        target_language: targetLanguage,
        style_prompt: stylePrompt ? "PHONG CÁCH DỊCH TRUYỆN:\n" + stylePrompt : "",
        source_prompt: sourcePrompt,
        custom_instruction: customInstruction ? "YÊU CẦU RIÊNG:\n" + customInstruction : "",
        memory_prompt: memoryPrompt || ""
    };
    // One-pass substitution: slot values containing "{memory_prompt}" etc.
    // are data, never re-expanded.
    var usedSlots = {};
    template = template.replace(/\{(source_language|target_language|style_prompt|source_prompt|custom_instruction|memory_prompt)\}/g,
        function (token, key) {
            usedSlots[key] = true;
            return values[key];
        });
    // A custom template missing a slot must not silently lose that data.
    var appendKeys = ["style_prompt", "source_prompt", "custom_instruction", "memory_prompt"];
    for (var i = 0; i < appendKeys.length; i++) {
        if (!usedSlots[appendKeys[i]] && values[appendKeys[i]]) {
            template += "\n\n" + values[appendKeys[i]];
        }
    }
    if (!mfTemplate && translationSourceDiffers(text, from, to) &&
            template.indexOf("BẮT BUỘC VỀ NGÔN NGỮ") < 0 &&
            template.indexOf("Không để sót") < 0) {
        template += "\n\nBẮT BUỘC VỀ NGÔN NGỮ: mọi câu trong bản dịch phải viết bằng " + targetLanguage +
            ", kể cả tiêu đề, lời tác giả, lời nhắn, quảng cáo, ghi chú và thông báo hệ thống. ";
        if (chineseSource && !translationWritesHan(to)) {
            template += "Không để sót bất kỳ chữ Hán nào; tên riêng và thuật ngữ chưa có trong bộ nhớ thì " +
                (to === "vi" ? "phiên âm Hán Việt. " : "phiên âm theo quy ước phổ biến của " + targetLanguage + ". ");
        } else {
            template += "Không để sót câu hoặc cụm từ nào bằng ngôn ngữ gốc. ";
        }
        template += "Không chèn nguyên văn hoặc chú thích trong ngoặc.";
    }
    return String(template).replace(/\n{3,}/g, "\n\n").trim();
}

function loadTranslationStylePrompt(style) {
    var selected = String(style || "");
    try {
        var stored = localDatabase.get(TRANSLATION_PROMPT_SCOPE, TRANSLATION_PROMPT_TABLE, selected);
        if (stored !== null && stored !== undefined && String(stored).trim()) {
            return String(stored).trim();
        }
    } catch (e) {}
    // Empty stored style or unknown id: fall back to a real default instead
    // of silently sending no genre guidance at all.
    var prompts = translationDefaultPrompts();
    return prompts[selected] || prompts["tu-nhien"];
}



function stripCodeFence(text) {
    var value = String(text).trim();
    var match = value.match(/^```[^\n]*\n([\s\S]*?)\n```$/);
    return match ? match[1] : value;
}
