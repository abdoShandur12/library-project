// رسالة تأكيد عند إرسال نموذج الطلب أو رفع الملخص
function submitForm(event, message) {
    event.preventDefault();
    alert(message);
    event.target.reset();
}

// إظهار أو إخفاء الإجابة في صفحة الأسئلة الشائعة
function toggleAnswer(id) {
    var element = document.getElementById(id);
    if (element.style.display === "none" || element.style.display === "") {
        element.style.display = "block";
    } else {
        element.style.display = "none";
    }
}

function checkCopyStatus() {
    var box = document.getElementById("copyResult");
    if (!box) return;
    box.innerHTML = "<p>النسخة متوفرة حالياً في المكتبة ويمكن حجزها من صفحة الطلب.</p>";
}

function openSelectedBook() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    if (!id) return;

    var target = document.getElementById("book-" + id);
    if (target) {
        target.open = true;
        target.scrollIntoView();
    }
}

function checkStatusByText(statusText, boxId) {
    var box = document.getElementById(boxId);
    if (!box) return;

    if (statusText == "متوفر") {
        box.innerHTML = "<p>النسخة متوفرة حالياً في المكتبة ويمكن حجزها من صفحة الطلب.</p>";
    } else {
        box.innerHTML = "<p>الكمية محدودة، يفضل حجز النسخة الآن من صفحة الطلب.</p>";
    }
}

openSelectedBook();

function setActiveNavLink() {
    var links = document.querySelectorAll(".nav a, nav a");
    if (!links || links.length == 0) return;

    var rawPath = window.location.pathname || window.location.href;
    var cleanPath = rawPath.split("?")[0].split("#")[0];
    var currentPage = decodeURIComponent(cleanPath.split("/").pop()).toLowerCase();

    if (currentPage == "" || currentPage == "/") {
        currentPage = "index.html";
    }

    var matched = false;

    for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute("href") || "";
        var linkPage = href.split("?")[0].split("#")[0].split("/").pop().toLowerCase();

        links[i].className = links[i].className.replace(/\bactive\b/g, "").trim();

        if (linkPage != "" && linkPage == currentPage) {
            links[i].className = (links[i].className + " active").trim();
            matched = true;
        }
    }

    // ربط صفحات الكتب الفرعية بخانة "الكتب والملازم" إذا لم يتطابق اسم الملف مباشرة
    if (!matched && currentPage.indexOf("books-") == 0) {
        for (var j = 0; j < links.length; j++) {
            var h = (links[j].getAttribute("href") || "").toLowerCase();
            if (h.indexOf("books.html") != -1) {
                links[j].className = (links[j].className + " active").trim();
                break;
            }
        }
    }

    // تحديد فوري عند النقر على أي خانة في الشريط
    for (var k = 0; k < links.length; k++) {
        links[k].onclick = function () {
            for (var m = 0; m < links.length; m++) {
                links[m].className = links[m].className.replace(/\bactive\b/g, "").trim();
            }
            this.className = (this.className + " active").trim();
        };
    }
}

setActiveNavLink();

var ordersList = [];

function loadSavedOrders() {
    var saved = sessionStorage.getItem("libraryOrders");
    if (saved) {
        ordersList = JSON.parse(saved);
    }
    renderOrdersTable();
}

function initOrderPage() {
    var form = document.getElementById("orderForm");
    var clearBtn = document.getElementById("clearOrdersBtn");

    loadSavedOrders();

    if (form) {
        form.onsubmit = function (event) {
            event.preventDefault();

            var studentName = document.getElementById("studentName").value.trim();
            var studentId = document.getElementById("studentId").value.trim();
            var book = document.getElementById("bookSelect").value;
            var copyType = document.getElementById("copyType").value;
            var count = document.getElementById("copiesCount").value;

            if (studentName == "" || studentId == "") {
                return;
            }

            var now = new Date();
            var timeText = now.getHours() + ":" + now.getMinutes() + ":" + now.getSeconds();

            ordersList.push({
                name: studentName,
                id: studentId,
                book: book,
                type: copyType,
                count: count,
                time: timeText
            });

            sessionStorage.setItem("libraryOrders", JSON.stringify(ordersList));
            renderOrdersTable();

            form.reset();
            document.getElementById("copiesCount").value = 1;
        };
    }

    if (clearBtn) {
        clearBtn.onclick = function () {
            ordersList = [];
            sessionStorage.removeItem("libraryOrders");
            renderOrdersTable();
        };
    }
}

function renderOrdersTable() {
    var tbody = document.getElementById("ordersTableBody");
    if (!tbody) return;

    if (ordersList.length == 0) {
        tbody.innerHTML = "<tr><td colspan='6'>لا توجد طلبات مسجلة بعد.</td></tr>";
        return;
    }

    var html = "";
    for (var i = 0; i < ordersList.length; i++) {
        var o = ordersList[i];
        html += "<tr>";
        html += "<td>" + o.name + "</td>";
        html += "<td>" + o.id + "</td>";
        html += "<td>" + o.book + "</td>";
        html += "<td>" + o.type + "</td>";
        html += "<td>" + o.count + "</td>";
        html += "<td>" + o.time + "</td>";
        html += "</tr>";
    }
    tbody.innerHTML = html;
}

initOrderPage();

