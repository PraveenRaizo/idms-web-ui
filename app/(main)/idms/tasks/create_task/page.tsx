'use client';

import type { Demo } from '@/types';
import { AutoComplete, AutoCompleteChangeEvent, AutoCompleteCompleteEvent } from 'primereact/autocomplete';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import React, { Dispatch, SetStateAction, use, useContext, useEffect, useMemo, useRef, useState } from 'react';
// import { TaskContext } from './context/taskcontext';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Divider } from 'primereact/divider';
import { Avatar } from 'primereact/avatar';
import { defaultConfig } from 'next/dist/server/config-shared';
import { commonService } from '@/app/helpers/common.service';
import { useAppSelector } from '@/store/page';
import { CreateTaskSaveValidation, CreateTaskSaveValidationUnassgined, TaskNotesValidation, TaskValidationSchema } from '@/app/hooks/validateRules';
import useForm from '@/app/hooks/useForm';
import { showError, showInfo, showSuccess } from '@/app/helpers/toast.helpers';
// import CreateTaskNote from './CreateTaskNote';
import { confirmDialog } from 'primereact/confirmdialog';
import Loader from '@/app/(main)/utilities/Loader';
import { CascadeSelect, CascadeSelectChangeEvent } from 'primereact/cascadeselect';
import { MultiSelect } from 'primereact/multiselect';
import { Card } from 'primereact/card';
import { Tree } from 'primereact/tree';
import { Tooltip } from 'primereact/tooltip';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { useRouter, useSearchParams } from 'next/navigation';
import TaskDescriptionDialog from '../tasklist/TaskDescriptionDialog';
import { debounce } from '@/app/helpers/debounce';
import { setFolderDetails, setResetCurrentFolder, setResetTaskDetails, setTaskDetails } from '@/store/slices/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import { resetTaskRoutingState } from '@/store/slices/task.route.slice';
import { Checkbox } from 'primereact/checkbox';
import { tempID } from '@/utils/tempId';
import { tempName } from '@/utils/tempId';

interface CreateTaskProps {
    setTaskResponse: React.Dispatch<SetStateAction<any[] | null>>;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const findPathToNode = (nodes: any, targetKey: any, path: any[] = []) => {
    for (const node of nodes) {
        const newPath = [...path, node.key];
        if (node.key === targetKey) {
            return newPath;
        }
        if (node.children) {
            const result: any = findPathToNode(node.children, targetKey, newPath);
            if (result) return result;
        }
    }
    return null;
};

function CreateTask(props: any) {
    const fetchTimeout = useRef<NodeJS.Timeout | null>(null);

    const [showTaskDropdown, setShowTaskDropdown] = useState(false);
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [linkedTaskOptions, setLinkedTaskOptions] = useState<any>();
    const [selectedFileNode, setSelectedFileNode] = useState<any>(null);
    const [rootId, setRootId] = useState<string>('');
    const [task, setTask] = useState<any>(null);
    const [treeData, setTreeData] = useState<any>([]);
    // const [showTask, setShowTask] = useState(false);
    const [isDepartmentEnable, setIsDepartmentEnable] = useState(false);
    const [showRightSide, setShowRightSide] = useState(false);
    const [isTaskSaved, setIsTaskSaved] = useState(false);
    const toast = useRef<Toast | null>(null);
    const [departmentoptions, setDepartmentOptions] = useState<any>([]);
    const [FileTypeoptions, setFileTypeOptions] = useState<any>([]);
    const [isTempChecked, setIsTempChecked] = useState<boolean>(false);
    const [tasknamelist, setTaskNameList] = useState<any>();
    const [assignedType, setAssignedType] = useState<any>(null);
    const [isloading, setisLoading] = useState<any>(false);
    const [currentStep, setCurrentStep] = useState(1);
    // let [taskResponse, setTaskResponse] = useState<any>(null);
    const [selectedWatchers, setSelectedWatchers] = useState([]);
    const [steplist, setStepList] = useState<any>();
    const [assigneList, setAssigneList] = useState<any>([]);
    const [teamList, setTeamList] = useState<any>();
    const [createdTaskId, setCreatedTaskId] = useState(null);
    const [disable, setDisable] = useState(false);
    const [statusList, setStatusList] = useState<any>();
    const [departmentnameoptions, setDepartmentNameOptions] = useState<any>();
    const [selectedOption, setSelectedOption] = useState<any>(null);
    const [selectedTasks, setSelectedTasks] = useState([]); // 'Form5' selected by default
    const [loadingTree, setLoadingTree] = useState(false);
    const [dropdownLinkedList, setDropdownLinkedList] = useState<string>('');
    const [dropdownWatchers, setDropdownWatchers] = useState<string>('');
    const [taskNameOnchange, setTaskNameOnchange] = useState<any | null>(null);
    const [isAdminDepartment, setIsAdminDepartment] = useState<any>(false);
    const router = useRouter();
    const dispatch = useDispatch();
    // const [FileTypeoptions, setFileTypeOptions] = useState<any[]>([]);
    const [totalFileTypes, setTotalFileTypes] = useState(0);
    // const { addTask, editTask, closeDialog, dialogConfig, selectedTask, members } = useContext(TaskContext);

    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);

    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');

    const [dropdownUser, setDropdownUser] = useState<any>();
    const [dropdownTeams, setDropdownTeams] = useState<string>('');
    const [dropdownstep, setDropdownStep] = useState<string>('');
    const [dropDownDepartment, setdropDownDepartment] = useState<string>('');
    const [selectedAssignee, setSelectedAssignee] = useState<any>(null);
    const [selectStatus, setSelectStatus] = useState<any>('');
    // const [folderPermissions, setFolderPermissions] = useState([]);
    const folderPermissions = useAppSelector((state: any) => state?.user?.folderFilePermissions);
    const permissionsLoaded = true;
    const [inputValue, setInputValue] = useState<string>(''); // track input for Enter
    const userId = useAppSelector((state: any) => state?.user?.userdata?.id);
    // const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };
    const routeMytask = useSelector((state: any) => state.taskRoute);
    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const taskdetails: any = useAppSelector((state: any) => state?.user?.taskdetails);
    const currentFolderDetails = useAppSelector((state: any) => state?.user?.currentfolder);
    const [expandedKeys, setExpandedKeys] = useState<any>({});
    const [disableTaskDescription, setDisableTaskDescription] = useState<boolean>(false);
    const [isTempTrue, setIsTempTrue] = useState<boolean>(false);
    const [enableInputs, setEnableInputs] = useState<boolean>(false);
    const [firstTime, setFirstTime] = useState<boolean>(true);
    const [tempDeptChangeCount, setTempDeptChangeCount] = useState<number>(0);
    const Assignedtypeoptions = [
        { name: 'User', id: 'users' },
        { name: 'Department', id: 'teams' }
    ];

    useEffect(() => {
        return () => {
            dispatch(resetTaskRoutingState());
        };
    }, [routeMytask]);

