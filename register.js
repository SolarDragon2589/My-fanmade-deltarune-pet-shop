// Tìm các trường đăng ký và nút gửi thông tin.
let emailInput = document.getElementById('email')
let passwordInput = document.getElementById('password')
let firstnameInput = document.getElementById('first-name')
let lastnameInput = document.getElementById('last-name')

let btnRegister = document.getElementById('btnRegister')

// Kiểm tra các giá trị bắt buộc khi người dùng đăng ký.
btnRegister.onclick = () => {
    let email = emailInput.value
    let password = passwordInput.value
    let firstName = firstnameInput.value
    let lastName = lastnameInput.value

    // Kiểm tra lần lượt từng trường và báo rõ trường nào đang bị thiếu.
    if(email == ''){
        alert('Email is blank! Please fill the email bar!')
    }
    else if(password == ''){
        alert('Please fill the password bar!')
    }
    else if(firstName == ''){
        alert('First name is missing!')
    }
    else if(lastName == ''){
        alert('Last name is empty! Please fill it.')
    }

    // Đây mới là đăng ký mẫu nên sau khi thành công chỉ chuyển trang, chưa lưu tài khoản.
    else{
        let users = JSON.parse(localStorage.getItem('user')) || [];

        // Check email already exists
        let existingUser = users.find(user => user.email === email);

        if (existingUser) {
            alert('Email already exists');
            return;
        }

        user = {
            email: email,
            password : password,
            firstname : firstName,
            lastname : lastName,
        }


        users.push(user)

        localStorage.setItem('user',JSON.stringify(users))
         alert('Register Successfully!')
        window.location.href = './home.html'
    }
}
