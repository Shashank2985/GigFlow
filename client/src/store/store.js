import { configureStore } from '@reduxjs/toolkit';
import authReducer from './auth.slice';
import gigReducer from './gig.slice';
import bidReducer from './bid.slice';
import messageReducer from './message.slice';
import userReducer from './user.slice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        gig: gigReducer,
        bid: bidReducer,
        message: messageReducer,
        user: userReducer,
    },
});
