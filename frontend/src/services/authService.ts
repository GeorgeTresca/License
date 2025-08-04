import axios from 'axios';

const API_URL = 'http://localhost:8000/auth';

export const loginUser = async (email: string, password: string) => {
    try {
        const response = await axios.post(`${API_URL}/login`, { email, password });
        return response.data;
    } catch (error: any) {
        const errorMessage = error.response?.data?.detail || 'Login failed';
        throw new Error(errorMessage);
    }
};

export const registerUser = async (
    username: string,
    email: string,
    password: string,
    profilePicture: File
) => {
    try {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('file', profilePicture);

        const response = await axios.post(`${API_URL}/register`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        return response.data;
    } catch (error: any) {
        const errorMessage = error.response?.data?.detail || 'Registration failed';
        throw new Error(errorMessage);
    }
};
