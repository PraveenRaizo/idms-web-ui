import * as yup from 'yup';

function getErrorsFromValidationError(validationError: any) {
    const FIRST_ERROR = 0;
    return validationError.inner.reduce((errors: any, error: any) => {
        return {
            ...errors,
            [error.path]: error.errors[FIRST_ERROR]
        };
    }, {});
}

function handleErrorMeg(msg: any, schema: any) {
    try {
        schema.validateSync(msg, { abortEarly: false });
        return {};
    } catch (error) {
        return getErrorsFromValidationError(error);
    }
}

//Login Validation
export let LoginSchema = yup.object().shape({
    username: yup.string().required('Username is required').min(3, 'Username must be at least 3 characters'),
    //   .max(20, 'Username cannot exceed 20 characters'),
    password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters')
    //   .max(50, 'Password cannot exceed 50 characters'),
});
export function LoginValidation(values: any) {
    return handleErrorMeg(values, LoginSchema);
}

//Verify OTP validation

export let VerifyOtpSchema = yup.object().shape({
    otp: yup.string().required('Otp is required')
});
export function VerifyOtpValidation(values: any) {
    return handleErrorMeg(values, VerifyOtpSchema);
}

export let FolderStructureSchema: any = yup.object().shape({
    folder_name: yup.string().required('Root folder is required').max(100, 'Root folder cannot exceed 30 characters'),
    version: yup.string().required('Version is required').max(30, 'Version cannot exceed 30 characters'),
    department: yup.string().required('Drawer is required'),
    folderType: yup.string().required('Folder Type is required')
    // folders: yup.array().of(
    //     yup.object({
    //         folder_name: yup.string().required('Folder name is required').max(100, 'Folder name cannot exceed 100 characters'),
    //         sub_folder: yup.array().of(
    //             yup.lazy(()=> FolderStructureSchema.fields.folders )
    //         ),
    //     })
    // )
});
export function FolderStructureValidation(values: any) {
    return handleErrorMeg(values, FolderStructureSchema);
}

export let EntitySchema: any = yup.object().shape({
    name: yup.string().required('Folder or Document name is required').max(100, 'Folder/Document name cannot exceed 100 characters'),
    location: yup.string().required('Location is required')
    // description: yup.string().required('Description is required').max(100, 'Description cannot exceed 100 characters'),
});
export function EntityValidation(values: any) {
    return handleErrorMeg(values, EntitySchema);
}

export let EntitySchemaAIInput: any = yup.object().shape({
    name: yup.string().required('Folder or Document name is required').max(100, 'Folder/Document name cannot exceed 100 characters'),
    location: yup.string().required('Location is required'),
    aiInput: yup.string().required('Document Title is required')
    // description: yup.string().required('Description is required').max(100, 'Description cannot exceed 100 characters'),
});
export function EntityValidationAIInput(values: any) {
    return handleErrorMeg(values, EntitySchemaAIInput);
}

export let LinkedFileSchema: any = yup.object().shape({
    location: yup.object().required('Location is required'),
    file_type: yup.object().required('File type is required'),
    start_date_type: yup.object().required('Start date type is required'),
    start_date: yup.string().when('start_date_type', {
        is: (value: any) => value.id !== 'All',
        then: () => yup.string().required('Date is required').typeError('Date is required'),
        otherwise: () => yup.string().nullable()
    })
});

export function LinkedFileValidation(values: any) {
    return handleErrorMeg(values, LinkedFileSchema);
}

export let DocumentPageAdvancedFileSearchSchema: any = yup.object().shape({
    fileType: yup.string(),
    fileNumber: yup.string().max(15, 'File number cannot exceed 15 characters'),
    fileName: yup.string().required('File Name is required').max(30, 'File name cannot exceed 30 characters'),
    noteKeyword: yup.string().max(30, 'Note keyword must not exceed 30 characters')
});
export function DocumentPageAdvancedFileSearchValidation(values: any) {
    return handleErrorMeg(values, DocumentPageAdvancedFileSearchSchema);
}

export function FileNavigateValidation(values: any) {
    return handleErrorMeg(values, FileNavigatevalidationSchema);
}

export const FileNavigatevalidationSchema: any = yup.object().shape({
    filebar_show: yup.string().required('FileBar Show is required'),
    filebar_open: yup.string().required('FileBar Open is required'),
    related_files: yup.string().required('Related Files is required'),
    relatedfiles_type: yup.string().required('Related Files Type is required'),
    marked_pages: yup.string().required('Marked Pages is required')
});

