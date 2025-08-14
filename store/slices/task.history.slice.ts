// src/redux/slices/documentSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AssignedTo {
    id: string;
    account_name: string;
    email: string;
}

interface FolderProperties {
    folder_type: string;
    folder_description: string;
}

interface ParentFolder {
    id: string;
    folder_name: string;
    folder_path: string;
    folder_properties: FolderProperties;
}

interface Folder {
    id: string;
    folder_name: string;
    folder_path: string;
    folder_properties: FolderProperties;
    parent: ParentFolder;
}

interface Step {
    id: string;
    step_name: string;
}

interface Task {
    id: string;
    task_id: string;
    file_number: string;
}

interface CreatedBy {
    id: string;
    account_name: string;
    email: string;
}

export interface DocumentData {
    id: string;
    document_name: string;
    folder_name: string;
    file_number: string;
    file_name: string;
    file_type: string;
    due_date: string;
    assigned_to: AssignedTo;
    folder: Folder;
    task: Task;
    step: Step;
    created_by: CreatedBy;
}

interface DocumentState {
    documentData: DocumentData | null;
}

const initialState: DocumentState = {
    documentData: null
};

const taskHistorySlice = createSlice({
    name: 'taskHistory',
    initialState,
    reducers: {
        setDocumentData(state, action: PayloadAction<DocumentData>) {
            state.documentData = action.payload;
        },
        clearDocumentData(state) {
            state.documentData = null;
        }
    },
    extraReducers: (builder) =>
        builder.addCase('LOGOUT', (state, action) => {
            return { ...initialState };
        })
});

export const { setDocumentData, clearDocumentData } = taskHistorySlice.actions;
export default taskHistorySlice.reducer;
