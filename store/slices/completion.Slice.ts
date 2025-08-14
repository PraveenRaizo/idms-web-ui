// features/completion/completionSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type CompletionState = {
    isCompleted: 'IS_TRUE' | 'IS_FALSE';
};

const initialState: CompletionState = {
    isCompleted: 'IS_TRUE'
};

const completionSlice = createSlice({
    name: 'completion',
    initialState,
    reducers: {
        setCompletedTrue(state) {
            state.isCompleted = 'IS_FALSE';
        },
        setCompletedFalse(state) {
            state.isCompleted = 'IS_TRUE';
        },
        toggleCompleted(state) {
            state.isCompleted = state.isCompleted === 'IS_TRUE' ? 'IS_TRUE' : 'IS_FALSE';
        },
        setCompleted(state, action: PayloadAction<'IS_FALSE' | 'IS_TRUE'>) {
            state.isCompleted = action.payload;
        }
    },
    extraReducers: (builder) =>
        builder.addCase('LOGOUT', (state, action) => {
            return { ...initialState };
        })
});

export const { setCompletedTrue, setCompletedFalse, toggleCompleted, setCompleted } = completionSlice.actions;

export default completionSlice.reducer;
