/*document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    if (storage.login(username, password)) {
        window.location.href = 'index.html';
    } else {
        alert('Неверное имя пользователя или пароль');
    }
}); */


document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');
    
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        if (!username || !password) {
            alert('Заполните все поля');
            return;
        }
        
        if (storage.login(username, password)) {
            window.location.href = 'index.html';
        } else {
            alert('Неверное имя пользователя или пароль');
        }
    });
});

