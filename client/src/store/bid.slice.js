import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as bidService from '../api/bid.api';

const initialState = {
    bids: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const placeBid = createAsyncThunk('bid/place', async (bidData, thunkAPI) => {
    try {
        return await bidService.placeBid(bidData);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getBidsByGigId = createAsyncThunk('bid/getByGig', async (gigId, thunkAPI) => {
    try {
        return await bidService.getBidsByGigId(gigId);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const hireFreelancer = createAsyncThunk('bid/hire', async (bidId, thunkAPI) => {
    try {
        return await bidService.hireFreelancer(bidId);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getMyBids = createAsyncThunk('bid/getMyBids', async (_, thunkAPI) => {
    try {
        return await bidService.getMyBids();
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const bidSlice = createSlice({
    name: 'bid',
    initialState,
    reducers: {
        reset: (state) => {
            state.isError = false;
            state.isSuccess = false;
            state.isLoading = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(placeBid.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(placeBid.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                // Check if bids list exists for this gig... simpler to just push if context is right, but here we just process
                state.bids.push(action.payload);
            })
            .addCase(placeBid.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getBidsByGigId.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getBidsByGigId.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.bids = action.payload;
            })
            .addCase(getBidsByGigId.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(hireFreelancer.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(hireFreelancer.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                // Verify UI updates
                const hiredBid = action.payload.bid;
                const index = state.bids.findIndex(bid => bid._id === hiredBid._id);
                if (index !== -1) {
                    state.bids[index].status = 'hired';
                }
                // Set others to rejected
                state.bids.forEach(bid => {
                    if (bid._id !== hiredBid._id) bid.status = 'rejected';
                });
            })
            .addCase(hireFreelancer.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getMyBids.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getMyBids.fulfilled, (state, action) => {
                state.isLoading = false;
                state.bids = action.payload;
            })
            .addCase(getMyBids.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = bidSlice.actions;
export default bidSlice.reducer;
