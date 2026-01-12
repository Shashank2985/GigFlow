import api from './axios';

export const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const login = async (userData) => {
    const response = await api.post('/auth/login', userData);
    return response.data;
};

export const logout = async () => {
    const response = await api.post('/auth/logout');
    return response.data;
};

export const getMe = async () => {
    const response = await api.get('/auth/me');
    return response.data;
};

export const updateProfile = async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
};

export const toggleSavedGig = async (gigId) => {
    const response = await api.post(`/auth/saved-gigs/${gigId}`);
    return response.data;
};

export const getSavedGigs = async () => {
    const response = await api.get('/auth/saved-gigs');
    return response.data;
};
