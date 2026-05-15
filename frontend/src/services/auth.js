import forge from 'node-forge';
import api from './api';

export const fetchPublicKey = async () => {
    const response = await api.get('/security/public-key/');
    return response.data.public_key;
};

export const encryptPassword = (password, publicKeyPem) => {
    // 1. Parse PEM
    const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);

    // 2. Replay attack prevention
    const timestamp = Date.now().toString();
    const payload = `${password}::${timestamp}`;

    // 3. Encrypt natively using RSA-OAEP padding to match Backend
    const encrypted = publicKey.encrypt(payload, 'RSA-OAEP');
    
    // 4. Transport payload via Base64
    return forge.util.encode64(encrypted);
};

export const login = async (username, password) => {
    const publicKey = await fetchPublicKey();
    const encrypted_payload = encryptPassword(password, publicKey);

    const response = await api.post('/auth/login/', {
        username,
        encrypted_payload
    });

    if (response.data.access && response.data.refresh) {
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
    }
    
    return response.data;
};

export const logout = async () => {
    try {
        const refresh_token = localStorage.getItem('refresh_token');
        if (refresh_token) {
            await api.post('/auth/logout/', { refresh: refresh_token });
        }
    } catch (e) {
        console.error("Failed to revoke token", e);
    } finally {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.dispatchEvent(new Event('auth:logout'));
    }
};
