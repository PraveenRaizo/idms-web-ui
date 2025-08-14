import { ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { getCookie } from '@/app/helpers/cookies';
import { showError } from '@/app/helpers/toast.helpers';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

interface ExportState {
    backgroundExports: string[];
}

const initialState: ExportState = {
    backgroundExports: []
};

export const exportExceptionSubmitThunk = createAsyncThunk(
    'exception/exportExceptionSubmit',
    async (
        {
            format,
            startDate,
            endDate,
            selectedIssueType,
            selectedUser
        }: {
            format: 'csv' | 'pdf';
            startDate: string;
            endDate: string;
            selectedIssueType: any[];
            selectedUser: any;
        },
        { dispatch }
    ) => {
        const filter: any = {};

        const additionalFields = {
            start_date: startDate,
            end_date: endDate,
            issue_type: selectedIssueType?.length && selectedIssueType.map((item) => item?.id),
            assigned_to: selectedUser?.id
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                filter[key] = value;
            }
        });

        try {
            const jwtToken = getCookie('authToken');
            const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/dashboard/exception-report`;

            const response = await axios.post(
                apiEndpoint,
                { filter, format },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${jwtToken}`
                    },
                    responseType: 'blob'
                }
            );

            const formattedDate = ExportFilesDateLocale();
            const fileName = `Export Exception Log_${formattedDate}.${format === 'csv' ? 'xlsx' : 'pdf'}`;
            const mimeType = format === 'csv' ? 'text/csv' : 'application/pdf';

            const url = window.URL.createObjectURL(new Blob([response.data], { type: mimeType }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Optional toast
            // showSuccess(`${format.toUpperCase()} downloaded successfully`);
        } catch (err) {
            showError('Failed to download files');
            throw err;
        }
    }
);

const exceptionExportSlice = createSlice({
    name: 'exceptionExport',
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
            .addCase(exportExceptionSubmitThunk.pending, (state, action: any) => {
                state.backgroundExports.push(action.meta.arg.format);
            })
            .addCase(exportExceptionSubmitThunk.fulfilled, (state, action: any) => {
                state.backgroundExports = state.backgroundExports.filter((f) => f !== action.meta.arg.format);
            })
            .addCase(exportExceptionSubmitThunk.rejected, (state, action: any) => {
                state.backgroundExports = state.backgroundExports.filter((f) => f !== action.meta.arg.format);
            });
    }
});

export const { addBackgroundExport, removeBackgroundExport } = exceptionExportSlice.actions;
export default exceptionExportSlice.reducer;
