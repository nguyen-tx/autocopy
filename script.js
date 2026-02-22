let allData = [];

// 1. Xử lý khi nhấn nút Hiển thị
function processInput() {
    const rawText = document.getElementById("rawInput").value;
    console.log("🚀 Nhận dữ liệu từ Input...");

    if (!rawText.trim()) {
        console.warn("⚠️ Input trống!");
        return;
    }

    // Phân tích dòng
    allData = rawText.split('\n')
        .map(line => line.trim())
        .filter(line => line.includes('.'))
        .map(line => {
            const dotIndex = line.indexOf('.');
            return {
                id: line.substring(0, dotIndex).trim(),
                context: line.substring(dotIndex + 1).trim()
            };
        });

    console.log(`✅ Đã xử lý ${allData.length} câu.`);
    renderData(allData);
}

// 2. Vẽ danh sách câu chúc ra màn hình
function renderData(data) {
    const box = document.getElementById("listBox");
    box.innerHTML = '';

    data.forEach(item => {
        const div = document.createElement('div');
        div.className = 'item';
        div.id = `item-${item.id}`;
        div.onclick = () => copyTxt(item.id, item.context);
        div.innerHTML = `<b>${item.id}.</b>${item.context}`;
        box.appendChild(div);
    });
}

function copyTxt(id, text) {
    // 1. Hiển thị log ra Popup thay vì console để người dùng dễ theo dõi
    showToast(`🚀 Đang thử copy câu số #${id}...`);

    // 2. Kiểm tra xem Clipboard API có sẵn không (Yêu cầu HTTPS)
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => {
                onCopySuccess(id);
            })
            .catch(err => {
                console.error("Lỗi Clipboard API:", err);
                fallbackCopy(id, text);
            });
    } else {
        // 3. Nếu không có HTTPS hoặc trình duyệt cũ, dùng cách dự phòng (Fallback)
        fallbackCopy(id, text);
    }
}

/**
 * Cách copy dự phòng bằng cách tạo Textarea ẩn
 */
function fallbackCopy(id, text) {
    try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        
        // Đảm bảo không làm nhảy giao diện
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";
        document.body.appendChild(textArea);
        
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
            onCopySuccess(id);
        } else {
            showToast(`❌ Không thể copy câu #${id}`, "error");
        }
    } catch (err) {
        showToast("❌ Lỗi hệ thống khi copy!", "error");
    }
}

/**
 * Hàm thông báo khi thành công
 */
function onCopySuccess(id) {
    showToast(`✅ Đã chép câu ${id} thành công!`);
    console.log(`📋 Thành công: #${id}`);
    const selectedItem = document.getElementById(`item-${id}`);
    if (selectedItem) {
        selectedItem.classList.add('used');
    }
}

// 4. Hàm hiện Toast
function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.innerText = msg;
    toast.style.display = 'block';
    setTimeout(() => { toast.style.display = 'none'; }, 1000);
}

// 5. Hàm lọc
function filterById() {
    const val = document.getElementById("idFilterInput").value.trim();
    if (!val) {
        renderData(allData);
        return;
    }

    const query = new Set();
    val.split(/\s+/).forEach(p => {
        if (/^\d+$/.test(p)) query.add(p);
        else if (/^\d+-\d+$/.test(p)) {
            const [s, e] = p.split('-').map(Number);
            for (let i = s; i <= e; i++) query.add(i.toString());
        }
    });

    const filtered = allData.filter(d => query.has(d.id));
    renderData(filtered);
}