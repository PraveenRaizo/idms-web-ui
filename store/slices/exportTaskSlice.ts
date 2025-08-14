import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { getCookie } from '@/app/helpers/cookies';
import { showError } from '@/app/helpers/toast.helpers';
import { ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { createSlice } from '@reduxjs/toolkit';

interface ExportAllTasksArgs {
    format: 'csv' | 'pdf';
    sortBy: string;
    sortOrder: string;
    filters: any;
}

export const exportAllTasksThunk = createAsyncThunk('task/exportAllTasks', async ({ format, sortBy, sortOrder, filters }: ExportAllTasksArgs, { dispatch }) => {
    try {
        const jwtToken = getCookie('authToken');
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task/export-all-task?sort_by=${sortBy}&sort_order=${sortOrder}`;

        const response = await axios.post(
            apiEndpoint,
            { filter: filters, format },
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`
                },
                responseType: 'blob'
            }
        );

        const formattedDate = ExportFilesDateLocale();
        const fileName = `Export Task_${formattedDate}.${format === 'csv' ? 'xlsx' : 'pdf'}`;
        const mimeType = format === 'csv' ? 'text/csv' : 'application/pdf';

        const url = window.URL.createObjectURL(new Blob([response.data], { type: mimeType }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (err) {
        showError('Failed to download files');
        throw err;
    }
});
interface ExportState {
    backgroundExports: string[];
}

const initialState: ExportState = {
    backgroundExports: []
};

const allTaskExportSlice = createSlice({
    name: 'allTaskExport',
    initialState,
    reducers: {
        addBackgroundExport: (state, action) => {
            state.backgroundExports.push(action.payload);
        },
        removeBackgroundExport: (state, action) => {
            state.backgroundExports = state.backgroundExports.filter((f) => f !== action.payload);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(exportAllTasksThunk.pending, (state, action: any) => {
                state.backgroundExports.push(action.meta.arg.format);
            })
            .addCase(exportAllTasksThunk.fulfilled, (state, action: any) => {
                state.backgroundExports = state.backgroundExports.filter((f) => f !== action.meta.arg.format);
            })
            .addCase(exportAllTasksThunk.rejected, (state, action: any) => {
                state.backgroundExports = state.backgroundExports.filter((f) => f !== action.meta.arg.format);
            });
    }
});

export const { addBackgroundExport, removeBackgroundExport } = allTaskExportSlice.actions;
export default allTaskExportSlice.reducer;