    useEffect(() => {
        const delay = 1000; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            //   if (initialLoad) return;
            getAssigneList();
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(dropdownUser), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [dropdownUser]);

    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         if (dropdownTeams?.length < 1) {
    //             getStepList(values?.departmentname?.id);
    //         }
    //     }, 1000);

    //     return () => clearTimeout(timer);
    // }, [dropdownstep]);

    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         if (dropDownDepartment?.length < 1) {
    //             getDepartmentNameList(values?.fileType?.id);
    //         }
    //     }, 1000);

    //     return () => clearTimeout(timer);
    // }, [dropDownDepartment]);

    const PriorityOptions = [
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 },
        { label: '4', value: 4 },
        { label: '5', value: 5 }
    ];

    // const Priority: string[] = ['High', 'Medium', 'Low', 'Least'];

    const file = props?.file;
    const { setShowTask } = props;
    const searchParams = useSearchParams();
    const selected_doc_id: any = searchParams.get('selected_doc_id');

    const initialValue = {
        claimNumber: '',
        prioritylist: '',
        statusList: null,
        taskname: null,
        taskDescription: '',
        department: null,
        fileType: null,
        departmentname: null,
        stepName: null,
        fromUser: '',
        assignedname: null,
        dateInitiated: new Date(),
        endDate: '',
        assigned_type: null
    };

    interface CreateTaskNoteProps {
        setShowTask: Dispatch<SetStateAction<boolean>>;
        // Add other props as needed
    }
    const currentFolder = props?.currentFolder;
    const activeKey = props?.activeKey;
    // const { setcreatedTaskId } = props;

    useEffect(() => {
        return () => {
            dispatch(setResetCurrentFolder());
        };
    }, [currentFolderDetails]);

    useEffect(() => {
        if (taskdetails?.file_name === tempName) {
            setIsTempTrue(taskdetails?.file_name === tempName);
            setIsTempChecked(taskdetails?.file_name === tempName);
        }
        return () => {
            dispatch(setResetTaskDetails());
        };
    }, [taskdetails]);

    // useEffect(() => {
    //     if (taskdetails?.file_name) {
    //         setIsTempChecked(isTempTrue);
    //     }
    // }, [taskdetails?.file_name]);

    useEffect(() => {
        debouncedGetWatchersList();
    }, [dropdownWatchers]);

    useEffect(() => {
        debouncedGetLinkedList();
    }, [dropdownLinkedList]);

    const fileMarkPageRef = useRef(1);
    const loadedPages = useRef<Set<number>>(new Set());
    const getFileType = (id?: any) => {
        // loadedPages.current.add(page);
        const params = {
            per_page: 50
            // page: page,
            // sort_order: 'desc',
            // sort_by: 'created_at',
            // search: searchTerm ? searchTerm : ''
        };

        setisLoading(true);

        commonService
            .postServiceWithParams(
                `/folder-type/list`,
                {
                    filter: { department: id }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results;
                const total = res?.data?.pagination?.total;

                setFileTypeOptions(result);
                setTotalFileTypes(total);
                // fileMarkPageRef.current = page;
                setisLoading(false);
            })
            .catch((err) => {
                console.error(err);
            })
            .finally(() => {
                setisLoading(false);
            });
    };
    const getDepartmentNameList = (id: any) => {
        const params = {
            per_page: 50,
            search: dropDownDepartment || ''
        };
        commonService
            .postServiceWithParams(
                `/division/user/division-list`,
                {
                    filter: {
                        department: values?.department?.id || '',
                        file_type: id || ''
                    }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.division_name,
                        id: item?.id,
                        is_common: item?.is_common
                    };
                });
                setDepartmentNameOptions(result);
            })
            .catch((err) => {});
    };
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const handleTaskSave = () => {
        setisLoading(true);
        const selected_key = selectedFileNode;
        if (!file && !selected_key) {
            showError('Please select a document to create the task');
            setisLoading(false);
            return;
        }

        if (values?.statusList.name === 'Todo' && (assignedType === null || values?.assignedname?.value?.id === null)) {
            setisLoading(false);
            return;
        }

        const body = {
            ...(typeof taskNameOnchange === 'string' && { task_name: taskNameOnchange.trim() }),
            ...(taskNameOnchange?.id !== undefined && { task_master: taskNameOnchange.id }),
            task_description: values?.taskDescription?.trim() || '',
            folder: file?.id || selected_key || '',
            root_id: activeKey || currentFolder?.key || rootId,
            file_number: file?.file_number ? file?.file_number : values?.claimNumber,
            sub_claim_number: file?.sub_claim_number || '',
            assigned_type: assignedType ? assignedType : null,
            // step: values?.stepName?.id || '',
            step: values?.stepName?.id || '',
            due_date: formatDate(values?.endDate),
            priority: values?.prioritylist || '',
            status: values?.statusList?.id || '',
            // user: userDetails?.id || '',
            ...(values?.assignedname?.value?.id !== undefined && { assigned_to: values?.assignedname?.value?.id }),
            department: values?.department?.id || '',
            watchersId: selectedWatchers,
            linked_task_ids: selectedTasks,
            division: values?.departmentname?.id || '',
            file_type: values?.fileType?.id || '',
            is_temp: isTempTrue
        };
        // setisLoading(false);
        // return;
        const isObjectEqual = (obj1: any, obj2: any) => {
            return JSON.stringify(obj1) === JSON.stringify(obj2);
        };

        if (createdTaskId && isObjectEqual(body, initialValue)) {
            // showError("No changes detected to update.");
            setisLoading(false);
            return;
        }

        const apiCall = commonService.postService(`/task`, body);

        apiCall
            .then((res) => {
                showSuccess(res?.message);
                setisLoading(false);
                setIsTaskSaved(true);
                // setShowTask(false);
                const newTaskId = res?.data?.id;
                setCreatedTaskId(newTaskId);
                // setcreatedTaskId(newTaskId);
                // setShowRightSide(true);
                router.back();
                // setShowTask(false);
                setCurrentStep(2);
                if (file) {
                    props.updateTask(newTaskId);
                }
                dispatch(setTaskDetails(null));
                dispatch(setFolderDetails(null));
            })
            .catch((err) => {
                setisLoading(false);
                showError(err?.message);
            });
    };

    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(
        initialValue,
        handleTaskSave,
        selectStatus?.name === 'Unassigned' ? CreateTaskSaveValidationUnassgined : assignedType === 'Department' ? CreateTaskSaveValidationUnassgined : CreateTaskSaveValidation
    );

    useEffect(() => {
        if (!values?.taskname || !tasknamelist) return; // Ensure task_name exists and tasknamelist is available

        const selectedTask = tasknamelist.find((task: any) => task?.id === values?.taskname?.id);
        if (selectedTask) {
            setUpdateValue('taskDescription', selectedTask?.description || '');
        }
    }, [values?.taskname]); // Added tasknamelist as a dependency to ensure updates

    const currentDate = new Date()
        .toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        })
        .replace(/\//g, '-');
    const resetTask = () => {
        const taskId = Math.floor(Math.random() * 1000).toString();
        setTask({
            id: parseFloat(taskId),
            name: '',
            description: '',
            status: 'Waiting'
        });
    };

    const getStatusOptions = () => {
        setisLoading(true);

        commonService
            // .postService(`/status/list-all`, {})
            .postService(`/status/task-status`, {})
            .then((res: any) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.name,
                        id: item?.id
                    };
                });
                setStatusList(result);
                setisLoading(false);
            })
            .catch((err) => {
                setisLoading(false);
            });
    };

    useEffect(() => {
        if (selectedFileNode && values?.stepName?.id) {
            setSelectedAssignee(null);
            setUpdateValue('assignedname', null);
            setAssignedType(null);
            setUpdateValue('assigned_type', null);
            getAssigneList();
        }
    }, [selectedFileNode, values?.stepName?.id]);

    const getAssigneList = () => {
        const node = findNodeByKey(selectedFileNode, treeData);
        if (!values?.stepName?.id) {
            return;
        }
        const body = {
            filter: {
                document: node?.data?.entity_setting?.id,
                step: values?.stepName?.id || ''
            }
        };
        const params = {
            per_page: 50,
            search: dropdownUser || ''
        };

        commonService
            .postServiceWithParams(`/accounts/document/user-list`, body, params)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => ({
                    name: item?.account_name,
                    id: item?.id,
                    email: item?.email,
                    is_active: item?.is_active,
                    user_name: item?.user_name
                }));
                // Remove duplicates by id
                setAssigneList(result);
            })
            .catch((err) => {});
    };

    const getTeamsList = () => {
        const body = {
            filter: {
                created_by: ''
            }
        };
        const params = {
            per_page: 50,
            search: dropdownTeams || ''
        };

        commonService
            .postServiceWithParams(`/team/list`, body, params)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => ({
                    name: item?.team_name,
                    id: item?.id,
                    user: 'team'
                }));

                // Remove duplicates by id
                const uniqueResult = Array.from(new Map(result.map((item: any) => [item.id, item])).values());

                setTeamList(uniqueResult);
            })
            .catch((err) => {});
    };

    const getStepList = (departId: any) => {
        const body = {
            filter: {
                // is_active: true,
                department: '344debed-15fc-43a4-bbd6-27e0cbbfcdd7',
                division: departId ? departId : ''
            }
        };
        const queryParams = {
            per_page: 50,
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: dropdownstep || ''
        };
        commonService
            .postServiceWithParams(`/steps/search`, body, queryParams)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.step_name,
                        id: item?.id
                    };
                });
                setStepList(result);
            })
            .catch((err) => {});
    };
    const getWatchersList = () => {
        const queryParams = {
            per_page: 50,
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: dropdownWatchers || ''
        };
        commonService
            .postServiceWithParams(
                `/accounts/list`,
                {
                    filter: {
                        is_active: true
                    }
                },
                queryParams
            )
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        id: item?.id,
                        name: item?.account_name
                    };
                });
                setWatcherOptions(result);
            })
            .catch((err) => {
                showError(err.message);
            });
    };

    const debouncedGetWatchersList: any = useMemo(() => debounce(getWatchersList, 500), []);

    const getLinkedTaskList = () => {
        const query = {
            per_page: 50,
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: dropdownLinkedList || ''
        };

        commonService
            .postServiceWithParams(`/task/list-all`, {}, query)
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => ({
                    id: item?.id,
                    name: `${item?.task_id ?? 'No ID'} - ${item?.task_master?.task_name ?? 'No Name'}`
                }));

                // ✅ Remove duplicates by `id`
                const uniqueResults = Array.from(new Map(result.map((item: any) => [item.id, item])).values());
                setLinkedTaskOptions(uniqueResults);
                // ✅ Remove duplicates by `id`
            })
            .catch((err) => {
                showError(err.message);
            });
    };
    const debouncedGetLinkedList: any = useMemo(() => debounce(getLinkedTaskList, 500), []);
    // useEffect(() => {
    //     getTaskName();
    // }, [values?.department]);

    const getTaskName = async (taskName: any, id: String) => {
        const body = {
            filter: { division: id }
        };
        await commonService
            .postServiceWithParams('/task-master/list', body, {
                per_page: 50,
                page: 1,
                sort_by: 'created_at',
                sort_order: 'desc',
                search: taskName || ''
            })
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.task_name,
                        id: item?.id,
                        description: item?.task_description
                    };
                });

                setTaskNameList(result);
            })
            .catch((err) => {})
            .finally(() => {
                setisLoading(false);
            });
    };
    const getDrawers = () => {
        commonService
            .getServices(`/department/list-all`)
            .then((res: any) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.department_name,
                        id: item?.id
                    };
                });
                const departmentDefault = result?.find((item: any) => item?.name === 'ATIC');
                getFileType(departmentDefault?.id);

                setUpdateValue('department', departmentDefault);
                setDepartmentOptions(result);
            })
            .catch((err) => {});
    };

    // const minDate = new Date();

    // minDate.setMonth(prevMonth);
    // minDate.setFullYear(prevYear);
    // useEffect(() => {
    //     setUpdateValue('claimNumber', file?.file_number);
    // }, [file, setUpdateValue]);
    useEffect(() => {
        setUpdateValue('claimNumber', file?.file_number);
        setUpdateValue('fromUser', userDetails?.account_name);
        if (currentFolderDetails) {
            const result = { name: currentFolderDetails?.data?.folder_type?.name, id: currentFolderDetails?.data?.folder_type?.id };
            if (currentFolderDetails?.data?.folder_type?.id != tempID) {
                setUpdateValue('fileType', result);
            } else {
                setUpdateValue('fileType', null);
            }
        }
    }, [currentFolderDetails]);

    // useEffect(() => {
    //     setUpdateValue('fromUser', userDetails?.account_name);
    // }, [userDetails?.account_name, setUpdateValue]);

    useEffect(() => {
        getDrawers();
        getStatusOptions();
        getWatchersList();
        getLinkedTaskList();
    }, []);

    useEffect(() => {
        // getDepartmentNameList();
        console.log('taskdetails123', taskdetails);
        if (values?.department && values?.departmentname) {
            fetchFullTree(taskdetails?.file_number ? taskdetails?.file_number : values?.claimNumber, selected_doc_id);
            getStepList(values?.departmentname?.id ? values?.departmentname?.id : taskdetails?.division?.id);
        }
    }, [values?.department, values?.departmentname]);

    // useEffect(() => {
    //     if (assigneList?.length && values?.assignedname) {
    //         const selected = assigneList.find((item:any) => item.account_name === values.assignedname);
    //         if (selected) {
    //             handleChange({
    //                 target: { name: 'assignedname', value: selected.account_name },
    //             });
    //         }
    //     }
    // }, [assigneList, values?.assignedname]);

    const convertToTreeData1 = (nodes: any) => {
        const leaf = (node: any) => {
            // If it's a folder and has no subfolders or if it's a folder under "Temp" directory
            // if (node?.folder_path?.includes('Temp') && node?.folder_name !== 'Temp') {
            //     return true; // Always true for 'Temp' folder path
            // }
            // If the node is a document, make it a leaf
            if (node?.entity_type === 'document') {
                return true; // Always true if it's a document and manual
            }

            // If it's a folder, check the sub folder count
            if (node?.entity_type === 'folder') {
                return node?.sub_folder_count === 0; // True if no subfolders, false if subfolders exist
            }

            return false; // Default case (in case other conditions don't apply)
        };

        return nodes.map((node: any) => {
            const children = node?.sub_folder ? convertToTreeData1(node?.sub_folder) : [];
            const files = node?.files
                ? node?.files.map((file: any) => ({
                      key: file.id,
                      label: file.folder_name,
                      icon: null,
                      data: file,
                      leaf: leaf(node) // Files (including documents) should always show an expand icon
                  }))
                : [];

            // Handle documents with pages
            const pages = node?.pages
                ? node?.pages.map((page: any) => ({
                      key: page.id,
                      label: page.page_name,
                      icon: null,
                      data: page,
                      leaf: true // Pages should not have an expand icon
                  }))
                : [];

            return {
                key: node.id,
                label: node.folder_name || node.page_name, // Use folder or page name
                icon: null,
                children: [...children, ...files, ...pages], // Include pages in children
                data: node,
                // leaf: (node?.entity_type === 'folder' && node?.sub_folder_count === 0) || node?.folder_path?.split('/')[0] === 'Temp'
                leaf: leaf(node)
            };
        });
    };

    const filterTreeByPermissions = (tree: any[]) => {
        const getPermissionId = (permissions: any[]) => {
            if (!Array.isArray(permissions)) return null;
            const viewPermission = permissions.find((p) => p.permission_name?.endsWith(':view'));
            return viewPermission?.id || null;
        };

        const hasViewPermission = (viewPermissionId: string) => {
            return folderPermissions.some((perm: any) => perm.id === viewPermissionId);
        };

        const manual_document_permissions = checkPermission('view_manual_documents');

        const filterTree = (nodes: any[]): any[] => {
            return nodes.reduce((acc: any[], node: any) => {
                const { entity_setting, is_manual, entity_type } = node.data || {};

                // ----- PERMISSION CHECK -----
                let includeNode = true;
                if (entity_setting?.permissions) {
                    const viewPermissionId = getPermissionId(entity_setting.permissions);
                    if (viewPermissionId && !hasViewPermission(viewPermissionId)) {
                        includeNode = false;
                    }
                }

                if (is_manual && !manual_document_permissions) {
                    includeNode = false;
                }

                //  Return early if parent itself is not viewable
                if (!includeNode) return acc;

                // ----- Children Filtering -----
                const filteredChildren = node.children ? filterTree(node.children) : [];

                const updatedNode = {
                    ...node,
                    children: filteredChildren,
                    data: {
                        ...node.data,
                        sub_folder_count: filteredChildren.length
                    },
                    leaf: entity_type === 'document' || filteredChildren.length === 0
                };

                acc.push(updatedNode);
                return acc;
            }, []);
        };

        return filterTree(tree);
    };

    const fetchFullTree = (claimNumber: string, selectedNode?: string) => {
        if (!claimNumber?.length) {
            setTreeData([]);
            setLoadingTree(false);
            return;
        }

        // const isCommonDept = departmentnameoptions.find((department: any)=> department.id === values?.departmentname?.id )

        if (claimNumber.length >= 3 && !file) {
            setLoadingTree(true);

            const body = {
                ...(!values?.departmentname?.is_common && !isTempChecked && { division: values?.departmentname?.id }),
                file_number: claimNumber,
                folder_type: isTempChecked ? tempID : values?.fileType?.id // make sure this is an ID string
            };

            commonService
                .postService(`/folder/full-tree`, body)
                .then((res) => {
                    const rawTree = [res.data];

                    const convertedTreeData = convertToTreeData1(rawTree);
                    const filteredTree = filterTreeByPermissions(convertedTreeData);

                    if (!filteredTree.length) {
                        showInfo('No accessible documents/folders in this claim');
                        setTreeData([]);
                    } else {
                        const rootNode = filteredTree[0];
                        setRootId(rootNode?.key);
                        setTreeData(rootNode?.children || []);

                        if (selectedNode && firstTime) {
                            const pathKeys = findPathToNode([rootNode], selectedNode);
                            setSelectedFileNode(selectedNode);
                            setEnableInputs(true);
                            setFirstTime(false);

                            if (pathKeys) {
                                const expandedMap: any = {};
                                pathKeys.forEach((key: any) => {
                                    expandedMap[key] = true;
                                });
                                setExpandedKeys(expandedMap);
                            }
                        }
                    }
                })
                .catch((err) => {
                    // if (claimNumber.length >= 7) {
                    //     showError(err?.message || 'Failed to fetch full tree');
                    // }
                    setTreeData([]);
                })
                .finally(() => {
                    setLoadingTree(false);
                });
        }
    };

    const nodeTemplate = (node: any, options: any) => {
        // if (currentFolder.label === 'Temp' && node?.data?.entity_type === 'document') {
        //     setFreezeTree(false);
        // }

        let icon = 'pi-file-pdf';
        let formattedColor: string = 'text-yellow-600';
        // let iconClass: string = `pi ${icon} ${node.data?.is_duplicate ? 'text-red-500' : 'text-yellow-500'}`;
        let iconClass: string = `pi ${icon} text-red-400`;

        if (node?.data?.is_marked) {
            const markerColor = node?.data?.page_mark?.marker_color;
            formattedColor = markerColor?.startsWith('#') ? markerColor : `#${markerColor}`;
            iconClass = 'pi pi-circle-fill';
        }

        if (node.data.entity_type === 'folder') {
            icon = options.expanded ? 'pi-folder-open' : 'pi-folder';
            iconClass = `pi ${icon} text-yellow-500`;
        } else if (node?.data?.is_marked) {
            const markerColor = node?.data?.page_mark?.marker_color;
            formattedColor = markerColor?.startsWith('#') ? markerColor : `#${markerColor}`;
            iconClass = 'pi pi-circle-fill'; // Change file icon to circle-fill
        }
        let fullLabel: string;
        let labelParts: { text: string; style: React.CSSProperties }[] = [];
        if (node.data.page_number && !node?.data?.is_marked) {
            icon = 'pi-file';
            iconClass = `pi ${icon}`;
        }
        if (node.data.page_number) {
            const truncatedDisplayName = node?.label.length > 30 ? `${node?.label.substring(0, 30)}...` : node?.label;
            labelParts.push({ text: truncatedDisplayName, style: {} });
            fullLabel = node?.label;
        } else if (node.data.entity_type === 'folder') {
            const truncatedDisplayName = node?.label.length > 30 ? `${node?.label.substring(0, 30)}...` : node?.label;
            labelParts.push({ text: truncatedDisplayName, style: { fontWeight: 'bold', fontSize: '15px' } });
            fullLabel = node.label;
        } else {
            // labelParts.push({ text: node?.data?.display_folder_name, style: { fontWeight: 'bold' } });
            // fullLabel = node?.data?.display_folder_name;
            const truncatedDisplayName = node?.data?.display_folder_name?.length > 30 ? `${node?.data?.display_folder_name.substring(0, 30)}...` : node?.data?.display_folder_name;

            labelParts.push({ text: truncatedDisplayName, style: { fontWeight: 'bold' } });
            fullLabel = node?.data?.display_folder_name;
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder last modified date') && node?.data?.updated_at) {
            fullLabel += ` - ${convertDateFormat(node?.data?.updated_at)}`;
            labelParts.push({
                text: ` - ${convertDateFormat(node?.data?.updated_at)}`,
                style: {}
            });
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder type names') && node.data.folder_properties?.folder_type && fullLabel?.split('-')[0] !== 'File') {
            fullLabel += ` - ${node.data.folder_properties?.folder_type}`;
            labelParts.push({
                text: ` - ${node.data.folder_properties?.folder_type}`,
                style: {}
            });
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder description') && node.data.folder_properties?.folder_description) {
            fullLabel += ` - ${node?.data.folder_properties?.folder_description}`;
            labelParts.push({
                text: ` - ${node?.data.folder_properties?.folder_description}`,
                style: { fontWeight: 'bold' }
            });
        }

        const filePattern = /^File-\d+/;

        const hasFileLabel = labelParts.some((part) => filePattern.test(part.text));
        if (hasFileLabel) {
            labelParts.push({
                text: `icon`,
                style: {} // You can customize this style if needed
            });
        }

        if (
            node?.data?.entity_type === 'document' &&
            !node?.data?.page_number &&
            selectedDocumentOption?.includes('Date, Type Name, Type Description') &&
            node?.data?.created_at &&
            node?.data?.folder_properties?.document_type &&
            node?.data?.folder_properties?.document_description
        ) {
            labelParts.push({
                text: `- ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });

            labelParts.push({
                text: ` - ${node.data.folder_properties?.document_type}`,
                style: {}
            });

            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += `- ${convertDateFormat(node?.data?.created_at)} - ${node.data.folder_properties?.document_type} - ${node?.data.folder_properties?.document_description}`;
        }
        if (
            node?.data?.entity_type === 'document' &&
            !node?.data?.page_number &&
            selectedDocumentOption?.includes('Date, Type Name, Document Description') &&
            node?.data?.created_at &&
            node?.data?.folder_properties?.document_type &&
            node?.data?.folder_properties?.document_description
        ) {
            labelParts.push({
                text: `- ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });

            labelParts.push({
                text: ` - ${node.data.folder_properties?.document_type}`,
                style: {}
            });

            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += `- ${convertDateFormat(node?.data?.created_at)} - ${node.data.folder_properties?.document_type} - ${node?.data.folder_properties?.document_description}`;
        }
        if (node?.data?.entity_type === 'document' && !node?.data?.page_number && selectedDocumentOption?.includes('Date, Document Description') && node?.data?.created_at && node?.data?.folder_properties?.document_description) {
            labelParts.push({
                text: ` - ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });
            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += ` - ${convertDateFormat(node?.data?.created_at)} - ${node?.data.folder_properties?.document_description}`;
        }
        // if (currentFolder.label === 'Temp' && node?.data?.entity_type === 'document' && node?.data?.created_at) {
        //     labelParts.push({
        //         text: ` - ${convertDateFormat(node?.data?.created_at)}`,
        //         style: {}
        //     });
        //     fullLabel += ` - ${convertDateFormat(node?.data?.created_at)}`;
        // }
        const truncatedLabel = fullLabel?.length > 35 ? `${fullLabel?.substring(0, 30)}...` : fullLabel;

        // // Determine dynamic background color for the node
        // const isCut = cutMode && copyOrCutItems.has(node.key);
        // const isCopied = copyMode && copyOrCutItems.has(node.key);
        // const isSelected = selectedKey?.[node.key] ?? false;

        // const backgroundColor = isSelected
        //     ? isCut
        //         ? 'rgba(255, 165, 0, 0.2)' // Cut color
        //         : isCopied
        //         ? 'rgba(0, 255, 0, 0.2)' // Copied color
        //         : 'rgba(0, 73, 143, 0.12)' // Default selected color
        //     : 'transparent';
        const selected_key = selectedFileNode ? selectedFileNode : '';
        const backgroundColor = node.key === selected_key ? '#B0C4DE' : 'transparent';

        const handleFileInfoDetails = () => {
            if (node?.data?.reason && Object.keys(node.data.reason).length > 0) {
                // setShowInfoDialog(true);
                let fileInfoData: any = {};
                fileInfoData = node?.data?.reason;
                fileInfoData.created_at = node?.data?.created_at;
                fileInfoData.temp_id = node?.data?.temp_id;
                fileInfoData.loss_type = node?.data?.loss_type;
                fileInfoData.claimant = node?.data?.sub_claimant_name;
                // setFileInfoData(fileInfoData);
            }
        };

        return (
            <div
                className="flex items-center w-full h-full"
                style={{
                    backgroundColor, // Unified background color for toggler and content
                    borderRadius: '5px', // Rounded corners
                    padding: '0.5rem', // Spacing within the container
                    cursor: 'pointer'
                }}
            >
                <span className={`p-treenode-content flex align-items-center gap-2 py-2 w-full text-black-500`} title={fullLabel}>
                    <i className={iconClass} style={{ color: node?.data?.is_marked ? formattedColor : '#facc15' }}></i>
                    <p>{fullLabel}</p>
                </span>
            </div>
        );
    };

    const findNodeByKey = (key: string, nodes: any[]): any | null => {
        for (const node of nodes) {
            if (node.key === key) {
                return node; // Return the node if the key matches
            }
            if (node.children) {
                const found = findNodeByKey(key, node.children); // Search in children
                if (found) {
                    return found; // Return the found node
                }
            }
        }
        return null; // Return null if no node matches the key
    };
    // const handleStatusBlock = (e: any) => {
    //     setSelectStatus(e?.target?.value?.id);
    //     if (e?.target?.value?.id === '6cee78db-2a68-11f0-a13b-7412b39519e3') {
    //         setUpdateValue('assignedname', null);
    //         setUpdateValue('teamName', null);
    //         setSelectedAssignee(null);
    //     }
    //     handleChange(e);
    // };
    useEffect(() => {
        if (values?.fileType?.id) {
            getDepartmentNameList(values?.fileType?.id);
        }
    }, [values?.fileType]);

    useEffect(() => {
        if (values?.statusList?.name === 'Unassigned') {
            setUpdateValue('assignedname', null);
            setUpdateValue('teamName', null);
            setUpdateValue('assigned_type', null);
            setAssignedType(null);
        } else if (values?.statusList?.name !== 'Unassigned' && values?.statusList?.id) {
            if (!isAdminDepartment || typeof isAdminDepartment === 'undefined') {
                setUpdateValue('assigned_type', { name: 'Department', id: 'teams' });
                setAssignedType('Department');
            }
        }
        setSelectStatus(values?.statusList);
    }, [values?.statusList]);
    // useEffect(() => {
    //     commonService
    //         .getServices(`/groups/user/${userId}`)
    //         .then((res) => {
    //             const groups = res?.data || [];

    //             const combinedPermissions = groups
    //                 .flatMap((group: any) => group.roles || [])
    //                 .flatMap((role: any) => role.permissions || [])
    //                 .reduce((unique: any[], permission: any) => {
    //                     if (!unique.some((p: any) => p.id === permission.id)) {
    //                         unique.push(permission);
    //                     }
    //                     return unique;
    //                 }, []);

    //             setFolderPermissions(combinedPermissions);
    //             setPermissionsLoaded(true);
    //         })
    //         .catch((err) => {
    //             showError(err?.message);
    //         });
    // }, []);

    // const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    //     if (e.key === 'Enter') {
    //         getTaskName(taskNameOnchange, values?.departmentname?.id);
    //         setUpdateValue('taskDescription', taskNameOnchange?.description ?? '');
    //         setUpdateValue('taskname', taskNameOnchange);
    //     }
    // };

    // const handleAutocomplete = (e: AutoCompleteChangeEvent) => {
    //     setTaskNameOnchange(e.value); // can be object (selected) or string (typed)
    //     setInputValue(typeof e.value === 'string' ? e.value : e.value?.name || '');
    //     setUpdateValue('taskname', e.value);
    // };

    const handleTaskNameSearch = (e: { query: string }) => {
        if (values?.departmentname?.id) {
            getTaskName(e.query, values.departmentname.id);
        }
    };

    const handleFocus = () => {
        setShowTaskDropdown(true);
        handleTaskNameSearch({ query: '' });
    };

    const handleAutocomplete = (e: AutoCompleteChangeEvent) => {
        setTaskNameOnchange(e.value);
        setInputValue(typeof e.value === 'string' ? e.value : e.value?.name || '');
        setUpdateValue('taskname', e.value);
        setDisableTaskDescription(false);
        setUpdateValue('taskDescription', '');
    };

    const handleTaskSelect = (task: any) => {
        setTaskNameOnchange(task);
        setUpdateValue('taskDescription', task?.description ?? '');
        setUpdateValue('taskname', task);
        setShowTaskDropdown(false);
        setDisableTaskDescription(true);
    };

    const handleBlur = () => {
        // Delay hiding to allow click event to register
        setTimeout(() => {
            setShowTaskDropdown(false);
        }, 150);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTreeData([]);
        // setExpandedKeys(null);
        handleChange(e); // Update form values

        const value = e.target.value;

        if (fetchTimeout.current) {
            clearTimeout(fetchTimeout.current);
        }

        fetchTimeout.current = setTimeout(() => {
            // fetchFullTree(value); // Call after delay
        }, 500); // 500ms debounce delay
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            if (values?.claimNumber) {
                checkValidCliamNumber();
            }
        }, 1000); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear timeout if value changes before timeout completes
        };
    }, [values?.claimNumber]);

    const checkValidCliamNumber = async () => {
        if (!values?.claimNumber?.trim()) {
            return;
        }

        try {
            const response = await commonService?.postService('/folder/check-file-number', {
                file_number: values?.claimNumber,
                folder_type: isTempChecked ? tempID : values?.fileType?.id
            });
            setIsDepartmentEnable(false);
        } catch (error: any) {
            showError(error?.message);
            setIsDepartmentEnable(true);
        }
    };

    useEffect(() => {
        if (permissionsLoaded && selected_doc_id) {
            setUpdateValue('claimNumber', taskdetails?.file_number);
            if (taskdetails?.division) {
                setUpdateValue('departmentname', { name: taskdetails?.division?.division_name, id: taskdetails?.division?.id, is_common: taskdetails?.division?.is_common });
                getDepartmentUser(taskdetails?.division?.id);
            } else {
                fetchFullTree(taskdetails?.file_number ? taskdetails?.file_number : values?.claimNumber, selected_doc_id);
            }
        }
    }, [taskdetails, permissionsLoaded]);

    const resetFormFields = () => {
        setTreeData([]);
        dispatch(setFolderDetails(null));
        dispatch(setTaskDetails(null));
        setUpdateValue('claimNumber', '');
        setSelectedFileNode(null);
        setUpdateValue('departmentname', null);
        setUpdateValue('stepName', null);
        setTaskNameOnchange(null);
        setSelectedWatchers([]);
        setSelectedTasks([]);
        setSelectedAssignee(null);
        setUpdateValue('taskDescription', '');
        setUpdateValue('prioritylist', null);
        setUpdateValue('statusList', null);
        setUpdateValue('assigned_type', null);
        setUpdateValue('endDate', null);
        setSelectedAssignee(null);
    };

    const resetFormFieldsforDept = () => {
        //   setTreeData([]);
        //   dispatch(setFolderDetails(null));
        //   dispatch(setTaskDetails(null));
        //   setUpdateValue('claimNumber', '');
        //   setSelectedFileNode('');
        //   setUpdateValue('departmentname', null);
        setUpdateValue('stepName', null);
        setTaskNameOnchange(null);
        setSelectedWatchers([]);
        setSelectedTasks([]);
        setSelectedAssignee(null);
        setUpdateValue('taskDescription', '');
        setUpdateValue('prioritylist', null);
        setUpdateValue('statusList', null);
        setUpdateValue('assigned_type', null);
        setUpdateValue('endDate', null);
        setSelectedAssignee(null);
        setAssignedType(null);
    };
    const tempHandleCheckbox = (e: any) => {
        setIsTempChecked(e.checked);
        setUpdateValue('claimNumber', '');
        setUpdateValue('fileType', null);
        setTreeData([]);
        setSelectedFileNode(null);
        setExpandedKeys(null);
        resetFormFields();
    };

    const getDepartmentUser = async (departmentId: any) => {
        try {
            const response = await commonService.getServices(`/division/${departmentId}`);

            const isAdminId: any = response?.data?.accounts.find((item: any) => {
                return item?.account?.id === userDetails?.id;
            });
            setIsAdminDepartment(isAdminId ? true : false);
            // if (!isAdminId?.is_admin || isAdminId?.isnull_admin === 'undefined') {
            //     // setUpdateValue('assigned_type', { name: 'Department', id: 'teams' });
            //     setAssignedType('Department');
            // }
        } catch (error: any) {}
    };

    return (
        <>
            <Button label={`Back to ${routeMytask?.isCreatingMyTask ? 'My Task' : routeMytask?.isCreatingAllTask ? 'All Task' : 'Document'} `} link icon="pi pi-arrow-left" onClick={() => router.back()} style={{ marginBottom: '1rem' }} />
            <div className=" w-full bg-white p-3 px-5">
                <h3 className="flex align-items-center gap-2">
                    <span>Create Task</span>
                </h3>
                <Divider />
                <Toast ref={toast} key="Task Toast"></Toast>

                {/* {viewvisible && <TaskDescriptionDialog viewvisible={viewvisible} setViewvisible={setViewvisible} departmentId={values?.departmentname?.id} getTaskNameRefresh={getTaskName} />} */}
                {isloading && <Loader />}
                <div className="w-full">
                    {/* {!showTaskNote ? ( */}
                    <form
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault(); // prevents form submission via Enter key
                            }
                        }}
                    >
                        {!showRightSide && (
                            <div className="flex flex-row">
                                <div className="flex flex-column">
                                    <div className="flex flex-row">
                                        <div className="grid p-fluid formgrid ">
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="department" className="text-900 font-semibold">
                                                    Flow <span className="text-red-500">*</span>
                                                </label>

                                                <Dropdown
                                                    id="department"
                                                    value={values?.department}
                                                    onChange={handleChange}
                                                    options={departmentoptions}
                                                    optionLabel="name"
                                                    // optionValue="id"
                                                    placeholder="Flow"
                                                    className="w-full "
                                                    name="department"
                                                    disabled={true} // Disable the dropdown
                                                />
                                                {errors.department && <p className="text-red-500">{errors.department}</p>}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                    {' '}
                                                    <label htmlFor="filetype" className="text-900 font-semibold">
                                                        File Type <span className="text-red-500">*</span>
                                                    </label>
                                                    <div style={{ display: 'flex', gap: '4px' }}>
                                                        <Checkbox inputId="Temp" name="Temp" value="Temp" onChange={tempHandleCheckbox} checked={isTempChecked} disabled={isTempTrue || selected_doc_id} />
                                                        <label htmlFor="Temp" className="text-900 font-semibold">
                                                            Temp
                                                        </label>
                                                    </div>
                                                </div>

                                                <Dropdown
                                                    id="filetype"
                                                    value={values?.fileType}
                                                    onChange={(e) => {
                                                        handleChange(e);
                                                        if (isTempTrue) {
                                                            return;
                                                        }
                                                        setTreeData([]);
                                                        dispatch(setFolderDetails(null));
                                                        dispatch(setTaskDetails(null));
                                                        setUpdateValue('claimNumber', '');
                                                        setSelectedFileNode(null);
                                                        setUpdateValue('departmentname', null);
                                                        resetFormFields();
                                                    }}
                                                    options={FileTypeoptions}
                                                    optionLabel="name"
                                                    placeholder="File Type"
                                                    className="w-full "
                                                    name="fileType"
                                                    filter
                                                    disabled={selected_doc_id && !isTempChecked}
                                                />
                                                {/* <Dropdown
                                                id="department"
                                                value={values?.department}
                                                onChange={handleChange}
                                                options={FileTypeoptions}
                                                optionLabel="name"
                                                optionValue="id"
                                                placeholder="Flow"
                                                className="w-full"
                                                name="department"
                                                virtualScrollerOptions={{
                                                    itemSize: 42,
                                                    lazy: true,
                                                    onLazyLoad: handleLazyLoad,
                                                    delay: 200,
                                                    showLoader: loadingScroll
                                                }}
                                                onFilter={(e: any) => {
                                                    if (e?.filter.length > 1) {
                                                        getFileType(1, e?.filter);
                                                    } else {
                                                        getFileType(1, '');
                                                    }
                                                }}
                                                filter
                                                showClear
                                            />
                                            {errors.department && <p className="text-red-500">{errors.department}</p>} */}

                                                {errors.fileType && <p className="text-red-500">{errors.fileType}</p>}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="claimNumber" className="text-900 font-semibold">
                                                    File Number
                                                    <span className="text-red-500"> *</span>
                                                </label>
                                                <InputText
                                                    id="claimNumber"
                                                    type="text"
                                                    placeholder="Claim/File Number/Temp"
                                                    value={taskdetails?.file_number ? taskdetails?.file_number : values?.claimNumber}
                                                    onChange={(e) => {
                                                        handleInputChange(e);
                                                        dispatch(setTaskDetails(null));
                                                        setUpdateValue('departmentname', null);
                                                        setTreeData([]);
                                                        resetFormFieldsforDept();
                                                    }}
                                                    disabled={!values?.fileType || selected_doc_id}
                                                    name="claimNumber"
                                                    maxLength={20}
                                                />
                                                {errors?.claimNumber && <p className="text-red-500">{errors.claimNumber}</p>}
                                            </div>

                                            <div className="col-6 field mt-0">
                                                {' '}
                                                <label htmlFor="filetype" className="text-900 font-semibold">
                                                    Department <span className="text-red-500">*</span>
                                                </label>
                                                <Dropdown
                                                    id="departmentname"
                                                    value={values?.departmentname}
                                                    onChange={(e: any) => {
                                                        handleChange(e);
                                                        getTaskName('', e?.value?.id);
                                                        setTaskNameOnchange(null);
                                                        setUpdateValue('stepName', null);
                                                        resetFormFieldsforDept();
                                                        setEnableInputs(false);
                                                        if (isTempTrue && tempDeptChangeCount !== 0) {
                                                            setTreeData([]);
                                                            setExpandedKeys(null);
                                                            setSelectedFileNode(null);
                                                        } else if (!isTempTrue) {
                                                            setTreeData([]);
                                                            setExpandedKeys(null);
                                                            setSelectedFileNode(null);
                                                        } else if (isTempTrue && tempDeptChangeCount === 0) {
                                                            setTempDeptChangeCount(1);
                                                            setEnableInputs(true);
                                                        }

                                                        getDepartmentUser(e?.value?.id);
                                                    }}
                                                    options={departmentnameoptions}
                                                    optionLabel="name"
                                                    placeholder="Department"
                                                    className="w-full"
                                                    name="departmentname"
                                                    disabled={isDepartmentEnable || !values?.fileType || values?.claimNumber?.length < 4}
                                                    filter
                                                    onFilter={(event: any) => {
                                                        setdropDownDepartment(event?.filter);
                                                    }}
                                                    // disabled={disable ? true : false}
                                                />
                                                {errors.departmentname && <p className="text-red-500">{errors.departmentname}</p>}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="stepName" className="text-900 font-semibold">
                                                    Step <span className="text-red-500">*</span>
                                                </label>
                                                <Dropdown
                                                    id="stepName"
                                                    value={values?.stepName}
                                                    onChange={(e) => {
                                                        handleChange({ target: { name: 'stepName', value: e.value } });
                                                    }}
                                                    //                                                     if (filterRef.current) {
                                                    //   filterRef.current.value = '';
                                                    //   filterRef.current.dispatchEvent(new Event('input', { bubbles: true })); // Triggers re-filtering with empty value
                                                    // }

                                                    name="stepName"
                                                    options={steplist}
                                                    // disabled={!values?.departmentname?.id}
                                                    disabled={!enableInputs || !values?.departmentname?.id}
                                                    optionLabel="name"
                                                    placeholder="Step"
                                                    className="w-full"
                                                    filter
                                                    onFilter={(event: any) => {
                                                        setDropdownStep(event?.filter);
                                                    }}
                                                    // virtualScrollerOptions={{ itemSize: 38 }} // Adjust size as per your item height
                                                />
                                                {errors.stepName && <p className="text-red-500">{errors.stepName}</p>}
                                            </div>
                                            <div className="col-6 field">
                                                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                                                    <label htmlFor="taskname" className="text-900 font-semibold">
                                                        Task Name <span className="text-red-500">*</span>
                                                    </label>
                                                    {/* <Tooltip target=".add-icon" />
                                            <div
                                                className="add-icon"
                                                data-pr-tooltip="Add new item"
                                                style={{ visibility: !values?.departmentname ? 'hidden' : 'visible', paddingLeft: '5px', marginBottom: '8px', cursor: 'pointer' }}
                                                onClick={() => {
                                                    values?.fileType ? setViewvisible(true) : '';
                                                }}
                                            >
                                                <i className="pi pi-plus" />
                                            </div> */}
                                                </div>

                                                {/* <Dropdown
                                                id="taskname"
                                                value={values?.taskname}
                                                onChange={handleChange}
                                                options={tasknamelist}
                                                optionLabel="name"
                                                // optionValue="id"
                                                name="taskname"
                                                placeholder="Select a Task Name"
                                                className="w-full"
                                                filter
                                                disabled={!values?.departmentname}
                                            /> */}
                                                <div style={{ position: 'relative', marginTop: '0.4rem' }}>
                                                    <AutoComplete
                                                        field="name"
                                                        value={taskNameOnchange}
                                                        suggestions={tasknamelist}
                                                        completeMethod={handleTaskNameSearch}
                                                        onChange={handleAutocomplete}
                                                        onKeyDown={(e) => {
                                                            const inputEl = e.target as HTMLInputElement;

                                                            // Prevent space if inserting at the beginning
                                                            if (e.key === ' ' && inputEl.selectionStart === 0) {
                                                                e.preventDefault();
                                                            }
                                                        }}
                                                        onFocus={handleFocus}
                                                        onBlur={handleBlur}
                                                        placeholder="Search by task name"
                                                        disabled={!selectedFileNode || !values?.departmentname?.id}
                                                    />

                                                    {showTaskDropdown && (
                                                        <Card
                                                            className="no-padding-card"
                                                            style={{
                                                                position: 'absolute',
                                                                top: '87%',
                                                                left: '0px',
                                                                right: '0px',
                                                                zIndex: 1000,
                                                                // padding: '0',
                                                                marginTop: '4px',
                                                                background: '#fff',
                                                                maxHeight: '145px',
                                                                overflowY: 'auto',
                                                                border: '1px solid #ccc',
                                                                borderRadius: '5px'
                                                            }}
                                                        >
                                                            {tasknamelist && tasknamelist.length > 0 ? (
                                                                tasknamelist.map((task: any) => (
                                                                    <div
                                                                        key={task.id}
                                                                        style={{
                                                                            padding: '8px',
                                                                            // paddingTop: '1px',
                                                                            cursor: 'pointer',
                                                                            borderBottom: '1px solid #eee'
                                                                        }}
                                                                        onMouseDown={() => handleTaskSelect(task)}
                                                                    >
                                                                        {task.name}
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div
                                                                    style={{
                                                                        padding: '8px',
                                                                        color: '#999',
                                                                        textAlign: 'center'
                                                                    }}
                                                                >
                                                                    No records found
                                                                </div>
                                                            )}
                                                        </Card>
                                                    )}
                                                    {errors.taskname && <p className="text-red-500">{errors.taskname}</p>}
                                                </div>

                                                {/* <InputTextarea
                                                id="taskname"
                                                placeholder="Task Name"
                                                onChange={handleChange}
                                                rows={1}
                                                cols={30}
                                                // autoResize
                                                value={values?.taskname}
                                                name="taskname"
                                                // disabled={disable ? true : false}
                                                maxLength={100}
                                                style={{ resize: 'none' }}
                                            />

                                            {errors.taskname && <p className="text-red-500">{errors.taskname}</p>} */}
                                            </div>
                                            <div className="col-12 field">
                                                <label htmlFor="taskDescription" className="text-900 font-semibold">
                                                    Task Description <span className="text-red-500">*</span>
                                                </label>

                                                <InputTextarea
                                                    id="taskDescription"
                                                    placeholder="Task Description"
                                                    onChange={handleChange}
                                                    onKeyDown={(e) => {
                                                        const inputEl = e.target as HTMLInputElement;

                                                        // Prevent space if inserting at the beginning
                                                        if (e.key === ' ' && inputEl.selectionStart === 0) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                    rows={3}
                                                    cols={30}
                                                    // autoResize
                                                    value={values?.taskDescription}
                                                    name="taskDescription"
                                                    // disabled={disable ? true : false}
                                                    // disabled={!values?.departmentname?.id || disableTaskDescription}
                                                    disabled={!taskNameOnchange || disableTaskDescription}
                                                    maxLength={300}
                                                    style={{ resize: 'none' }}
                                                />
                                                {errors.taskDescription && <p className="text-red-500">{errors.taskDescription}</p>}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="prioritylist" className="text-900 font-semibold">
                                                    Priority <span className="text-red-500">*</span>
                                                </label>
                                                <Dropdown
                                                    id="prioritylist"
                                                    value={values?.prioritylist}
                                                    // onChange={(e: DropdownChangeEvent) => setPriorityList(e.value)}
                                                    onChange={handleChange}
                                                    options={PriorityOptions}
                                                    optionLabel="label"
                                                    optionValue="value"
                                                    placeholder="Priority"
                                                    className="w-full"
                                                    name="prioritylist"
                                                    // disabled={!values?.departmentname?.id}
                                                    disabled={!selectedFileNode || !values?.departmentname?.id}
                                                    // disabled={dialogConfig?.newTask ? false : true}
                                                />
                                                {errors.prioritylist && <p className="text-red-500">{errors.prioritylist}</p>}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="statusList" className="text-900 font-semibold">
                                                    Status <span className="text-red-500">*</span>
                                                </label>

                                                <Dropdown
                                                    id="statusList"
                                                    value={values?.statusList}
                                                    onChange={handleChange}
                                                    options={statusList}
                                                    optionLabel="name"
                                                    // optionValue="value"
                                                    placeholder="Status"
                                                    className="w-full "
                                                    name="statusList"
                                                    // disabled={!values?.departmentname?.id}
                                                    disabled={!values?.stepName?.id}
                                                    // disabled={disable ? true : false}
                                                />
                                                {errors.statusList && <p className="text-red-500">{errors.statusList}</p>}
                                            </div>

                                            <div className="col-6 field mt-0">
                                                <label htmlFor="watchers" className="text-900 font-semibold">
                                                    Watchers
                                                </label>
                                                <div className="multiselect-tooltip-watchers" data-tooltip-id="watchers-tooltip">
                                                    <MultiSelect
                                                        id="watchers"
                                                        value={selectedWatchers}
                                                        options={watcherOptions}
                                                        onChange={(e) => setSelectedWatchers(e.value)}
                                                        optionLabel="name"
                                                        optionValue="id"
                                                        placeholder="Watchers"
                                                        className="w-full"
                                                        maxSelectedLabels={1}
                                                        // disabled={!values?.departmentname?.id}
                                                        disabled={!selectedFileNode || !values?.departmentname?.id}
                                                        filter
                                                        filterBy="name"
                                                        onFilter={(event) => {
                                                            if (event?.filter?.length < 1) {
                                                                getWatchersList();
                                                            }
                                                            setDropdownWatchers(event?.filter);
                                                        }}
                                                    />
                                                </div>

                                                {/* <Tooltip target=".multiselect-tooltip-watchers" position="top" disabled={!values?.departmentname?.id}>
                                                    {selectedWatchers && selectedWatchers.length > 0 && watcherOptions && Array.isArray(watcherOptions) ? (
                                                        <div>
                                                            <strong>Watchers</strong>
                                                            <ul>
                                                                {selectedWatchers.map((taskId) => {
                                                                    const task = watcherOptions.find((option) => option.id === taskId);
                                                                    return <li key={taskId}>{task?.name || 'Unknown Task'}</li>;
                                                                })}
                                                            </ul>
                                                        </div>
                                                    ) : (
                                                        'No Watchers selected'
                                                    )}
                                                </Tooltip> */}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="linked_tasks" className="text-900 font-semibold">
                                                    Linked Task
                                                </label>
                                                <div className="multiselect-tooltip" data-tooltip-id="linked-tasks-tooltip">
                                                    {' '}
                                                    <MultiSelect
                                                        id="linked_tasks"
                                                        value={selectedTasks}
                                                        options={linkedTaskOptions}
                                                        onChange={(e) => setSelectedTasks(e.value)}
                                                        optionLabel="name"
                                                        optionValue="id"
                                                        placeholder="Select Linked Tasks"
                                                        className="w-full"
                                                        filterBy="name"
                                                        // disabled={!values?.departmentname?.id}
                                                        disabled={!selectedFileNode || !values?.departmentname?.id}
                                                        maxSelectedLabels={1}
                                                        filter
                                                        onFilter={(event) => {
                                                            if (event?.filter?.length < 1) {
                                                                getLinkedTaskList();
                                                            }
                                                            setDropdownLinkedList(event?.filter);
                                                        }}
                                                        itemTemplate={(option) => (
                                                            <div className="truncate-option" title={option.name}>
                                                                {option.name}
                                                            </div>
                                                        )}
                                                    />
                                                </div>

                                                {/* <Tooltip target=".multiselect-tooltip" position="top" disabled={!values?.departmentname?.id}>
                                                    {selectedTasks && selectedTasks.length > 0 && linkedTaskOptions && Array.isArray(linkedTaskOptions) ? (
                                                        <div>
                                                            <strong>Linked Tasks</strong>
                                                            <ul>
                                                                {selectedTasks.map((taskId) => {
                                                                    const task = linkedTaskOptions.find((option) => option.id === taskId);
                                                                    return <li key={taskId}>{task?.name || 'Unknown Task'}</li>;
                                                                })}
                                                            </ul>
                                                        </div>
                                                    ) : (
                                                        'No linked tasks selected'
                                                    )}
                                                </Tooltip> */}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="fromUser" className="text-900 font-semibold">
                                                    From User <span className="text-red-500">*</span>
                                                </label>
                                                <InputText id="fromUser" type="text" onChange={handleChange} placeholder="From" value={userDetails?.account_name || ''} disabled />
                                            </div>

                                            <div className="col-6 field mt-0">
                                                {/* Assignment Type Selector */}
                                                <div className="field">
                                                    <label className="text-900 font-semibold">Assigned Type {values?.statusList?.id !== '6cee78db-2a68-11f0-a13b-7412b39519e3' && <span className="text-red-500">*</span>}</label>

                                                    {/* <Dropdown
                                                value={assignmentType}
                                                options={['User', 'Teams']}
                                                onChange={(e) => {
                                                    const type = e.value;
                                                    setAssignmentType(type);
                                                    setAssignmentOptions(type === 'User' ? assigneList : teamList);
                                                    setSelectedAssignee(null); // reset selection
                                                    setUpdateValue('assigned_type', type); // optional backend value
                                                    setUpdateValue('teamName', null);
                                                    setUpdateValue('assignedname', null);
                                                }}
                                                placeholder="Select Assignment Type"
                                                className="w-full md:w-[70%]"
                                                disabled={!values?.fileType}
                                            /> */}
                                                    <Dropdown
                                                        value={values?.assigned_type}
                                                        options={Assignedtypeoptions}
                                                        optionLabel="name"
                                                        name="assigned_type"
                                                        onChange={(e: any) => {
                                                            handleChange(e);
                                                            setAssignedType(e?.value?.name);
                                                            setUpdateValue('assignedname', null);
                                                            setSelectedAssignee(null);
                                                        }}
                                                        placeholder="Select Assignment Type"
                                                        className="w-full md:w-[70%]"
                                                        disabled={!values?.statusList || !values?.departmentname?.id || values?.statusList?.name === 'Unassigned' || !isAdminDepartment || !selectedFileNode}
                                                    />
                                                    {(errors.assigned_type || values?.statusList?.name !== 'Unassigned') && <p className="text-red-500">{errors.assigned_type}</p>}
                                                </div>
                                            </div>
                                            <div className="col-6 field mt-0">
                                                {/* User Dropdown */}
                                                <div>
                                                    <label htmlFor="assignedTo" className="text-900 font-semibold">
                                                        Assigned To{values?.statusList?.name !== 'Unassigned' && values?.assigned_type?.name === 'User' && <span className="text-red-500">*</span>}
                                                    </label>
                                                    <Dropdown
                                                        value={values?.assigned_type?.name === 'User' ? selectedAssignee : null}
                                                        options={assigneList}
                                                        optionLabel="name"
                                                        onChange={(e) => {
                                                            setSelectedAssignee(e.value);
                                                            setSelectedOption(e.value);
                                                            setUpdateValue('assignedname', e);
                                                        }}
                                                        filter
                                                        filterBy="name"
                                                        onFilter={(event) => {
                                                            setDropdownUser(event?.filter);
                                                        }}
                                                        placeholder="Select a User"
                                                        className="w-full md:w-[70%] mt-2"
                                                        disabled={!values?.departmentname?.id || values?.assigned_type?.name !== 'User' || !selectedFileNode}
                                                    />
                                                    {(errors.assignedname || values?.statusList?.name !== 'Unassigned') && <p className="text-red-500">{errors.assignedname}</p>}
                                                </div>
                                            </div>
                                            {/* <div className="col-6 field mt-0">
                                      
                                        <div style={{ position: 'relative' }}>
                                            <label className="text-900 font-semibold">Team{values?.statusList?.name !== 'Unassigned' && <span className="text-red-500">*</span>}</label>
                                            <Dropdown
                                                value={values?.assigned_type?.name === 'Teams' ? selectedAssignee : null}
                                                options={teamList}
                                                optionLabel="name"
                                                onChange={(e) => {
                                                    if (values?.assigned_type?.name === 'Teams') {
                                                        setSelectedAssignee(e.value);
                                                        setUserOrTeam(e.value?.user);
                                                        setSelectedOption(e.value);
                                                        setUpdateValue('teamName', e);
                                                        setUpdateValue('assignedname', null);
                                                    }
                                                }}
                                                placeholder="Select a Team"
                                                className="w-full md:w-[70%]"
                                                filter
                                                onFilter={(event) => {
                                                    setDropdownTeams(event?.filter);
                                                }}
                                                disabled={values?.assigned_type?.name !== 'Teams'}
                                            />
                                        </div>

                                     
                                        {errors.assigneeValidation && <p className="text-red-500">{errors.assigneeValidation}</p>}
                                    </div> */}

                                            {/* Cascading code is commented due to flow change */}

                                            {/* <div className="col-6 field mt-0">
                                            <div className="field" style={{ position: 'relative' }}>
                                                <label htmlFor="cs-city" className="text-900 font-semibold">
                                                    Assigned To <span className="text-red-500">*</span>
                                                </label>

                                                <CascadeSelect
                                                    id="assignedname"
                                                    inputId="cs-city"
                                                    value={selectedOption}
                                                    onChange={(e: CascadeSelectChangeEvent) => {
                                                        setUserOrTeam(e?.value?.user);
                                                        setSelectedOption(e.value);
                                                        setUpdateValue('assignedname', e?.value?.id);
                                                    }}
                                                    options={teamUser}
                                                    optionLabel="name"
                                                    optionGroupLabel="name"
                                                    optionGroupChildren={['list']}
                                                    className="w-full md:w-[70%]"
                                                    breakpoint="747px"
                                                    style={{ minWidth: '20.5rem' }}
                                                    placeholder="Assigned To"
                                                />
                                                {errors.assignedname && <p className="text-red-500">{errors.assignedname}</p>}
                                            </div>
                                        </div> */}

                                            {/* <label htmlFor="assigned_to" className="text-900 font-semibold">
                                                Assigned To <span className="text-red-500">*</span>
                                            </label>

                                            <Dropdown
                                                id="assignedname"
                                                value={values?.assignedname}
                                                name="assignedname"
                                                onChange={handleChange}
                                                options={assigneList}
                                                optionLabel="name"
                                                optionValue="id"
                                                placeholder="Assigned To"
                                                className="w-full "
                                                filter
                                                // disabled={disable ? true : false}
                                            />
                                        
                                        </div>
                                        <div className="col-6 field mt-0">
                                        
                                            {/* <Calendar
                                                dateFormat="mm-dd-yy"
                                                showTime={false}
                                                inputId="dateInitiated"
                                                placeholder="Start Date"
                                                value={values?.dateInitiated ? new Date() : null}
                                                // value={values?.task?.startDate ? new Date(task.startDate) : new Date()}
                                                onChange={handleChange}
                                                name="dateInitiated"
                                                readOnlyInput
                                            ></Calendar> */}
                                            {/* <div className="col-6 field mt-0">
                                                <label htmlFor="startDate" className="text-900 font-semibold">
                                                    Date initiated <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    id="startDate"
                                                    value={currentDate}
                                                    placeholder=" Date initiated"
                                                    name="dateInitiated"
                                                    disabled // Makes it non-editable
                                                />
                                                {errors.dateInitiated && <p className="text-red-500">{errors.dateInitiated}</p>}
                                            </div> */}
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="endDate" className="text-900 font-semibold">
                                                    Due Date <span className="text-red-500">*</span>
                                                </label>
                                                <Calendar
                                                    dateFormat="mm-dd-yy"
                                                    showTime={false}
                                                    inputId="endDate"
                                                    placeholder="Due Date"
                                                    value={values?.endDate}
                                                    minDate={new Date()}
                                                    // onChange={handleChange}
                                                    onChange={handleChange}
                                                    name="endDate"
                                                    // disabled={!values?.departmentname?.id}
                                                    disabled={!selectedFileNode || !values?.departmentname?.id}
                                                ></Calendar>
                                                {errors?.endDate && <p className="text-red-500">{errors?.endDate}</p>}
                                            </div>
                                            {values?.assigned_type?.name === 'Department' && <p className="text-blue-500">* If assigned type is Department then the task will be assigned to users based on round robin</p>}
                                        </div>
                                    </div>
                                </div>
                                {!file && (
                                    <div className="ml-6" style={{ width: '150vw', height: '65vh' }}>
                                        <h5>Select Document</h5>
                                        <div className="w-full h-full surface-100 overflow-auto">
                                            <Tree
                                                value={treeData}
                                                nodeTemplate={nodeTemplate}
                                                selectionMode="single"
                                                expandedKeys={expandedKeys}
                                                onToggle={(e) => setExpandedKeys(e.value)}
                                                style={{ backgroundColor: 'transparent', border: 'none' }}
                                                onSelectionChange={(e) => {
                                                    const newSelection: any = {
                                                        ...(typeof e.value === 'object' ? e.value : { [e.value]: true })
                                                    };
                                                    const node = findNodeByKey(Object.keys(newSelection)[0], treeData);
                                                    if (node.data.entity_type === 'document') {
                                                        setSelectedFileNode(Object.keys(newSelection)[0]);
                                                        setEnableInputs(true);
                                                    }
                                                }}
                                            />
                                            {loadingTree && (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        height: '100px'
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            width: '30px',
                                                            height: '30px',
                                                            border: '4px solid #ccc',
                                                            borderTop: '4px solid #007bff',
                                                            borderRadius: '50%',
                                                            animation: 'spin 1s linear infinite'
                                                        }}
                                                    />
                                                    <style>
                                                        {`
                                                        @keyframes spin {
                                                        0% { transform: rotate(0deg); }
                                                        100% { transform: rotate(360deg); }
                                                        }
                                                        `}
                                                    </style>
                                                    <span style={{ textAlign: 'center', marginTop: '2px', marginLeft: '3px' }}>Loading, please wait...</span>
                                                </div>
                                            )}
                                            {treeData?.length === 0 && !loadingTree && (
                                                <div className="flex align-content-center justify-content-center text-gray-500">
                                                    <i className="pi pi-database text-4xl mb-2"></i>
                                                    <p className="text-lg font-semibold ml-2 mt-1">No Data</p>
                                                </div>
                                            )}
                                            {/* <p className='text-red-200'>No Data</p> */}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="flex justify-content-end gap-4 mt-2">
                            <Button type="submit" className="p-button p-component p-button-primary" onClick={handleSubmit}>
                                Submit
                            </Button>
                        </div>
                    </form>
                    {/* ) : (
                <CreateTaskNote taskId={createdTaskId || ''} setShowRightSide={setShowRightSide} setShowTaskNote={setShowTaskNote} showRightSide={showRightSide} setShowTask={setShowTask} watcherOptions={watcherOptions} />
            )} */}
                </div>
            </div>
        </>
    );
}

export default CreateTask;
