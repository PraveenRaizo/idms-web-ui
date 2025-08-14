// filtersSlice.ts
import { createSlice } from '@reduxjs/toolkit';

const filtersSlice = createSlice({
    name: 'emailFilters',
    initialState: {
        startDateEmail: null,
        endDateEmail: null,
        type: null,
        source: null,
        exceptionStartDateEmail: null,
        exceptionEndDateEmail: null
    },
    reducers: {
        setFiltersEmail: (state, action) => {
            state.startDateEmail = action.payload.startDateEmail;
            state.endDateEmail = action.payload.endDateEmail;
            state.type = action.payload.type;
            state.source = action.payload.source;
            if (action.payload.exceptionStartDateEmail) {
                state.exceptionStartDateEmail = action.payload.exceptionStartDateEmail;
            }
            if (action.payload.exceptionEndDateEmail) {
                state.exceptionEndDateEmail = action.payload.exceptionEndDateEmail;
            }
        },

        clearFiltersEmail: (state) => {
            state.startDateEmail = null;
            state.endDateEmail = null;
            state.type = null;
            state.source = null;
            state.exceptionStartDateEmail = null;
            state.exceptionEndDateEmail = null;
        }
    }
});

export const { setFiltersEmail, clearFiltersEmail } = filtersSlice.actions;
export default filtersSlice.reducer;
