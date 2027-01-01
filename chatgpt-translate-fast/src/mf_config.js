load("mf_prose.js");
load("mf_catalog.js");

// Let vBook's bundled settings provider build the full schema for the
// current book, including style databases, switches and memory options.
function mfNativeSettings(){
    function load(name){}
    load("prompts.js");
    load("client.js");
    load("llm.js");
    load("config.js");
    return execute;
}
function execute(){
    var raw=mfNativeSettings().apply(null,arguments),result=mfResponse(raw);
    if(!result || result.code!==0 || !result.data || typeof result.data!=="object")return raw;
    var original=result.data,items={};
    var cfg=typeof localConfig==="undefined"?null:localConfig;
    mf22Settings(items,cfg);
    Object.keys(original).forEach(function(key){
        var plain=key.replace(/^g[0-9]+_/,"");
        if(plain==="system_prompt" || plain==="mf_translation_prompt" || plain==="mf_prose_prompt")return;
        items[key]=original[key];
        mfShortLabel(key,items[key]);
    });
    result.data=items;
    return typeof raw==="string"?JSON.stringify(result):result;
}

// Only settings need to list the library. Shared choices remain available
// when the detail screen is opened from a book.
function mf22Library(id,prefix){
    var labels=[];
    try{
        var rows=localDatabase.list(id,MF22_TABLE)||[];
        for(var j=0;j<rows.length;j++){
            var r=rows[j];
            if(!r || typeof r.key!=="string" || !r.key.trim() ||
               typeof r.value!=="string" || !r.value.trim())continue;
            labels.push(prefix+r.key);
        }
    }catch(ignored){}
    return labels.sort();
}
function mf22Settings(items,cfg){
    var id=mf22Book(),old=mfProse(cfg),isCustom=old!==mfDefaultPrompt();
    var common=mf22Selector(""), names=[MF22_DEFAULT],p;
    if(isCustom)names.push(MF22_OLD);
    for(var i=0;i<MF22_PRESETS.length;i++)names.push(MF22_PRESETS[i][0]);
    names=names.concat(mf22Library("",MF22_SHARED));
    if(id){
        p=mf22Selector(id);
        items[p.key]={
            title:"Prompt cho truyện này",mode:"select",
            default:p.reset?MF22_DEFAULT:MF22_INHERIT,
            values:[MF22_INHERIT].concat(names,mf22Library(id,MF22_BOOK))
        };
    }
    items[common.key]={
        title:id?"Prompt chung cho các truyện":"Chọn prompt chung",
        mode:"select",values:names,default:!common.reset && isCustom?MF22_OLD:MF22_DEFAULT
    };
    items[MF22_TABLE]={title:"Kho prompt cá nhân",mode:"database"};
    // Always offer the editor. Editing it creates/updates the saved custom
    // prompt, used when "Prompt riêng đã lưu" is the selected label.
    items.mf_translation_prompt={
        title:"Sửa prompt riêng đã lưu",
        subtitle:isCustom?"Đang có prompt riêng. Chọn nhãn này trong danh sách để dùng bản sửa.":
            "Chưa có prompt riêng. Viết tại đây rồi chọn nhãn Prompt riêng đã lưu, hoặc nhân bản mẫu đang dùng để sửa trong kho cá nhân.",
        mode:"input",default:isCustom?old:""
    };
    items.mf22_copy_name={mode:"input",title:"Tên bản sao (tùy chọn)",default:""};
}


// Keep the setting keys and saved values supplied by vBook.
function mfShortLabel(key,field){
    if(!field || typeof field!=="object")return;
    key=key.replace(/^g[0-9]+_/,"");
    if(key.indexOf("custom_instruction_book_")===0)key="custom_instruction";
    switch(key){
    case "gpt_model":
        field.title="Model ChatGPT";
        break;
    case "gpt_custom_slug":
        field.title="Slug model tuỳ chỉnh";
        break;
    case "gpt_level":
        field.title="Mức suy nghĩ";
        break;
    case "gpt_effort":
        field.title="thinking_effort tuỳ chỉnh";
        break;
    case "keep_side_chat":
        field.subtitle="Mỗi truyện dùng lại một cuộc trò chuyện ChatGPT.";
        break;
    case "retry_untranslated_chinese":
        field.title="Tự sửa chữ Trung còn sót";
        field.subtitle="Siêu tốc sửa ngay trên máy.";
        break;
    case "translate_table_of_content":
    case "translate_detail":
    case "translate_discovery":
        field.subtitle="Tắt để ưu tiên QT hoặc Baidu.";
        break;
    case "use_qt_fallback":
        field.subtitle="Dịch Trung–Việt bằng QT trước Baidu.";
        break;
    case "translation_prompts":
        if(field.mode==="database")field.title="Thư viện phong cách dịch";
        field.subtitle="Phong cách dùng chung cho mọi truyện.";
        break;
    case "use_translation_memory":
        field.subtitle="Dùng tên, thuật ngữ và quan hệ đã lưu.";
        break;
    case "auto_translation_memory":
        field.subtitle="Tự học ở Tối đa có thể tốn 1 lượt ChatGPT.";
        break;
    case "memory_analysis_chapters":
        field.subtitle="Tính từ chương đang đọc.";
        break;
    case "custom_instruction":
        field.title="Yêu cầu dịch riêng";
        field.subtitle="Chỉ áp dụng cho truyện này.";
        break;
    case "translation_memory":
        field.subtitle="Sửa tên, thuật ngữ và quan hệ đã lưu.";
        break;
    }
}
