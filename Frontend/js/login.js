// $("#loginForm").submit((e) => {
//     e.preventDefault();

//     const userName = $("#userName").val();
//     const password = $("#password").val();

//     axios({
//         method: 'post',
//         url: 'http://localhost:3000/users/signin',
//         data: { userName, password },
//         headers: { 'Content-Type': 'application/json'}
//     })
//     .then(function (response) {

//         const { message, access_token, user } = response.data;

//         if (message === "تسجيل الدخول بنجاح") {

//             localStorage.setItem('token', access_token);
//             localStorage.setItem('role', user.role);

//             if (user.role === "admin") {

//                 window.location.href = 'index.html';

//             } else if (user.role === "user") {

//                 window.location.href = 'employee.html';

//             } else {

//                 alert("نوع المستخدم غير معروف");
//             }

//         } else {

//             alert("اسم المستخدم أو كلمة المرور خطأ");
//         }

//     })
//     .catch(function (error) {

//         console.log(error);
//         alert("حدث خطأ في الاتصال بالسيرفر");

//     });
// });