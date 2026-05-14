$(document).ready(function () {

    const modal = $("#userModal");
    const addBtn = $(".add-btn");
    const cancelBtn = $("#cancelUserBtn");
    const form = $("#userForm");
    const tableBody = $("table tbody");

    let currentIndex = null;

    // =========================
    // تحميل المستخدمين
    // =========================
    function loadUsers() {

        const users =
            JSON.parse(localStorage.getItem("users")) || [];

        tableBody.empty();

        users.forEach((user, index) => {

            addRow(user, index);

        });
    }

    // =========================
    // إضافة صف للجدول
    // =========================
    function addRow(user, index) {

        const badgeClass =
            user.role === "مدير"
            ? "admin-badge"
            : "cashier-badge";

        const row = `
            <tr data-index="${index}">

                <td class="user-name">
                    ${user.name}
                </td>

                <td class="user-email">
                    ${user.email}
                </td>

                <td>
                    <span class="badge ${badgeClass}">
                        ${user.role}
                    </span>
                </td>

                <td class="actions">

                    <button class="action-btn edit" title="تعديل">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="action-btn delete" title="حذف">
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </td>

            </tr>
        `;

        tableBody.append(row);
    }

    // =========================
    // فتح المودال
    // =========================
    addBtn.click(function () {

        currentIndex = null;

        form[0].reset();

        $("#userModal h3").text("إضافة مستخدم");

        $(".save-btn").text("حفظ");

        modal.css("display", "flex");
    });

    // =========================
    // إغلاق المودال
    // =========================
    cancelBtn.click(function () {

        modal.hide();

    });

    $(window).click(function (e) {

        if (e.target === modal[0]) {

            modal.hide();
        }
    });

    // =========================
    // إضافة أو تعديل مستخدم
    // =========================
    form.submit(function (e) {

        e.preventDefault();

        const user = {

            name: $("#uName").val(),

            email: $("#uEmail").val(),

            password: $("#uPassword").val(),

            role: $("#uRole").val()
        };

        let users =
            JSON.parse(localStorage.getItem("users")) || [];

        // تعديل
        if (currentIndex !== null) {

            users[currentIndex] = user;

        }

        // إضافة
        else {

            users.push(user);
        }

        localStorage.setItem(
            "users",
            JSON.stringify(users)
        );

        loadUsers();

        modal.hide();

        form[0].reset();
    });

    // =========================
    // حذف مستخدم
    // =========================
    $(document).on("click", ".delete", function () {

        const confirmDelete =
            confirm("هل أنت متأكد من حذف المستخدم؟");

        if (!confirmDelete) return;

        const index =
            $(this).closest("tr").data("index");

        let users =
            JSON.parse(localStorage.getItem("users")) || [];

        users.splice(index, 1);

        localStorage.setItem(
            "users",
            JSON.stringify(users)
        );

        loadUsers();
    });

    // =========================
    // تعديل مستخدم
    // =========================
    $(document).on("click", ".edit", function () {

        const row =
            $(this).closest("tr");

        currentIndex =
            row.data("index");

        const users =
            JSON.parse(localStorage.getItem("users")) || [];

        const user =
            users[currentIndex];

        $("#uName").val(user.name);

        $("#uEmail").val(user.email);

        $("#uPassword").val(user.password);

        $("#uRole").val(user.role);

        $("#userModal h3").text("تعديل مستخدم");

        $(".save-btn").text("تحديث");

        modal.css("display", "flex");
    });

    // =========================
    // تشغيل أول مرة
    // =========================
    loadUsers();

});