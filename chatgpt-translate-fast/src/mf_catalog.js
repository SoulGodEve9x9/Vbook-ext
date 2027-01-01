// Shared by the settings, actions and story entry. A chapter only resolves
// its chosen name. Neither listing nor updating the library is on this path.
var MF22_TABLE="mf22_prompts";
var MF22_DEFAULT="Mặc định v21";
var MF22_INHERIT="Theo prompt chung";
var MF22_OLD="Prompt riêng từ v21";
var MF22_SHARED="Cá nhân · ";
var MF22_BOOK="Riêng truyện · ";

// Replace the multi-genre paragraph, keeping every other v21 paragraph.
// The short line is used only if Smart needs to review selected rows.
var MF22_PRESETS=[
    ["Tiên hiệp – Huyền huyễn",
     "Giữ chất cổ phong trong lời thoại, dùng câu kể sáng rõ. Phân biệt cảnh giới, tầng tu vi, phẩm cấp và chức vị. Giữ tên công pháp, pháp bảo, đan dược, linh căn và chiêu thức theo Hán Việt. Nêu rõ ai vận công, khí đi đâu, pháp thuật tác động lên ai và kết quả ra sao. Phân biệt tu vi thực với điều nhân vật phỏng đoán. Giữ nhịp và thế đối của khẩu quyết, tránh xếp chồng danh từ.",
     "Giữ cảnh giới, phẩm cấp, công pháp Hán Việt và diễn biến vận khí."],
    ["Võ hiệp – Cổ trang",
     "Lời kể gọn, có nhịp. Phân biệt lễ triều đình, tôn ti sư môn, vai vế họ tộc và lối nói giang hồ. Giữ nguyên tước vị, niên hiệu, canh giờ, đơn vị cổ và tên chiêu. Trong giao đấu, xác định tay nào cầm binh khí, bên nào ra đòn, đỡ hay tránh, hướng di chuyển và kết quả từng thế. Giữ ý tứ thăm dò, mỉa mai, nhún nhường và lời bóng gió.",
     "Giữ tôn ti, tước vị, tên chiêu, hướng và kết quả từng đòn."],
    ["Đô thị – Hiện đại",
     "Văn kể đời thường, gọn và linh hoạt. Dùng động từ tự nhiên thay lối hành văn công văn hoặc dịch từng chữ. Giữ cách xưng hô đã định, phân biệt giọng nói ở nhà, nơi làm việc và trường học. Phân biệt lời kể, hội thoại, tin nhắn và bình luận mạng. Chuyển tiếng lóng và câu đùa đúng sắc thái. Giữ tên thương hiệu, đơn vị tiền, mốc giờ, tỷ lệ và số liệu giao dịch.",
     "Giữ giọng đời thường, biệt ngữ, tin nhắn, tiền tệ và mốc giờ."],
    ["Kinh dị – Vô hạn lưu",
     "Giữ nhịp căng thẳng qua tiếng động, khoảng lặng, điểm nhìn và thứ tự hé lộ. Không giải thích điềm báo, đoán danh tính hay biến cảm giác thành sự thật. Tách rõ thông báo hệ thống, quy tắc phó bản, lời kể và suy luận của người chơi. Dịch chính xác điều kiện, ngoại lệ, phạm vi phủ định, thời hạn, số lượt, phần thưởng và hình phạt. Giữ nguyên cả những quy tắc có vẻ mâu thuẫn.",
     "Giữ nguyên manh mối, điều kiện, ngoại lệ, giới hạn và quy tắc phó bản."],
    ["Đồng nhân Nhật Bản",
     "Nhận diện tên Nhật qua bối cảnh và bảng tên, dùng Romaji hoặc dạng chính thức quen thuộc. Giữ nhất quán họ, tên gọi thân mật, biệt danh, hậu tố -san, -chan, -kun, -sama, -sensei, -senpai và cách gọi onii-chan, onee-chan khi có trong truyện. Tránh lặp kính ngữ. Giữ tên tổ chức, vật phẩm và chiêu thức theo tác phẩm gốc. Phân biệt nhân vật Nhật với nhân vật Trung Quốc. Không tự sửa tình tiết đồng nhân theo nguyên tác.",
     "Giữ tên Nhật, biệt danh, kính ngữ và thuật ngữ theo bản gốc."],
    ["Ngôn tình",
     "Giữ đúng điểm nhìn và khoảng cách giữa hai người. Để cảm xúc hiện qua lời nói, cử chỉ, khoảng ngập ngừng và điều chưa nói hết. Phân biệt lời nghĩ thầm với lời nói ra, trêu chọc với trách móc, từ chối với do dự. Chỉ đổi cách gọi khi quan hệ và nguyên văn cho phép. Giữ giọng riêng, dùng trợ từ vừa đủ. Tránh thêm tình ý, mỹ từ hoặc lời giải thích tâm lý.",
     "Giữ ngôi kể, sắc thái, mức thân mật, khoảng lặng và lời nghĩ thầm."]
];

