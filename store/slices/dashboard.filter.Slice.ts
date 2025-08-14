import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TaskState {
    is_Completed: boolean;
    start_date: string;
    end_date: string;
    fromDashboard: boolean;
}

const initialState: TaskState = {
    is_Completed: true,
    start_date: '',
    end_date: '',
    fromDashboard: false
};

const taskSlice = createSlice({
    name: 'task',
    initialState,
    reducers: {
        setIsCompleted(state, action: PayloadAction<boolean>) {
            state.is_Completed = action.payload;
        },
        setStartDatefilter(state, action: PayloadAction<string>) {
            state.start_date = action.payload;
        },
        setEndDatefilter(state, action: PayloadAction<string>) {
            state.end_date = action.payload;
        },
        setFromDashboard(state, action: PayloadAction<boolean>) {
            state.fromDashboard = action.payload;
        },
        resetTaskState() {
            return initialState; // resets to default values
        }
    }
});

export const { setIsCompleted, setStartDatefilter, setEndDatefilter, setFromDashboard, resetTaskState } = taskSlice.actions;

export default taskSlice.reducer;
