// src/redux/slices/clickedTaskSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface viewTaskId {
    clickedTask: any | null;
}

const initialState: viewTaskId = {
    clickedTask: null
};

const clickedTaskIDSlice = createSlice({
    name: 'viewtask',
    initialState,
    reducers: {
        setViewTaskID(state, action: PayloadAction<any>) {
            state.clickedTask = action.payload;
        },
        clearViewTaskID(state) {
            state.clickedTask = null;
        }
    }
});

export const { setViewTaskID, clearViewTaskID } = clickedTaskIDSlice.actions;
export default clickedTaskIDSlice.reducer;
