$(document).ready(function() {
    const modal = $("#productModal");
    const addBtn = $(".add-btn");
    const cancelBtn = $("#cancelBtn");
    const productForm = $("#productForm");
    const tableBody = $("#productTableBody tbody");

    let currentIndex = null; 



    function loadProducts() {
        const products = JSON.parse(localStorage.getItem("products")) || [];
        tableBody.empty();

        products.forEach((product, index) => {
        addRow(product, index);
        });
    }

    // إضافة حاجه

    function addRow(product, index) {
        const newRow = `
            <tr data-index="${index}">
                <td><b>${product.name}</b></td>
                <td>${product.barcode}</td>
                <td><span class="badge">${product.category}</span></td>
                <td class="price">${product.price} ج.م</td>
                <td>${product.stock}</td>
                <td class="table-actions">
                    <button class="edit-icon"><i class="fa-solid fa-pen"></i></button>
                    <button class="delete-icon"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
        tableBody.append(newRow);
    }


    addBtn.click(function() {
        currentIndex = null;
        productForm[0].reset();
        $("#productModal h3").text("إضافة منتج جديد");
        $(".save-btn").text("حفظ المنتج");
        modal.css("display", "flex");
    });


    cancelBtn.click(() => modal.hide());

    $(window).click(function(event) {
        if (event.target == modal[0]) {
            modal.hide();
        }
    });


    productForm.submit(function(e) {
        e.preventDefault();

        const product = {
            name: $("#pName").val(),
            barcode: $("#pBarcode").val(),
            category: $("#pCategory").val(),
            price: parseFloat($("#pPrice").val()).toFixed(2),
            stock: $("#pStock").val()
        };

        let products = JSON.parse(localStorage.getItem("products")) || [];

        if (currentIndex !== null) {
        
            products[currentIndex] = product;
        } else {
        
            products.push(product);
        }

        // حفظ
        localStorage.setItem("products", JSON.stringify(products));

        loadProducts();

        modal.hide();
        productForm[0].reset();
    });


    // حذف

    $(document).on("click", ".delete-icon", function() {
        if (!confirm("هل أنت متأكد من الحذف؟")) return;

        const index = $(this).closest("tr").data("index");
        let products = JSON.parse(localStorage.getItem("products")) || [];

        products.splice(index, 1);

        localStorage.setItem("products", JSON.stringify(products));
        loadProducts();
    });

    
    // تعديل
    $(document).on("click", ".edit-icon", function() {
        const row = $(this).closest("tr");
        currentIndex = row.data("index");

        const products = JSON.parse(localStorage.getItem("products")) || [];
        const product = products[currentIndex];

        $("#pName").val(product.name);
        $("#pBarcode").val(product.barcode);
        $("#pCategory").val(product.category);
        $("#pPrice").val(product.price);
        $("#pStock").val(product.stock);

        $("#productModal h3").text("تعديل منتج");
        $(".save-btn").text("تحديث البيانات");

        modal.css("display", "flex");
    });


    // تشغيل عند فتح الصفحة

    loadProducts();
});