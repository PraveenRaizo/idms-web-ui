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
import { editTaskSaveValidation1, editTaskSaveValidationUnassgined } from '@/app/hooks/validateRules';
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
import convertDateFormat, { convertOnlyDateFormat } from '@/app/(main)/utilities/DateConverter';
import { useRouter } from 'next/navigation';
import TaskDescriptionDialog from '../tasklist/TaskDescriptionDialog';
import { debounce } from '@/app/helpers/debounce';
import { setFolderDetails, setTaskDetails } from '@/store/slices/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import { resetTaskRoutingState } from '@/store/slices/task.route.slice';
import { Console } from 'console';
import { Checkbox } from 'primereact/checkbox';
import { tempID } from '@/utils/tempId';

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

function EditTask(props: any) {
    const fetchTimeout = useRef<NodeJS.Timeout | null>(null);
    const [disableTaskDescription, setDisableTaskDescription] = useState<boolean>(true);
    const [showTaskDropdown, setShowTaskDropdown] = useState(false);
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [linkedTaskOptions, setLinkedTaskOptions] = useState<any>();
    const [selectedFileNode, setSelectedFileNode] = useState<any>();
    const [expandedKeys, setExpandedKeys] = useState<any>({});
    const [rootId, setRootId] = useState<string>('');
    const [task, setTask] = useState<any>(null);
    const [treeData, setTreeData] = useState<any>([]);
    // const [showTask, setShowTask] = useState(false);
    const [nodeDetails, setNodeDetails] = useState([]);
    const [showRightSide, setShowRightSide] = useState(false);
    const [isTaskSaved, setIsTaskSaved] = useState(false);
    const toast = useRef<Toast | null>(null);
    const [departmentoptions, setDepartmentOptions] = useState<any>([]);
    const [FileTypeoptions, setFileTypeOptions] = useState<any>([]);
    const [loadingScroll, setLoadingScroll] = useState(false);
    const [tasknamelist, setTaskNameList] = useState<any>();
    const [assignedType, setAssignedType] = useState<any>(null);
    const [isloading, setisLoading] = useState<any>(false);
    const [currentStep, setCurrentStep] = useState(1);
    // let [taskResponse, setTaskResponse] = useState<any>(null);
    const [selectedWatchers, setSelectedWatchers] = useState([]);
    const [createdDate, setCreatedDate] = useState<string>('');
    const [title, setTitle] = useState('');
    const [steplist, setStepList] = useState<any>();
    const [assigneList, setAssigneList] = useState<any>([]);
    const [teamList, setTeamList] = useState<any>();
    const [createdTaskId, setCreatedTaskId] = useState(null);
    const [disable, setDisable] = useState(false);
    const [isTempChecked, setIsTempChecked] = useState<boolean>(false);
    const [statusList, setStatusList] = useState<any>();

    const [departmentnameoptions, setDepartmentNameOptions] = useState<any>();
    const [selectedOption, setSelectedOption] = useState<any>(null);
    const [userOrTeam, setUserOrTeam] = useState('');
    const [selectedTasks, setSelectedTasks] = useState([]); // 'Form5' selected by default
    const [loadingTree, setLoadingTree] = useState(false);
    const [dropdownLinkedList, setDropdownLinkedList] = useState<string>('');
    const [dropdownWatchers, setDropdownWatchers] = useState<string>('');
    const [enititysettingId, setenititysettingId] = useState<string>('');
    const [dateInitiated, setInitiatedDate] = useState<string>('');
    const [taskNameOnchange, setTaskNameOnchange] = useState<any | null>(null);
    const router = useRouter();
    const dispatch = useDispatch();
    // const [FileTypeoptions, setFileTypeOptions] = useState<any[]>([]);
    const [totalFileTypes, setTotalFileTypes] = useState(0);
    // const { addTask, editTask, closeDialog, dialogConfig, selectedTask, members } = useContext(TaskContext);
    const clickedTask = useSelector((state: any) => state);
    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);
    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');
    const [teamUser, setTeamUser] = useState<any[]>([]);
    const [dropdownUser, setDropdownUser] = useState<any>();
    const [dropdownTeams, setDropdownTeams] = useState<string>('');
    const [dropdownstep, setDropdownStep] = useState<string>();
    const [assignmentType, setAssignmentType] = useState<string>(''); // 'User' or 'Teams'
    const [assignmentOptions, setAssignmentOptions] = useState<any[]>([]);
    const [selectedAssignee, setSelectedAssignee] = useState<any>(null);
    const [selectStatus, setSelectStatus] = useState<any>('');
    // const [folderPermissions, setFolderPermissions] = useState([]);
    const folderPermissions = useAppSelector((state: any) => state?.user?.folderFilePermissions);
    const permissionsLoaded = true;
    const [inputValue, setInputValue] = useState<string>(''); // track input for Enter
    const userId = useAppSelector((state: any) => state?.user?.userdata?.id);
    // const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const [taskDataDetails, setTaskDataDetails] = useState<any>([]);
    const [isAdminDepartment, setIsAdminDepartment] = useState<boolean>(true);

    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };
    const routeMytask = useSelector((state: any) => state.taskRoute);

    useEffect(() => {
        setisLoading(true);
    }, []);

    useEffect(() => {
        return () => {
            dispatch(resetTaskRoutingState());
        };
    }, []);

    const Assignedtypeoptions = [
        { name: 'User', id: 'users' },
        { name: 'Department', id: 'teams' }
    ];

    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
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

    useEffect(() => {
        const timer = setTimeout(() => {
            if (dropdownstep) {
                getStepList(values?.departmentname?.id);
            }
            if (dropdownTeams?.length < 1) {
                getStepList(values?.departmentname?.id);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [dropdownstep]);

    const PriorityOptions = [
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 },
        { label: '4', value: 4 },
        { label: '5', value: 5 }
    ];

    const departmentDefault = [
        {
            name: 'ATIC',
            id: '344debed-15fc-43a4-bbd6-27e0cbbfcdd7'
        },
        {
            name: 'ATRMS',
            id: '38fda5d0-05e9-4f95-afd5-73a8a919bfb1'
        },
        {
            name: 'Legal',
            id: '7b107ef1-bc34-4633-abfa-850d675d3e7f'
        }
    ];
    // const Priority: string[] = ['High', 'Medium', 'Low', 'Least'];

    const file = props?.file;
    const { setShowTask } = props;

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

    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const taskdetails = useAppSelector((state: any) => state?.user?.taskdetails);
    const currentFolderDetails = useAppSelector((state: any) => state?.user?.currentfolder);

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

        // setisLoading(true);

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
                // setisLoading(false);
            })
            .catch((err) => {
                console.error(err);
            });
        // .finally(() => {
        //     setisLoading(false);
        // });
    };

    // const getGroups = () => {
    //     // setisLoading(true);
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
    //             // setisLoading(false);
    //         })
    //         .catch((err) => {
    //             showError(err?.message);
    //             // setisLoading(false);
    //         });
    // };

    const getDepartmentNameList = (id: any) => {
        const params = {
            per_page: 50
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
                // setisLoading(false);
            })
            .catch((err) => {
                // setisLoading(false);
            });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const handleTaskSave = () => {
        if (selectStatus?.name !== 'Unassigned' && assignedType !== 'Department' && !values?.assignedname?.id) {
            return;
        }

        setisLoading(true);
        const selected_key = selectedFileNode;
        if (!file && !selected_key) {
            showError('Please select a document to create the task');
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
            ...(assignedType && { assigned_type: assignedType }),
            step: values?.stepName?.id || '',
            due_date: formatDate(values?.endDate),
            priority: values?.prioritylist || '',
            status: values?.statusList?.id || '',
            ...(values?.assignedname?.id !== undefined && { assigned_to: values?.assignedname?.id }),
            department: values?.department?.id || '',
            watchersId: selectedWatchers,
            linked_task_ids: selectedTasks,
            division: values?.departmentname?.id || '',
            file_type: values?.fileType?.id || ''
        };

        // console.log('testing1234', body, errors);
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

        const apiCall = commonService.patchService(`/task/${clickedTask?.viewtask?.clickedTask}`, body);

        apiCall
            .then((res) => {
                showSuccess(res?.message);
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
                setisLoading(false);
            })
            .catch((err) => {
                setisLoading(false);
                showError(err?.message);
            });
    };
    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(initialValue, handleTaskSave, selectStatus?.name === 'Unassigned' ? editTaskSaveValidationUnassgined : editTaskSaveValidation1);
    // console.log('values', selectStatus?.name === 'Unassigned' || assignedType === 'Department' ? "true" : "false");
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
            year: '2-digit'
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
        // setisLoading(true);

        commonService
            // .postService(`/status/list-all`, {})
            .postService(`/status/task-status`, { task: clickedTask?.viewtask?.clickedTask })
            .then((res: any) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.name,
                        id: item?.id
                    };
                });
                setStatusList(result);
                // setisLoading(false);
            })
            .catch((err) => {
                // setisLoading(false);
                console.error(err);
            });
    };

    useEffect(() => {
        getAssigneList();
    }, [assignedType]);

    useEffect(() => {
        if (treeData && selectedFileNode && values?.stepName?.id) {
            // setSelectedAssignee(null);
            // setUpdateValue('assignedname', null);
            // setAssignedType(null);
            // setUpdateValue('assigned_type', null);
            getAssigneList();
        }
    }, [treeData, selectedFileNode, values?.stepName?.id]);

    const getAssigneList = () => {
        // setisLoading(true);

        const node = findNodeByKey(selectedFileNode, treeData);

        const body = {
            filter: {
                // document: node?.data?.entity_setting?.id,
                ...(assignedType === 'Department' && { division: values?.departmentname?.id }),
                document: enititysettingId || '',
                ...(assignedType === 'User' && { step: values?.stepName?.id })
            }
        };

        const params = {
            per_page: 50,
            search: dropdownUser || ''
        };

        // commonService
        //     .postServiceWithParams(`/accounts/document/user-list`, body, params)
        //     .then((res: any) => {
        //         const result = res?.data?.results?.map((item: any) => ({
        //             name: item?.account_name,
        //             id: item?.id
        //         }));
        //         // Remove duplicates by id
        //         setAssigneList(result);
        //         // setisLoading(false);
        //     })
        //     .catch((err) => {
        //         // setisLoading(false);
        //     });

        commonService
            .postServiceWithParams(assignedType === 'User' ? `/accounts/document/user-list` : `/division/document/user-list`, body, params)
            .then((res: any) => {
                let result;
                if (assignedType === 'User') {
                    result = res?.data?.results?.map((item: any) => ({
                        name: item?.account_name,
                        id: item?.id
                        // is_admin: item?.is_admin
                    }));
                } else {
                    result = res?.data?.results?.map((item: any) => ({
                        name: item?.account?.account_name,
                        id: item?.account?.id,
                        is_admin: item?.is_admin
                    }));
                }

                // Remove duplicates by id
                setAssigneList(result);
                return result;
                // setisLoading(false);
            })
            .catch((err) => {
                // setisLoading(false);
            });
    };

    const getTeamsList = () => {
        // setisLoading(true);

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
                // setisLoading(false);
            })
            .catch((err) => {
                // setisLoading(false);
            });
    };

    const getStepList = (id: any) => {
        // setisLoading(true);

        const body = {
            filter: {
                // is_active: true,
                department: values?.department ? values?.department?.id : '',
                division: id ? id : ''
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
                // setisLoading(false);
            })
            .catch((err) => {
                // setisLoading(false);
            });
    };
    const getWatchersList = () => {
        // setisLoading(true);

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
                // setisLoading(false);
            })
            .catch((err) => {
                showError(err.message);
                // setisLoading(false);
            });
    };
    const debouncedGetWatchersList: any = useMemo(() => debounce(getWatchersList, 500), []);
    const getLinkedTaskList = () => {
        // setisLoading(true);

        const query = {
            per_page: 50,
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: dropdownLinkedList || ''
        };

        commonService
            .postServiceWithParams(
                `/task/list-all`,
                {
                    filter: {
                        id: clickedTask?.viewtask?.clickedTask
                    }
                },
                query
            )
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => ({
                    id: item?.id,
                    name: `${item?.task_id ?? 'No ID'} - ${item?.task_master?.task_name ?? 'No Name'}`
                }));

                // ✅ Remove duplicates by `id`
                const uniqueResults = Array.from(new Map(result.map((item: any) => [item.id, item])).values());
                setLinkedTaskOptions(uniqueResults);
                // ✅ Remove duplicates by `id`
                // setisLoading(false);
            })
            .catch((err) => {
                showError(err.message);
                // setisLoading(false);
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
                sort_by: '',
                sort_order: '',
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
            .catch((err) => {
                // setisLoading(false);
            })
            .finally(() => {
                // setisLoading(false);
            });
    };
    const getDrawers = () => {
        // setisLoading(true);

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
                // setisLoading(false);
            })
            .catch((err) => {
                console.error(err);
            });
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
            setUpdateValue(`fileType`, result);
        }
    }, [currentFolderDetails]);
    // useEffect(() => {
    //     setUpdateValue('fromUser', userDetails?.account_name);
    // }, [userDetails?.account_name, setUpdateValue]);

    // useEffect(() => {
    //     getDrawers();
    //     getStatusOptions();
    //     getWatchersList();
    //     getLinkedTaskList();
    //     getGroups();
    // }, []);

    //     useEffect(() => {
    //   const fetchInitialData = async () => {
    //     setisLoading(true);
    //     try {
    //       await Promise.all([
    //         getDrawers(),
    //         getStatusOptions(),
    //         getWatchersList(),
    //         getLinkedTaskList(),
    //         getGroups()
    //       ]);
    //     } catch (error) {
    //       showError('Failed to load initial data');
    //     } finally {
    //       setisLoading(false);
    //     }
    //   };
    //   fetchInitialData();
    // }, []);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                await Promise.all([getDrawers(), getStatusOptions(), getWatchersList(), getLinkedTaskList()]);
                if (permissionsLoaded && clickedTask?.viewtask?.clickedTask) {
                    await getTaskDetails(clickedTask?.viewtask?.clickedTask);
                }
            } catch (error) {
                showError('Failed to load data');
            } finally {
                //   setisLoading(false);
            }
        };
        fetchAllData();
    }, [clickedTask?.viewtask?.clickedTask, permissionsLoaded]);

    useEffect(() => {
        // getDepartmentNameList();
        // getStepList(values?.departmentname?.id);
        if (values?.departmentname) {
            // fetchFullTree(taskdetails?.file_number ? taskdetails?.file_number : values?.claimNumber);
            getStepList(values?.departmentname?.id);
        }
    }, [values?.departmentname]);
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
    // useEffect(() => {
    //     if (values?.assigned_type?.name === 'Teams') {
    //         getTeamsList();
    //     }
    // }, [values?.assigned_type]);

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

    // const fetchFullTree = async (claimNumber: string, selectedNode?: string, file_type?: string) => {
    //   if (!claimNumber?.length) {
    //     // No need for separate loadingTree; main isLoading handles it
    //     return;
    //   }

    //         if (claimNumber.length >= 3 && !file) {
    //             // setLoadingTree(true);
    //             console.log('values: ', values);
    //             console.log('fileType: ', file_type);
    //             const body = {
    //                 file_number: claimNumber,
    //                 folder_type: values?.fileType?.id || file_type // make sure this is an ID string
    //             };
    //         }

    //     try {
    //            const body = {
    //                 file_number: claimNumber,
    //                 folder_type: values?.fileType?.id || file_type // make sure this is an ID string
    //             };
    //       const res = await commonService.postService(`/folder/full-tree`, body);
    //                     const rawTree = [res.data];

    //                     const convertedTreeData = convertToTreeData1(rawTree);
    //                     const filteredTree = filterTreeByPermissions(convertedTreeData);

    //                     if (!filteredTree.length) {
    //                         showInfo('No accessible documents/folders in this claim');
    //                         setTreeData([]);
    //                     } else {
    //                         const rootNode = filteredTree[0];
    //                         setRootId(rootNode?.key);
    //                         setTreeData(rootNode?.children || []);

    //                         if (selectedNode) {
    //                             const pathKeys = findPathToNode([rootNode], selectedNode);
    //                             setSelectedFileNode(selectedNode);

    //                             if (pathKeys) {
    //                                 const expandedMap: any = {};
    //                                 pathKeys.forEach((key: any) => {
    //                                     expandedMap[key] = true;
    //                                 });
    //                                 setExpandedKeys(expandedMap);
    //                             }
    //                         }
    //                     }
    //                 }
    //                 catch(err){
    //                     if (claimNumber?.length >= 7) {
    //                           const errorMessage = err instanceof Error ? err.message : 'Failed to fetch full tree';
    //     showError(errorMessage);
    //                     }
    //                     setTreeData([]);
    //                 }
    //                 finally{

    //                 }
    //                     // setLoadingTree(false);
    //                 };
    const fetchFullTree = async (claimNumber: string, selectedNode?: string, file_type?: string, DepartmentID?: any) => {
        setLoadingTree(true);

        if (!claimNumber?.length) {
            setTreeData([]);
            setLoadingTree(false);
            return;
        }

        try {
            // const body = {
            //     // division: values?.departmentname?.id ? values?.departmentname?.id : DepartmentID,
            //     ...(!values?.departmentname?.is_common && { division: values?.departmentname?.id ? values?.departmentname?.id : DepartmentID }),
            //     file_number: claimNumber,
            //     folder_type: file_type // ensure this is ID string
            // };

            const body = {
                ...(!values?.departmentname?.is_common && !isTempChecked && { division: values?.departmentname?.id }),
                file_number: claimNumber,
                folder_type: file_type // make sure this is an ID string
            };

            const res = await commonService.postService(`/folder/full-tree`, body);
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
                setenititysettingId(rootNode?.children?.[0]?.data?.entity_setting?.id || '');
                if (selectedNode) {
                    const pathKeys = findPathToNode([rootNode], selectedNode);

                    setSelectedFileNode(selectedNode);
                    if (pathKeys) {
                        const expandedMap: any = {};
                        pathKeys.forEach((key: any) => {
                            expandedMap[key] = true;
                        });
                        setExpandedKeys(expandedMap);
                    }
                }
            }
            setisLoading(false);
        } catch (err: unknown) {
            if (claimNumber?.length >= 7) {
                const errorMessage = err instanceof Error ? err.message : 'Failed to fetch full tree';
                showError(errorMessage);
            }
            setTreeData([]);
            setisLoading(false);
        } finally {
            setLoadingTree(false);
            setisLoading(false);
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
        const backgroundColor = node.key === selected_key ? 'transparent' : 'transparent';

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
                    setNodeDetails(found);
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
    // useEffect(() => {
    //     if (values?.fileType?.id) {
    //         getDepartmentNameList(values?.fileType?.id);
    //     }
    // }, [values?.fileType]);
    useEffect(() => {
        if (values?.statusList?.name === 'Unassigned') {
            setUpdateValue('assignedname', null);
            setUpdateValue('assigned_type', null);
            setSelectedAssignee(null);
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
    //             // setPermissionsLoaded(true);
    //         })
    //         .catch((err) => {
    //             showError(err?.message);
    //         });
    // }, []);

    const stripToUTCDate = (data: string) => {
        const date = new Date(data);
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth(); // 0-based
        const day = date.getUTCDate();

        return new Date(Date.UTC(year, month, day));
    };
    // const handleFocus = (e: any ) => {
    //     console.log('triggering onFocus: ')
    //     // if (e.key === 'Enter') {
    //         getTaskName(taskNameOnchange, values?.departmentname?.id);
    //         setUpdateValue('taskDescription', taskNameOnchange?.description ?? '');
    //         setUpdateValue('taskname', taskNameOnchange);
    //     // }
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
        setUpdateValue('taskDescription', '');
        setDisableTaskDescription(false);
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
    const onSelectionHandle = (e: any) => {
        const newSelection: any = {
            ...(typeof e.value === 'object' ? e.value : { [e.value]: true })
        };
        const node = findNodeByKey(Object.keys(newSelection)[0], treeData);
        if (node.data.entity_type === 'document') {
            setSelectedFileNode(Object.keys(newSelection)[0]);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTreeData([]);
        handleChange(e); // Update form values

        const value = e.target.value;

        if (fetchTimeout.current) {
            clearTimeout(fetchTimeout.current);
        }

        fetchTimeout.current = setTimeout(() => {}, 500); // 500ms debounce delay
    };

    // useEffect(() => {
    //     if (permissionsLoaded && clickedTask?.viewtask?.clickedTask) {
    //         getTaskDetails(clickedTask?.viewtask?.clickedTask);
    //     }
    // }, [clickedTask?.viewtask?.clickedTask, permissionsLoaded]);

    // const getTaskDetails = async (id: any) => {
    //   try {
    //     const res = await commonService.getServices(`/task/${id}`);
    //     const taskData = res?.data;
    //     setTaskDataDetails(taskData);
    //     setUpdateValue('department', {
    //       id: taskData?.department?.id,
    //       name: taskData?.department?.department_name
    //     });
    //     setUpdateValue('claimNumber', taskData?.file_number || '');
    //     setSelectedFileNode(taskData?.folder?.id);

    //     setUpdateValue('departmentname', {
    //       id: taskData?.division?.id,
    //       name: taskData?.division?.division_name
    //     });

    //     setUpdateValue('taskDescription', taskData?.task_master?.task_description || '');
    //     setUpdateValue('taskname', {
    //       id: taskData?.task_master?.id,
    //       name: taskData?.task_master?.task_name,
    //       description: taskData?.task_master?.task_description
    //     });
    //     setUpdateValue('prioritylist', taskData?.priority || null);
    //     setUpdateValue('statusList', {
    //       id: taskData?.status?.id,
    //       name: taskData?.status?.name
    //     });
    //     setSelectStatus({
    //       id: taskData?.status?.id,
    //       name: taskData?.status?.name
    //     });
    //     setUpdateValue('fileType', {
    //       id: taskData?.file_type?.id,
    //       name: taskData?.file_type?.name
    //     });
    //     setUpdateValue('stepName', {
    //       id: taskData?.step?.id,
    //       name: taskData?.step?.step_name
    //     });

    //     const getWatchers: any = taskData?.watchers?.map((watcher: any) => watcher?.id);
    //     setSelectedWatchers(getWatchers);
    //     setUpdateValue('username', taskData?.user?.account_name || '');

    //     const taskMaster = {
    //       name: taskData?.task_master?.task_name,
    //       id: taskData?.task_master?.id,
    //       description: taskData?.task_master?.task_description
    //     };
    //     setTaskNameOnchange(taskMaster);
    //     setUpdateValue('taskname', taskMaster);
    //     const User = { name: 'User', id: 'users' };
    //     const department = { name: 'Department', id: 'teams' };
    //     const assignedTypeSetup: any = taskData?.assigned_type === 'User' ? User : taskData?.assigned_type === 'Department' ? department : null;
    //     setUpdateValue('assigned_type', assignedTypeSetup);
    //     setAssignedType(assignedTypeSetup ? assignedTypeSetup?.name : '');
    //     if (taskData?.assigned_to?.id) {
    //       const assigne: any = { name: taskData?.assigned_to?.account_name, id: taskData?.assigned_to?.id };
    //       setUpdateValue('assignedname', assigne);
    //       setSelectedAssignee(assigne);
    //     }

    //     setTitle(taskData?.task_id);
    //     setAssignmentOptions(taskData?.assigned_to?.account_name ? assigneList : teamList);
    //     const getLinkedListAPI: any = taskData?.linked_task?.map((task: any) => task?.id);
    //     setSelectedTasks(getLinkedListAPI);
    //     const input = taskData?.created_at;
    //     const formattedDueIn = new Date(input).toLocaleDateString('en-US').replace(/\//g, '-');
    //     setCreatedDate(convertOnlyDateFormat(taskData?.created_at));
    //     const formattedDueDate = stripToUTCDate(taskData?.due_date);
    //     setUpdateValue('endDate', formattedDueDate);
    //     await fetchFullTree(taskData?.file_number, taskData?.folder?.id, taskData?.file_type?.id);
    //   } catch(err){
    //     console.error('Error fetching task details:', err);
    //     showError('Failed to load task details');
    //   }
    //   // No finally block needed; outer useEffect handles hiding
    // };

    const getTaskDetails = async (id: any) => {
        try {
            const res = await commonService.getServices(`/task/${id}`);
            const taskData: any = res?.data;
            console.log('taskData', taskData);
            setTaskDataDetails(taskData);
            setIsTempChecked(taskData?.is_temp);
            const dateInput = taskData?.created_at;
            setInitiatedDate(convertDateFormat(dateInput));
            setUpdateValue('department', {
                id: taskData?.department?.id,
                name: taskData?.department?.department_name
            });
            setUpdateValue('claimNumber', taskData?.file_number || '');
            setSelectedFileNode(taskData?.folder?.id);

            setUpdateValue('departmentname', {
                id: taskData?.division?.id,
                name: taskData?.division?.division_name,
                is_common: taskData?.division?.is_common
            });

            getDepartmentUser(taskData?.division?.id);

            setUpdateValue('taskDescription', taskData?.task_master?.task_description || '');
            setUpdateValue('taskname', {
                id: taskData?.task_master?.id,
                name: taskData?.task_master?.task_name,
                description: taskData?.task_master?.task_description
            });
            setUpdateValue('prioritylist', taskData?.priority || null);
            setUpdateValue('statusList', {
                id: taskData?.status?.id,
                name: taskData?.status?.name
            });
            setSelectStatus({
                id: taskData?.status?.id,
                name: taskData?.status?.name
            });
            setUpdateValue('fileType', {
                id: taskData?.file_type?.id,
                name: taskData?.file_type?.name
            });
            setUpdateValue('stepName', {
                id: taskData?.step?.id,
                name: taskData?.step?.step_name
            });

            const getWatchers: any = taskData?.watchers?.map((watcher: any) => watcher?.id);
            setSelectedWatchers(getWatchers);
            setUpdateValue('username', taskData?.user?.account_name || '');

            const taskMaster = {
                name: taskData?.task_master?.task_name,
                id: taskData?.task_master?.id,
                description: taskData?.task_master?.task_description
            };
            setTaskNameOnchange(taskMaster);
            setUpdateValue('taskname', taskMaster);
            const User = { name: 'User', id: 'users' };
            const department = { name: 'Department', id: 'teams' };
            const assignedTypeSetup: any = taskData?.assigned_type === 'User' ? User : taskData?.assigned_type === 'Department' ? department : null;
            setUpdateValue('assigned_type', assignedTypeSetup);
            setAssignedType(assignedTypeSetup ? assignedTypeSetup?.name : '');

            setTitle(taskData?.task_id);
            setAssignmentOptions(taskData?.assigned_to?.account_name ? assigneList : teamList);
            const getLinkedListAPI: any = taskData?.linked_task?.map((task: any) => task?.id);
            setSelectedTasks(getLinkedListAPI);
            const input = taskData?.created_at;
            const formattedDueIn = new Date(input).toLocaleDateString('en-US').replace(/\//g, '-');
            setCreatedDate(convertOnlyDateFormat(taskData?.created_at));
            const formattedDueDate = stripToUTCDate(taskData?.due_date);
            setUpdateValue('endDate', formattedDueDate);
            if (taskData?.is_temp) {
                await fetchFullTree(taskData?.file_number, taskData?.folder?.id, tempID, taskData?.division?.id);
            } else {
                await fetchFullTree(taskData?.file_number, taskData?.folder?.id, taskData?.file_type?.id, taskData?.division?.id);
            }

            if (taskData?.assigned_to?.id) {
                const assigne: any = { name: taskData?.assigned_to?.account_name, id: taskData?.assigned_to?.id };
                if (taskData?.assigned_type != 'User') {
                    const isAdmin = !!taskData?.division?.accounts?.find((i: any) => {
                        if (i?.account?.id == taskData?.assigned_to?.id) return i?.is_admin;
                    });
                    assigne['is_admin'] = isAdmin;
                }
                // const fullAssignee = assigneList.find((user: any) => user.id === assigne.id) || assigne;
                // console.log('assigne:---', assigne);
                // console.log('assigneList:---', assigneList);
                // console.log('fullAssignee:----', fullAssignee);
                setUpdateValue('assignedname', assigne);
                setSelectedAssignee(assigne);
            }

            // Batch and await dependent fetches here (after setting values)
            await Promise.all([
                getDepartmentNameList(taskData?.file_type?.id), // Dependent on fileType
                getStepList(taskData?.division?.id), // Dependent on departmentname
                getAssigneList()
                // const assigneeList = getAssigneList() // Dependent on selectedFileNode and stepName
                // Add any other dependents like getTaskName if needed, e.g., getTaskName('', taskData?.division?.id)
            ]);
        } catch (err) {
            console.error('Error fetching task details:', err);
            showError('Failed to load task details');
        }
        // No finally block needed; outer useEffect handles hiding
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
        setUpdateValue('taskDescription', '');
        setUpdateValue('prioritylist', null);
        setUpdateValue('statusList', null);
        setUpdateValue('assigned_type', null);
        setUpdateValue('endDate', null);
        setSelectedAssignee(null);
        setAssignedType(null);
    };

    // console.log('taskDataDetails123', taskDataDetails?.status?.name !== 'Completed' && !checkPermission('edit_completed_task'));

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
            {' '}
            <Button label={`Back to ${routeMytask?.isEditingMyTask ? 'My Task' : 'All Task'} `} link icon="pi pi-arrow-left" onClick={() => router.back()} style={{ marginBottom: '1rem' }} />
            <div className=" w-full bg-white p-3 px-5">
                <h3 className="flex align-items-center gap-2">
                    <span>{`Edit Task - ${title ? title : ''}`}</span>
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
                                                        <Checkbox inputId="Temp" name="Temp" value="Temp" checked={isTempChecked} />
                                                        <label htmlFor="Temp" className="text-900 font-semibold">
                                                            Temp
                                                        </label>
                                                    </div>
                                                </div>
                                                <Dropdown
                                                    id="filetype"
                                                    value={values?.fileType}
                                                    onChange={(e) => {
                                                        setTreeData([]);

                                                        handleChange(e);
                                                        dispatch(setFolderDetails(null));
                                                        dispatch(setTaskDetails(null));
                                                        setUpdateValue('claimNumber', '');
                                                    }}
                                                    options={FileTypeoptions}
                                                    optionLabel="name"
                                                    placeholder="File Type"
                                                    className="w-full "
                                                    name="fileType"
                                                    filter
                                                    disabled={true}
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
                                                    File Number <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    id="claimNumber"
                                                    type="text"
                                                    placeholder="Claim/File Number"
                                                    value={taskdetails?.file_number ? taskdetails?.file_number : values?.claimNumber}
                                                    onChange={(e) => {
                                                        handleInputChange(e);
                                                        dispatch(setTaskDetails(null));
                                                    }}
                                                    disabled={true}
                                                    name="claimNumber"
                                                    maxLength={20}
                                                />
                                                {errors?.claimNumber && <p className="text-red-500">{errors.claimNumber}</p>}
                                            </div>

                                            <div className="col-6 field mt-0">
                                                <label htmlFor="departmentname" className="text-900 font-semibold">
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
                                                        // setTreeData([]);
                                                        // setExpandedKeys(null);
                                                        // setSelectedFileNode('');
                                                        getDepartmentUser(e?.value?.id);
                                                    }}
                                                    options={departmentnameoptions}
                                                    optionLabel="name"
                                                    placeholder="Department"
                                                    className="w-full "
                                                    name="departmentname"
                                                    disabled={!values?.fileType || routeMytask?.isEditingMyTask || taskDataDetails?.status?.name === 'Completed'}
                                                    filter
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
                                                        setSelectedAssignee(null);
                                                        setUpdateValue('assignedname', null);
                                                    }}
                                                    name="stepName"
                                                    options={steplist}
                                                    disabled={!values.departmentname || taskDataDetails?.status?.name === 'Completed'}
                                                    optionLabel="name"
                                                    placeholder="Step"
                                                    className="w-full"
                                                    filter
                                                    onFilter={(event) => {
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
                                                        onFocus={handleFocus}
                                                        onBlur={handleBlur}
                                                        placeholder="Search by task name"
                                                        disabled={!values?.departmentname || taskDataDetails?.status?.name === 'Completed'}
                                                        onKeyDown={(e) => {
                                                            const inputEl = e.target as HTMLInputElement;

                                                            // Prevent space if inserting at the beginning
                                                            if (e.key === ' ' && inputEl.selectionStart === 0) {
                                                                e.preventDefault();
                                                            }
                                                        }}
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
                                                    disabled={!values?.departmentname || taskDataDetails?.status?.name === 'Completed' || disableTaskDescription}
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
                                                    disabled={!values?.departmentname || taskDataDetails?.status?.name === 'Completed'}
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
                                                    disabled={!values?.departmentname || taskDataDetails?.status?.name === 'Completed'}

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
                                                        disabled={!values?.departmentname || taskDataDetails?.status?.name === 'Completed'}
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

                                                {/* <Tooltip target=".multiselect-tooltip-watchers" position="top">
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
                                                        'No watchers selected'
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
                                                        disabled={!values?.departmentname || taskDataDetails?.status?.name === 'Completed'}
                                                        maxSelectedLabels={1}
                                                        filter
                                                        onFilter={(event) => {
                                                            if (event?.filter?.length < 1) {
                                                                getLinkedTaskList();
                                                            }
                                                            setDropdownLinkedList(event?.filter);
                                                        }}
                                                    />
                                                </div>

                                                {/* <Tooltip target=".multiselect-tooltip" position="top">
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
                                                <InputText id="fromUser" type="text" onChange={handleChange} placeholder="From" value={taskDataDetails?.user?.user_name || ''} disabled />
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
                                                        // disabled={values?.statusList?.name === 'Unassigned' || taskDataDetails?.status?.name === 'Completed'}
                                                        disabled={
                                                            !values?.statusList || !values?.departmentname?.id || values?.statusList?.name === 'Unassigned' || !isAdminDepartment || !selectedFileNode || taskDataDetails?.status?.name === 'Completed'
                                                        }
                                                    />
                                                    {(errors.assigned_type || values?.statusList?.name !== 'Unassigned') && <p className="text-red-500">{errors.assigned_type}</p>}
                                                </div>
                                            </div>
                                            <div className="col-6 field mt-0">
                                                {/* User Dropdown */}
                                                <div>
                                                    <label htmlFor="assignedTo" className="text-900 font-semibold">
                                                        Assigned To{values?.statusList?.name !== 'Unassigned' && <span className="text-red-500">*</span>}
                                                    </label>
                                                    <Dropdown
                                                        value={selectedAssignee}
                                                        options={assigneList}
                                                        optionLabel="name"
                                                        onChange={(e) => {
                                                            setSelectedAssignee(e?.value);
                                                            setSelectedOption(e?.value);
                                                            // handleChange(e);
                                                            setUpdateValue('assignedname', e?.value);
                                                        }}
                                                        filter
                                                        filterBy="name"
                                                        onFilter={(event) => {
                                                            setDropdownUser(event?.filter);
                                                        }}
                                                        placeholder="Select a User"
                                                        className="w-full md:w-[70%] mt-2"
                                                        disabled={values?.statusList?.name === 'Unassigned' || taskDataDetails?.status?.name === 'Completed'}
                                                        itemTemplate={(option) => (
                                                            <div className="flex items-center gap-2">
                                                                {assignedType == 'Department' ? option?.is_admin ? <i className="pi pi-user" style={{ color: 'red' }}></i> : <i className="pi pi-user"></i> : ''}
                                                                <span className="truncate">{option?.name}</span>
                                                            </div>
                                                        )}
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
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="startDate" className="text-900 font-semibold">
                                                    Date initiated <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    id="startDate"
                                                    value={dateInitiated}
                                                    placeholder=" Date initiated"
                                                    name="dateInitiated"
                                                    disabled // Makes it non-editable
                                                />
                                                {errors.dateInitiated && <p className="text-red-500">{errors.dateInitiated}</p>}
                                            </div>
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
                                                    disabled={routeMytask?.isEditingMyTask || taskDataDetails?.status?.name === 'Completed'}
                                                ></Calendar>
                                                {errors?.endDate && <p className="text-red-500">{errors?.endDate}</p>}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {!file && (
                                    <div style={{ width: '150vw', height: '65vh', overflowY: 'scroll' }}>
                                        <div className="ml-6" style={{ pointerEvents: 'none' }}>
                                            <h5>Selected Document</h5>
                                            <div className="w-full h-full surface-100 overflow-auto">
                                                <Tree
                                                    value={treeData}
                                                    nodeTemplate={nodeTemplate}
                                                    selectionMode="single"
                                                    onToggle={
                                                        // (e) => setExpandedKeys(e.value)
                                                        () => {}
                                                    }
                                                    expandedKeys={expandedKeys}
                                                    selectionKeys={selectedFileNode}
                                                    style={{ backgroundColor: 'transparent', border: 'none' }}
                                                    onSelectionChange={(e) => {
                                                        // onSelectionHandle(e);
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
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <>
                            {taskDataDetails?.status?.name !== 'Completed' && (
                                <div className="flex justify-content-end gap-4">
                                    <Button type="submit" className="p-button p-component p-button-primary mt-2" onClick={handleSubmit}>
                                        Update
                                    </Button>
                                </div>
                            )}
                        </>
                    </form>
                    {/* ) : (
                <CreateTaskNote taskId={createdTaskId || ''} setShowRightSide={setShowRightSide} setShowTaskNote={setShowTaskNote} showRightSide={showRightSide} setShowTask={setShowTask} watcherOptions={watcherOptions} />
            )} */}
                </div>
            </div>
        </>
    );
}

export default EditTask;
