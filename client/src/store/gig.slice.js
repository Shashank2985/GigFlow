import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as gigService from '../api/gig.api';

const initialState = {
    gigs: [],
    currentGig: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const createGig = createAsyncThunk('gig/create', async (gigData, thunkAPI) => {
    try {
        return await gigService.createGig(gigData);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getGigs = createAsyncThunk('gig/getAll', async (search, thunkAPI) => {
    try {
        return await gigService.getGigs(search);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getGigById = createAsyncThunk('gig/getById', async (id, thunkAPI) => {
    try {
        return await gigService.getGigById(id);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getMyGigs = createAsyncThunk('gig/getMyGigs', async (_, thunkAPI) => {
    try {
        return await gigService.getMyGigs();
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const gigSlice = createSlice({
    name: 'gig',
    initialState,
    reducers: {
        reset: (state) => {
            state.isError = false;
            state.isSuccess = false;
            state.isLoading = false;
            state.message = '';
            state.currentGig = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createGig.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createGig.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.gigs.unshift(action.payload);
            })
            .addCase(createGig.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getGigs.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getGigs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.gigs = action.payload;
            })
            .addCase(getGigs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getGigById.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getGigById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.currentGig = action.payload;
            })
            .addCase(getGigById.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getMyGigs.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getMyGigs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.gigs = action.payload;
            })
            .addCase(getMyGigs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = gigSlice.actions;
export default gigSlice.reducer;
