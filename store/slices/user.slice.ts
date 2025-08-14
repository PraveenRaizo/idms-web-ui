import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { set } from 'date-fns';

interface UserSlice {
    userdata: any;
    permissions: any;
    allpermissions: any;
    folderFilePermissions: any;
    currentfolder: any;
    selectedfolders: any;
    selectedTasks: any;
    selectedFileProgress: any;
    taskdetails: any;
}

const initialState: UserSlice = {
    userdata: null,
    permissions: null,
    allpermissions: null,
    folderFilePermissions: null,
    currentfolder: null,
    selectedfolders: null,
    selectedTasks: null,
    selectedFileProgress: null,
    taskdetails: null
};

const UserSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUserDetails(state: any, action: PayloadAction<any>) {
            state.userdata = action?.payload;
        },
        setPermissions(state: any, action: PayloadAction<any>) {
            state.permissions = action?.payload;
        },
        setAllPermissions(state: any, action: PayloadAction<any>) {
            state.allpermissions = action?.payload;
        },
        setFolderFilePermissions(state: any, action: PayloadAction<any>) {
            state.folderFilePermissions = action?.payload;
        },
        setFolderDetails(state: any, action: PayloadAction<any>) {
            state.currentfolder = action?.payload;
        },
        setSelectedFoldersDetails(state: any, action: PayloadAction<any>) {
            state.selectedfolders = action?.payload;
        },
        setSelectedTasks(state: any, action: PayloadAction<any>) {
            state.selectedTasks = action?.payload;
        },
        setSelectedFileProgress(state: any, action: PayloadAction<any>) {
            state.selectedFileProgress = action?.payload;
        },
        setTaskDetails(state: any, action: PayloadAction<any>) {
            state.taskdetails = action?.payload;
        },
        setResetTaskDetails(state) {
            state.taskdetails = null;
        },
        setResetCurrentFolder(state) {
            state.currentfolder = null;
        }
    },
    extraReducers: (builder) =>
        builder.addCase('LOGOUT', (state, action) => {
            return { ...initialState };
        })
});

export const { setUserDetails, setPermissions, setAllPermissions, setFolderFilePermissions, setFolderDetails, setSelectedFoldersDetails, setSelectedTasks, setSelectedFileProgress, setTaskDetails, setResetTaskDetails, setResetCurrentFolder } =
    UserSlice.actions;

export default UserSlice.reducer;
