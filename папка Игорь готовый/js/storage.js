const storage = (function() {
    const USERS_KEY = 'reaction_users';
    const RESULTS_KEY = 'reaction_results';
    const CURRENT_USER_KEY = 'reaction_current_user';

    function init() {
        if (!localStorage.getItem(USERS_KEY)) {
            localStorage.setItem(USERS_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(RESULTS_KEY)) {
            localStorage.setItem(RESULTS_KEY, JSON.stringify([]));
        }
    }
    init();

    function getUsers() {
        return JSON.parse(localStorage.getItem(USERS_KEY));
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function register(username, password) {
        const users = getUsers();
        if (users.find(u => u.username === username)) {
            return false;
        }
        users.push({ username, password });
        saveUsers(users);
        return true;
    }

    function login(username, password) {
        const users = getUsers();
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            localStorage.setItem(CURRENT_USER_KEY, username);
            return true;
        }
        return false;
    }

    function logout() {
        localStorage.removeItem(CURRENT_USER_KEY);
    }

    function getCurrentUser() {
        return localStorage.getItem(CURRENT_USER_KEY);
    }

    function getResults() {
        return JSON.parse(localStorage.getItem(RESULTS_KEY));
    }

    function saveResults(results) {
        localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    }

    function saveResult(score, good, fallstart, fail) {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            alert('Вы не авторизованы. Результат не сохранён.');
            return false;
        }
        const results = getResults();
        const newResult = {
            username: currentUser,
            score: score,
            good: good,
            fallstart: fallstart,
            fail: fail,
            date: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
        };
        results.push(newResult);
        saveResults(results);
        return true;
    }

    function getLeaderboard() {
        const results = getResults();
        return results.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 50);
    }

    // Исправленная функция рендера таблицы
    function renderLeaderboard() {
        const tbody = document.getElementById('resultsTable');
        if (!tbody) return;
        const results = getLeaderboard();
        tbody.innerHTML = '';
        if (results.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Нет сохранённых результатов</td></tr>';
            return;
        }
        results.forEach(function(result) {
            const row = document.createElement('tr');
            const td1 = document.createElement('td');
            const td2 = document.createElement('td');
            const td3 = document.createElement('td');
            const td4 = document.createElement('td');
            const td5 = document.createElement('td');
            const td6 = document.createElement('td');

            td1.textContent = result.username;
            td2.textContent = result.score + ' мс';
            td3.textContent = result.good;
            td4.textContent = result.fallstart;
            td5.textContent = result.fail;
            td6.textContent = result.date;

            row.appendChild(td1);
            row.appendChild(td2);
            row.appendChild(td3);
            row.appendChild(td4);
            row.appendChild(td5);
            row.appendChild(td6);
            tbody.appendChild(row);
        });
    }

    // Новая функция для обновления блока user-info
    function updateUserInfo() {
        const userInfoEl = document.getElementById('user-info');
        if (!userInfoEl) return;
        const currentUser = getCurrentUser();
        if (currentUser) {
            userInfoEl.innerHTML = `Вы вошли как <strong>${currentUser}</strong> | <a href="#" onclick="storage.logout(); location.href='index.html';" style="color: #fff;">Выйти</a>`;
        } else {
            userInfoEl.innerHTML = `<a href="login.html" style="color: #fff;">Войти</a> | <a href="registration.html" style="color: #fff;">Регистрация</a>`;
        }
    }

    // Инициализация интерфейса на странице
    function initUI() {
        updateUserInfo();
        renderLeaderboard();
    }

    return {
        register,
        login,
        logout,
        getCurrentUser,
        saveResult,
        getLeaderboard,
        renderLeaderboard,
        updateUserInfo,
        initUI
    };
})();

window.storage = storage;