export function StepsConfigValidation(values: any) {
    return handleErrorMeg(values, StepsConfigSchema);
}

export const StepsConfigSchema: any = yup.object().shape({
    stepname: yup.string().required('Step name is required').max(49, 'Step name must be less than 50 characters'),
    drawer: yup.object().required('Drawer is required'),
    department: yup.object().required('Department is required'),
    users: yup.array().min(1, 'At least one user must be selected').required('Users is required')
});
export function emailNotificationValidation(values: any) {
    return handleErrorMeg(values, emailNotificationscheme);
}

export const emailNotificationscheme: any = yup.object().shape({
    notification: yup.string().required('Notification Label is required').max(49, 'Notification Label must be less than 50 characters'),
    subject: yup.string().required('Subject is required').max(250, 'Subject must be less than 250 characters'),
    triggerNotification: yup.object().required('Trigger Notification is required'),
    recipients: yup.object().required('Recipients is required'),
    drawer: yup.object().required('Drawer is required'),
    department: yup.object().required('Department is required')
});

export function NewFileValidation(values: any) {
    return handleErrorMeg(values, NewFileSchema);
}

export const NewFileSchema: any = yup.object().shape({
    filevalue: yup.string().required('File Number is required'),
    filename: yup.string().required('File Name is reqquired '),
    drawervalue: yup.object().required('Drawer is required'),
    documenttype: yup.object().required('Document Type is required'),
    subclaim: yup.string().required('Sub Claim is required'),
    losstype: yup.object().required('Loss Type is required'),
    claimantname: yup
        .string()
        .nullable()
        .when('documenttype', {
            is: (type: any) =>
                type?.path
                    ?.split('/')
                    ?.map((item: any) => item.trim())
                    ?.includes('Claimant'),
            then: (schema) => schema.required('Claimant Name is required'),
            otherwise: (schema) => schema.nullable()
        }),

    // Conditionally require serviceprovidername if documenttype has "serviceprovider"
    serviceprovidername: yup
        .string()
        .nullable()
        .when('documenttype', {
            is: (type: any) =>
                type?.path
                    ?.split('/')
                    ?.map((item: any) => item.trim())
                    ?.includes('Service Provider'),
            then: (schema) => schema.required('Service Provider is required'),
            otherwise: (schema) => schema.nullable()
        })
});

export function MoveVlaidation(values: any) {
    return handleErrorMeg(values, MoveSchema);
}

export const MoveSchema: any = yup.object().shape({
    filevalue: yup.string().required('File Number is required').min(3, 'File Number must be at least 3 characters'),
    drawervalue: yup.object().required('Drawer is required'),
    filetype: yup.object().required('File Type is required'),
    documenttype: yup.string().required('Document Type is required'),
    subclaim: yup.object().required('Subclaim Number is required'),
    claimantname: yup
        .object()
        .nullable()
        .when('documenttype', {
            is: (type: any) =>
                type
                    ?.split('/')
                    ?.map((item: any) => item.trim())
                    ?.includes('Claimant'),
            then: (schema) => schema.required('Claimant Name is required'),
            otherwise: (schema) => schema.nullable()
        }),

    // Conditionally require serviceprovidername if documenttype has "serviceprovider"
    serviceprovidername: yup
        .object()
        .nullable()
        .when('documenttype', {
            is: (type: any) =>
                type
                    ?.split('/')
                    ?.map((item: any) => item.trim())
                    ?.includes('Service Provider'),
            then: (schema) => schema.required('Service Provider is required'),
            otherwise: (schema) => schema.nullable()
        })
});
export function MoveVlaidationBasedonStructure(values: any) {
    return handleErrorMeg(values, MoveSchemaBasedonStructure);
}

export const MoveSchemaBasedonStructure: any = yup.object().shape({
    filevalue: yup.string().required('File Number is required').min(3, 'File Number must be at least 3 characters'),
    drawervalue: yup.object().required('Drawer is required'),
    filetype: yup.object().required('File Type is required'),
    documenttype: yup.string().required('Document Type is required'),
    filename: yup?.string().required('File Name is required'),
    claimantname: yup
        .object()
        .nullable()
        .when('documenttype', {
            is: (type: any) =>
                type
                    ?.split('/')
                    ?.map((item: any) => item.trim())
                    ?.includes('Claimant'),
            then: (schema) => schema.required('Claimant Name is required'),
            otherwise: (schema) => schema.nullable()
        }),

    // Conditionally require serviceprovidername if documenttype has "serviceprovider"
    serviceprovidername: yup
        .object()
        .nullable()
        .when('documenttype', {
            is: (type: any) =>
                type
                    ?.split('/')
                    ?.map((item: any) => item.trim())
                    ?.includes('Service Provider'),
            then: (schema) => schema.required('Service Provider is required'),
            otherwise: (schema) => schema.nullable()
        })
});

