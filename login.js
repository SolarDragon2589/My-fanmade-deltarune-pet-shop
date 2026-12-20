// Tìm các trường đăng nhập và nút được điều khiển bởi file này.
let emailInput = document.getElementById('email')
let passwordInput = document.getElementById('password')

console.log(emailInput)
console.log(passwordInput)

let btnLogin = document.getElementById('btnLogin')

// Kiểm tra thông tin đăng nhập mẫu khi người dùng nhấn nút đăng nhập.
btnLogin.onclick = () => {
    let email = emailInput.value
    let password = passwordInput.value

    console.log(email)
    console.log(password)

    // Từ chối email trống trước khi kiểm tra mật khẩu.
    if(email == ''){
        alert('Email is blank! Please fill the email bar!')
    }
    // Từ chối mật khẩu trống trước khi kiểm tra tài khoản mẫu.
    else if(password == ''){
        alert('Please fill the password bar!')
    }

    let users = JSON.parse(localStorage.getItem('user')) || []

    // Find user by email
    let userObject = users.find(user => user.email === email)

    if (!userObject) {
        alert('Wrong email')
    }
    else if (password != userObject.password) {
        alert('Wrong password')
    }
    else {
        alert('Login sucessfully')
        window.location.href = './home.html'
    }
}



