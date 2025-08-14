// src/redux/slices/taskRouteSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type TaskRouteState = {
    isCreatingMyTask: boolean;
    isEditingMyTask: boolean;
    isCreatingAllTask: boolean;
    isEditingAllTask: boolean;
};

const initialState: TaskRouteState = {
    isCreatingMyTask: false,
    isEditingMyTask: false,
    isCreatingAllTask: false,
    isEditingAllTask: false
};

const taskRouteSlice = createSlice({
    name: 'taskRoute',
    initialState,
    reducers: {
        createMyTask(state) {
            return {
                ...initialState,
                isCreatingMyTask: true
            };
        },
        editMyTask(state) {
            return {
                ...initialState,
                isEditingMyTask: true
            };
        },
        createAllTask(state) {
            return {
                ...initialState,
                isCreatingAllTask: true
            };
        },
        editAllTask(state) {
            return {
                ...initialState,
                isEditingAllTask: true
            };
        },
        resetTaskRoutingState() {
            return initialState;
        }
    }
});

export const { createMyTask, editMyTask, createAllTask, editAllTask, resetTaskRoutingState } = taskRouteSlice.actions;

export default taskRouteSlice.reducer;
