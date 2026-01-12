import api from './axios';

export const placeBid = async (bidData) => {
    const response = await api.post('/bids', bidData);
    return response.data;
};

export const getBidsByGigId = async (gigId) => {
    const response = await api.get(`/bids/${gigId}`);
    return response.data;
};

export const hireFreelancer = async (bidId) => {
    const response = await api.patch(`/bids/${bidId}/hire`);
    return response.data;
};

export const getMyBids = async () => {
    const response = await api.get('/bids/my-bids');
    return response.data;
};
