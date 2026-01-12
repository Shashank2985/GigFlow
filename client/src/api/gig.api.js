import api from './axios';

export const createGig = async (gigData) => {
    const response = await api.post('/gigs', gigData);
    return response.data;
};

export const getGigs = async (search = '') => {
    const response = await api.get(`/gigs?search=${search}`);
    return response.data;
};

export const getGigById = async (id) => {
    const response = await api.get(`/gigs/${id}`);
    return response.data;
};

export const getMyGigs = async () => {
    const response = await api.get('/gigs/my-gigs');
    return response.data;
};