export function editTaskSaveValidation1(values: any) {
    return handleErrorMeg(values, editTaskValidationSchema1);
}

export const editTaskValidationSchema1 = yup.object().shape({
    claimNumber: yup.string().nullable(),
    prioritylist: yup.string().required('Priority is required'),
    statusList: yup.object().required('Status is required'),

    taskname: yup
        .mixed()
        .required('Task Name is required')
        .test('is-object-or-string', 'Task Name is required', (value) => {
            if (typeof value === 'string') {
                return value.trim().length > 0; // non-empty string
            }
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                return Object.keys(value).length > 0; // non-empty object
            }
            return false;
        }),
    taskDescription: yup.string().required('Task Description is required'),
    department: yup.object().required('Flow is required'),
    departmentname: yup.object().required('Department is required'),
    fileType: yup.object().required('File Type is required'),
    stepName: yup.object().required('Step is required'),
    fromUser: yup.string().required('From user is required'),
    assignedname: yup.object().required('Assigned To is required'),
    assigned_type: yup.object().required('Assigned Type is requied'),
    dateInitiated: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Date Initiated is required'),
    endDate: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Due Date is required')
});
export function CreateTaskSaveValidation(values: any) {
    return handleErrorMeg(values, TaskValidationSchema);
}

export const TaskValidationSchema = yup.object().shape({
    claimNumber: yup.string().required('File number is required'),
    prioritylist: yup.string().required('Priority is required'),
    statusList: yup.object().required('Status is required'),

    taskname: yup
        .mixed()
        .required('Task Name is required')
        .test('is-object-or-string', 'Task Name is required', (value) => {
            if (typeof value === 'string') {
                return value.trim().length > 0; // non-empty string
            }
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                return Object.keys(value).length > 0; // non-empty object
            }
            return false;
        }),
    taskDescription: yup.string().required('Task Description is required'),
    department: yup.object().required('Flow is required'),
    departmentname: yup.object().required('Department is required'),
    fileType: yup.object().required('File Type is required'),
    stepName: yup.object().required('Step is required'),
    fromUser: yup.string().required('From user is required'),
    assignedname: yup.object().required('Assigned To is required'),
    assigned_type: yup.object().required('Assigned Type is required'),
    dateInitiated: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Date Initiated is required'),
    endDate: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Due Date is required')
});

export function editTaskSaveValidationUnassgined(values: any) {
    return handleErrorMeg(values, EditTaskValidationSchemaUnassigned);
}

export const EditTaskValidationSchemaUnassigned = yup.object().shape({
    claimNumber: yup.string().nullable(),
    prioritylist: yup.string().required('Priority is required'),
    statusList: yup.object().required('Status is required'),
    taskname: yup
        .mixed()
        .required('Task Name is required')
        .test('is-object-or-string', 'Task Name is required', (value) => {
            if (typeof value === 'string') {
                return value.trim().length > 0; // non-empty string
            }
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                return Object.keys(value).length > 0; // non-empty object
            }
            return false;
        }),

    taskDescription: yup.string().required('Task Description is required'),
    department: yup.object().required('Flow is required'),
    departmentname: yup.object().required('Department is required'),
    fileType: yup.object().required('File Type is required'),
    stepName: yup.object().required('Step is required'),
    fromUser: yup.string().required('From user is required'),
    assignedname: yup.object().nullable(),
    dateInitiated: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Date Initiated is required'),
    endDate: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Due Date is required')
});

export function CreateTaskSaveValidationUnassgined(values: any) {
    return handleErrorMeg(values, TaskValidationSchemaUnassigned);
}

export const TaskValidationSchemaUnassigned = yup.object().shape({
    claimNumber: yup.string().required('File number is required'),
    prioritylist: yup.string().required('Priority is required'),
    statusList: yup.object().required('Status is required'),
    taskname: yup
        .mixed()
        .required('Task Name is required')
        .test('is-object-or-string', 'Task Name is required', (value) => {
            if (typeof value === 'string') {
                return value.trim().length > 0; // non-empty string
            }
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                return Object.keys(value).length > 0; // non-empty object
            }
            return false;
        }),

    taskDescription: yup.string().required('Task Description is required'),
    department: yup.object().required('Flow is required'),
    departmentname: yup.object().required('Department is required'),
    fileType: yup.object().required('File Type is required'),
    stepName: yup.object().required('Step is required'),
    fromUser: yup.string().required('From user is required'),
    assignedname: yup.object().nullable(),
    dateInitiated: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Date Initiated is required'),
    endDate: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Due Date is required')
});

