document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Simple mock authentication
    if (email === 'admin@app.com' && password === 'admin123') {
        localStorage.setItem('user', JSON.stringify({name: 'Admin', role: 'admin', email: email}));
        window.location.href = 'dashboard.html';
    } else {
        const errorMsg = document.getElementById('errorMessage');
        errorMsg.textContent = 'Identifiants incorrects. Essayez admin@app.com / admin123';
        errorMsg.style.display = 'block';
    }
});