// Stored labels keep their old text so saved selections survive; only the
// words shown to the user are refreshed.
function mf22DisplayName(label){
    if(label===MF22_DEFAULT)return "Mặc định (mẫu gốc)";
    if(label===MF22_OLD)return "Prompt riêng đã lưu";
    return label;
}
function mf22OverrideKey(id){return mf22Scope(id)+".override";}
function mf22Override(id){
    try {return String(localStorage.getItem(mf22OverrideKey(id))||"");}catch(ignored){return "";}
}
function mf22SelectorLabel(cfg,id){
    var choice=mf22Selector(id);
    return mfPromptValue(cfg,choice.key)||(choice.reset?MF22_DEFAULT:(id?MF22_INHERIT:""));
}
// An override carries the selector value seen when it was set. If the user
// later changes the selector in settings, the override is stale and dropped.
function mf22OverrideLabel(cfg,id){
    var raw=mf22Override(id);
    if(!raw)return "";
    try {
        var o=JSON.parse(raw);
        if(o && typeof o.label==="string"){
            if(o.selector!==mf22SelectorLabel(cfg,id)){
                try {localStorage.removeItem(mf22OverrideKey(id));}catch(ignored){}
                return "";
            }
            return o.label;
        }
    }catch(ignored2){}
    return raw;
}
function mf22SetOverride(cfg,id,label){
    localStorage.setItem(mf22OverrideKey(id),
        JSON.stringify({label:label,selector:mf22SelectorLabel(cfg,id)}),true);
}
function mf22Book(){
    try{
        var info=localBook.getInfo();
        if(info && info.id!=null && String(info.id).trim())return String(info.id);
    }catch(ignored){}
    return "";
}
function mf22Scope(id){
    // Encode UTF-16 units without a hash. Identical titles never share
    // a preference unless vBook actually gives them the same book id.
    var key="mf22_common";
    if(id){
        key="mf22_book_";
        for(var i=0;i<id.length;i++)key+=("000"+id.charCodeAt(i).toString(16)).slice(-4);
    }
    return key;
}
function mf22Selector(id){
    var scope=mf22Scope(id),version="";
    try {version=String(localStorage.getItem(scope+".reset")||"");}catch(ignored){}
    // A separate action cannot write dynamic settings on every vBook build.
    // Switch the selected scope only. User records and other keys stay put.
    if(!/^[0-9]{1,18}$/.test(version))version="";
    return {key:scope+(version?"_"+version:""),reset:!!version};
}
function mf22Read(id,name){
    try{
        var text=localDatabase.get(id,MF22_TABLE,name);
        return typeof text==="string"?text.trim():"";
    }catch(ignored){return "";}
}
function mf22FromLabel(label,id,cfg){
    if(label===MF22_DEFAULT)return {name:label,text:mfDefaultPrompt()};
    if(label===MF22_OLD){
        var old=mfProse(cfg);
        if(old && old!==mfDefaultPrompt())return {name:label,text:old};
        return null;
    }
    for(var i=0;i<MF22_PRESETS.length;i++){
        var p=MF22_PRESETS[i];
        if(label===p[0])return {name:label,text:mfDefaultPrompt(p[1]),hint:p[2]};
    }
    var body="";
    if(label.indexOf(MF22_SHARED)===0)body=mf22Read("",label.slice(MF22_SHARED.length));
    else if(id && label.indexOf(MF22_BOOK)===0)body=mf22Read(id,label.slice(MF22_BOOK.length));
    return body?{name:label,text:body}:null;
}
function mf22Resolve(cfg,id){
    if(id===undefined)id=mf22Book();
    var choice,label,item,missing="";
    function take(found){
        if(found && missing && mf22DisplayName(missing)!==mf22DisplayName(found.name))
            found.warning="Mẫu đã chọn “"+mf22DisplayName(missing)+"” không còn tồn tại (đã xóa hoặc đổi tên). Đang dùng “"+mf22DisplayName(found.name)+"”. Hãy chọn lại trong cài đặt.";
        return found;
    }
    // Priority: book override > explicit book choice > common override >
    // common choice. Overrides come from copy-and-use and reset.
    if(id){
        label=mf22OverrideLabel(cfg,id);
        if(label){
            item=mf22FromLabel(label,id,cfg);
            if(item)return item;
            missing=label;
        }
        choice=mf22Selector(id);
        label=mfPromptValue(cfg,choice.key)||(choice.reset?MF22_DEFAULT:MF22_INHERIT);
        if(label!==MF22_INHERIT){
            item=mf22FromLabel(label,id,cfg);
            if(item)return take(item);
            missing=missing||label;
        }
    }
    label=mf22OverrideLabel(cfg,"");
    if(label){
        item=mf22FromLabel(label,id,cfg);
        if(item)return take(item);
        missing=missing||label;
    }
    choice=mf22Selector("");
    label=mfPromptValue(cfg,choice.key);
    if(!label && !choice.reset && !missing){
        // First run after an upgrade, even before opening settings.
        var text=mfProse(cfg);
        return {name:text===mfDefaultPrompt()?MF22_DEFAULT:MF22_OLD,text:text};
    }
    item=mf22FromLabel(label||MF22_DEFAULT,"",cfg);
    if(!item){
        if(label && label!==MF22_DEFAULT)missing=missing||label;
        item={name:MF22_DEFAULT,text:mfDefaultPrompt()};
    }
    return take(item);
}
function mf22Use(state,cfg){
    var pick;
    try{pick=mf22Resolve(cfg);}catch(ignored){}
    state.prose=pick?pick.text:mfProse(cfg);
    state.genreHint=pick && pick.hint || "";
    state.promptWarning=pick && pick.warning || "";
}
