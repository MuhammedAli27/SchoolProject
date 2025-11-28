document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('authForm');
    const toggleBtn = document.getElementById('toggleAuth');
    const nameInputGroup = document.getElementById('nameInputGroup'); // обёртка для имени
    const title = document.querySelector('.auth-title');

    // Режим: true = вход, false = регистрация
    let isLoginMode = true;

    // Переключение между входом и регистрацией
    toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;

        if (isLoginMode) {
            // Режим входа
            title.textContent = 'Вход';
            if (nameInputGroup) nameInputGroup.style.display = 'none';
            toggleBtn.innerHTML = 'Нет аккаунта? <a href="#">Регистрация</a>';
        } else {
            // Режим регистрации
            title.textContent = 'Регистрация';
            if (nameInputGroup) nameInputGroup.style.display = 'block';
            toggleBtn.innerHTML = 'Уже есть аккаунт? <a href="#">Войти</a>';
        }
    });

    // Обработка отправки формы
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const emailInput = document.getElementById('emailInput');
        const passwordInput = document.getElementById('passwordInput');
        const nameInput = document.getElementById('nameInput');

        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const name = isLoginMode ? 'Пользователь' : (nameInput ? nameInput.value.trim() : 'Аноним');

        // Валидация
        if (!email || !password) {
            alert('Заполните email и пароль');
            return;
        }

        if (!isLoginMode && (!name || name.length < 2)) {
            alert('Укажите имя (минимум 2 символа)');
            return;
        }

        // Загружаем список пользователей
        const users = JSON.parse(localStorage.getItem('users')) || [];

        if (isLoginMode) {
            // === ВХОД ===
            const user = users.find(u => u.email === email && u.password === password);
            if (user) {
                // ✅ КЛЮЧЕВОЕ: сохраняем именно 'currentUser'
                localStorage.setItem('currentUser', email);
                // Задержка для надёжной записи
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 60);
            } else {
                alert('Неверный email или пароль');
            }
        } else {
            // === РЕГИСТРАЦИЯ ===
            if (users.some(u => u.email === email)) {
                alert('Пользователь с таким email уже существует');
                return;
            }
            // Добавляем нового пользователя
            users.push({ name, email, password });
            localStorage.setItem('users', JSON.stringify(users));
            alert('Регистрация успешна! Теперь войдите.');
            // Автоматически переключаемся на вход
            isLoginMode = true;
            title.textContent = 'Вход';
            if (nameInputGroup) nameInputGroup.style.display = 'none';
            toggleBtn.innerHTML = 'Нет аккаунта? <a href="#">Регистрация</a>';
        }
    });
});