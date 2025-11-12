class AuthController {
    constructor() {
        this.currentUser = null;
    }

    login(username, password) {
        if (username === 'admin' && password === 'admin123') {
            this.currentUser = { username };
            return true;
        }
        return false;
    }

    logout() {
        this.currentUser = null;
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }
}