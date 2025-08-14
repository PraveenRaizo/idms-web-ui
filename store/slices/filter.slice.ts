import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FilterState {
    department: string | null;
    startDate: string | null;
    endDate: string | null;
}

const initialState: FilterState = {
    department: null,
    startDate: null,
    endDate: null
};

const filterSlice = createSlice({
    name: 'alltaskfilters',
    initialState,
    reducers: {
        setalltaskFilter(state, action: PayloadAction<FilterState>) {
            state.department = action.payload.department;
            state.startDate = action.payload.startDate;
            state.endDate = action.payload.endDate;
        },
        clearFilters(state) {
            state.department = null;
            state.startDate = null;
            state.endDate = null;
        }
    }
});

export const { setalltaskFilter, clearFilters } = filterSlice.actions;
export default filterSlice.reducer;
