// filtersSlice.ts
import { createSlice } from '@reduxjs/toolkit';

const filtersSlice = createSlice({
    name: 'filters',
    initialState: {
        startDate: null,
        endDate: null,
        type: null,
        source: null,
        exceptionStartDate: null,
        exceptionEndDate: null
    },
    reducers: {
        setFilters: (state, action) => {
            state.startDate = action.payload.startDate;
            state.endDate = action.payload.endDate;
            state.type = action.payload.type;
            state.source = action.payload.source;
            if (action.payload.exceptionStartDate) {
                state.exceptionStartDate = action.payload.exceptionStartDate;
            }
            if (action.payload.exceptionEndDate) {
                state.exceptionEndDate = action.payload.exceptionEndDate;
            }
        },

        clearFilters: (state) => {
            state.startDate = null;
            state.endDate = null;
            state.type = null;
            state.source = null;
            state.exceptionStartDate = null;
            state.exceptionEndDate = null;
        }
    }
});

export const { setFilters, clearFilters } = filtersSlice.actions;
export default filtersSlice.reducer;