export function EditTaskSaveValidation(values: any) {
    return handleErrorMeg(values, editTaskValidationSchema);
}

export const editTaskValidationSchema = yup.object().shape({
    claimNumber: yup.string().nullable(),
    prioritylist: yup.string().required('Priority is required'),
    statusList: yup.object().required('Status is required'),
    taskname: yup.object().required('Task Name is required'),
    taskDescription: yup.string().required('Task Description is required'),
    department: yup.object().required('Flow is required'),
    departmentname: yup.object().required('Department is required'),
    fileType: yup.object().required('File Type is required'),
    stepName: yup.object().required('Step is required'),
    fromUser: yup.string().required('From user is required'),
    assignedname: yup.object().required('Assigne is required'),
    dateInitiated: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Date Initiated is required'),
    endDate: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Due Date is required')
});
export function EditTaskSaveValidationUnassinged(values: any) {
    return handleErrorMeg(values, editTaskValidationSchemaUnassigned);
}

export const editTaskValidationSchemaUnassigned = yup.object().shape({
    claimNumber: yup.string().nullable(),
    prioritylist: yup.string().required('Priority is required'),
    statusList: yup.object().required('Status is required'),
    taskname: yup.object().required('Task Name is required'),
    taskDescription: yup.string().required('Task Description is required'),
    department: yup.object().required('Flow is required'),
    departmentname: yup.object().required('Department is required'),
    fileType: yup.object().required('File Type is required'),
    stepName: yup.object().required('Step is required'),
    fromUser: yup.string().required('From user is required'),
    assignedname: yup.object().nullable(),
    dateInitiated: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Date Initiated is required'),
    endDate: yup
        .date()
        .transform((value, originalValue) => (originalValue === '' ? null : value))
        .nullable()
        .required('Due Date is required')
});
export function TaskDescriptionVlaidation(values: any) {
    return handleErrorMeg(values, TaskDescriptionSchema);
}

export const TaskDescriptionSchema: any = yup.object().shape({
    task_name: yup.string().required('Task Name is required'),
    task_description: yup.string().required('Task Description is required')
});

export function TaskNotesValidation(values: any) {
    return handleErrorMeg(values, TaskNoteScheme);
}

export const TaskNoteScheme: any = yup.object().shape({
    tasknote: yup.string().required('Task Note is required')
});

export function TaskFilterValidation(values: any) {
    return handleErrorMeg(values, TaskFilterSchema);
}

export const TaskFilterSchema: any = yup.object().shape({
    // task_name: yup.string().required('Task Name is required'),
    // task_description: yup.string().optional(),

    file_number: yup.string().optional(),
    step: yup.object().nullable(),
    created_at: yup.date().nullable(),
    due_date: yup.date().nullable(),
    priority: yup.object().nullable(),
    assigned_to: yup.object().nullable(),
    task_description: yup.object().nullable(),
    department: yup.object().nullable()
});

export function TaskhistoryFilterValidation(values: any) {
    return handleErrorMeg(values, TaskhistoryFilterSchema);
}

export const TaskhistoryFilterSchema: any = yup.object().shape({
    file_number: yup.string().optional(),
    assigned_to: yup.object().nullable(),
    date_initiated: yup.date().nullable(),
    document_name: yup.string().optional(),
    flow: yup.object().nullable(),
    folder_name: yup.string().optional()
});

export function TaskhistoryDetailFilterValidation(values: any) {
    return handleErrorMeg(values, TaskhistoryDetailFilterSchema);
}

export const TaskhistoryDetailFilterSchema: any = yup.object().shape({
    file_number: yup.string().required('File number is required'),
    assigned_to: yup.object().required('Assigned to is required'),
    date_initiated: yup.date().required('Date initiated is required'),
    document_name: yup.string().nullable(),
    flow: yup.object().required('Flow is required'),
    folder_name: yup.string().optional()
});

export function BulkEditValidation(values: any) {
    return handleErrorMeg(values, BulkEditSchema);
}

export const BulkEditSchema: any = yup.object().shape({
    priority: yup.object().nullable(),
    status: yup.object().nullable(),
    assigned_to: yup.object().nullable(),
    due_date: yup.date().nullable()
});
