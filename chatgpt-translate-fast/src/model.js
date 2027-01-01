// The real model is chosen in config (gpt_model, default GPT-6.2 + Instant);
// this picker only declares the ChatGPT Plus engine.
function execute() {
    return Response.success([
        {
            id: "gpt-6-2",
            name: "ChatGPT Plus",
            description: "Tài khoản ChatGPT Plus đăng nhập trong trình duyệt vBook. Model và mức suy nghĩ chọn ở config, mặc định model GPT-6.2, mức Tức Thì. Hạng nhất: Trung–Việt.",
            isNetworkRequired: true
        }
    ]);
}
