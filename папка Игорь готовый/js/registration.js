document.addEventListener('DOMContentLoaded', function() { // выполнится, когда браузер загрузит страницу.
    const form = document.getElementById('registerForm'); // Находит элемент формы по её id
    
    form.addEventListener('submit', function(event) { // Привязывает обработчик события submit к форме.
        event.preventDefault(); // Отменяет стандартное поведение: отправку данных на сервер и перезагрузку.
        
        const username = document.getElementById('username').value.trim(); // Находит поле ввода по id, берёт его значение, обрезает пробелы.
        const password = document.getElementById('password').value.trim();
        
        if (!username || !password) {
            alert('Заполните все поля');
            return;
        }
        
        if (storage.register(username, password)) { // Вызывает метод register из глобального объекта storage.
            storage.login();
            window.location.href = 'game_menu.html'; // Перенаправляет браузер на страницу login.html.
        } else {
            alert('Пользователь с таким именем уже существует');
        }
    });
});