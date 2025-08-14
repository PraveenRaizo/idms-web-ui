import { combineReducers } from '@reduxjs/toolkit';
import userSlice from './user.slice';
import taskHistorySlice from './task.history.slice';
import completionSlice from './completion.Slice';
import clickedTaskIDSlice from './view.TaskId.slice';
import routeSliceCapture from './task.route.slice';
import exceptionExportReducer from './exceptionExportSlice';
import filtersReducer from './filtersSlice';
import allTaskExportReducer from './exportTaskSlice';
import filterSlice from './filter.slice';
import emailFilters from './email.filters.slice';
import task from './dashboard.filter.Slice';
// import customizationReducer from "features/theme/customizationReducer";

const rootReducer = combineReducers({
    user: userSlice,
    taskHistory: taskHistorySlice,
    completion: completionSlice,
    viewtask: clickedTaskIDSlice,
    taskRoute: routeSliceCapture,
    exceptionExport: exceptionExportReducer,
    filters: filtersReducer,
    allTaskExport: allTaskExportReducer,
    alltaskfilters: filterSlice,
    emailFilters: emailFilters,
    task: task

    //   customization: customizationReducer,
});

export default rootReducer;
