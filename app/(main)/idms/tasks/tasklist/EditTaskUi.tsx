'use client';

import type { Demo } from '@/types';
import { AutoComplete, AutoCompleteChangeEvent, AutoCompleteCompleteEvent } from 'primereact/autocomplete';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import React, { Dispatch, SetStateAction, use, useCallback, useContext, useEffect, useRef, useState } from 'react';
// import { TaskContext } from './context/taskcontext';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Divider } from 'primereact/divider';
import { Avatar } from 'primereact/avatar';
import { defaultConfig } from 'next/dist/server/config-shared';
import { commonService } from '@/app/helpers/common.service';
import { useAppSelector } from '@/store/page';
import { CreateTaskSaveValidation, TaskNotesValidation, TaskValidationSchema, EditTaskSaveValidation, EditTaskSaveValidationUnassinged } from '@/app/hooks/validateRules';
import useForm from '@/app/hooks/useForm';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import CreateTaskNote from './CreateTaskNote';
import { confirmDialog } from 'primereact/confirmdialog';
import Loader from '@/app/(main)/utilities/Loader';
import { CascadeSelect, CascadeSelectChangeEvent } from 'primereact/cascadeselect';
import { MultiSelect } from 'primereact/multiselect';
import { Card } from 'primereact/card';
import { Tree } from 'primereact/tree';
import { Tooltip } from 'primereact/tooltip';
import convertDateFormat, { convertOnlyDateFormat } from '@/app/(main)/utilities/DateConverter';
import { useRouter } from 'next/navigation';
import TaskDescriptionDialog from './TaskDescriptionDialog';
import { setuid } from 'node:process';

export enum PriorityType {
    HIGH = 'high',
    MEDIUM = 'medium',
    LOW = 'low',
    LEAST = 'least'
}

export enum StatusType {
    TODO = 'todo',
    IN_PROGRESS = 'in_progress',
    IN_REVIEW = 'in_review',
    COMPLETED = 'completed'
}

interface CreateTaskProps {
    setTaskResponse: React.Dispatch<SetStateAction<any[] | null>>;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function CreateTask(props: any) {
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [linkedTaskOptions, setLinkedTaskOptions] = useState<any>();
    const [selectedFileNode, setSelectedFileNode] = useState<any>();
    const [rootId, setRootId] = useState<string>('');
    const [task, setTask] = useState<any>(null);
    const [treeData, setTreeData] = useState<any>([]);
    // const [showTask, setShowTask] = useState(false);
    const [assignmentType, setAssignmentType] = useState<string>(''); // 'Users' or 'Teams'
    const [showTaskNote, setShowTaskNote] = useState(false);
    const [showRightSide, setShowRightSide] = useState(false);
    const [isTaskSaved, setIsTaskSaved] = useState(false);
    const toast = useRef<Toast | null>(null);
    const [departmentoptions, setDepartmentOptions] = useState<any>([]);
    const [FileTypeoptions, setFileTypeOptions] = useState<any>([]);
    const [loadingScroll, setLoadingScroll] = useState(false);
    const [loadingTree, setLoadingTree] = useState(false);
    const [tasknamelist, setTaskNameList] = useState<any>();
    const [isloading, setisLoading] = useState<any>(false);
    const [currentStep, setCurrentStep] = useState(1);
    // let [taskResponse, setTaskResponse] = useState<any>(null);
    const [selectedWatchers, setSelectedWatchers] = useState([]);
    const [taskResponse, setTaskResponse] = useState<any[]>([]);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [steplist, setStepList] = useState<any>();
    const [assigneList, setAssigneList] = useState<any>();
    const [teamList, setTeamList] = useState<any>();
    const [createdTaskId, setCreatedTaskId] = useState(null);
    const [disable, setDisable] = useState(false);
    const [statusList, setStatusList] = useState<[StatusType]>();
    const [departmentnameoptions, setDepartmentNameOptions] = useState<any>();
    const [selectedOption, setSelectedOption] = useState<any>(null);
    const [selectedOptionOptimised, setSelectedOptionOptimised] = useState<any>(null);
    const [userOrTeam, setUserOrTeam] = useState('');
    const [selectedTasks, setSelectedTasks] = useState([]); // 'Form5' selected by default
    const [createdDate, setCreatedDate] = useState<string>('');
    const [dropdownLinkedList, setDropdownLinkedList] = useState<string>('');
    const [dropdownWatchers, setDropdownWatchers] = useState<string>('');
    const [dropdownUser, setDropdownUser] = useState<string>('');
    const [dropdownTeams, setDropdownTeams] = useState<string>('');
    const [selectedAssignee, setSelectedAssignee] = useState<any>(null);
    const [assignmentOptions, setAssignmentOptions] = useState<any[]>([]);
    const [selectStatus, setSelectStatus] = useState<any>('');
    const [getUserbyApi, setUserbyAPI] = useState<any>('');
    const [getTeambyApi, setTeambyAPI] = useState<any>('');
    const [userbyApi, set2UserbyAPI] = useState<any>('');
    const [teambyApi, set2TeambyAPI] = useState<any>('');
    const [myTaskEditForms, setMyTaskEditForms] = useState<boolean>(false);
    useEffect(() => {
        getFileType();
        // getStepList(values?.departmentname?.id);
        getStepList('344debed-15fc-43a4-bbd6-27e0cbbfcdd7');
        getWatchersList();
        getLinkedTaskList();
    }, []);

    let currentURL = window.location.href;
    useEffect(() => {
        if (currentURL) {
            if (currentURL.includes('/idms/tasks/all_tasks')) {
                setMyTaskEditForms(true);
                // Do something when URL matches
            } else {
                setMyTaskEditForms(false);
                // Do something else
            }
        }
    }, [currentURL]);
    // const [FileTypeoptions, setFileTypeOptions] = useState<any[]>([]);
    const [totalFileTypes, setTotalFileTypes] = useState(0);
    // const { addTask, editTask, closeDialog, dialogConfig, selectedTask, members } = useContext(TaskContext);
    const notes = [
        { name: 'Christopher Nolen', date: '09/17/2024 2:20 PM', description: 'Policy mapped and updated ' },
        { name: 'Laura Mercy', date: '08/15/2024 4:32 AM', description: 'Claim is not bound a policy.Please check' }
        // { name: 'Christopher Nolen', date: '2024/09/15', time: '2:20 PM', description: 'Policy mapped and updated' }
    ];
    const [options, setOptions] = useState([]);

    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);

    const [viewvisible, setViewvisible] = useState<boolean>(false);
    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');

    const [userDetailAPI, setUserDetails] = useState<string>('');
    const [teamUser, setTeamUser] = useState<any[]>([]);
    const [PriorityOptions, setPriorityOptions] = useState([
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 },
        { label: '4', value: 4 }
    ]);
    const reloadTableAllTask = () => {
        props.onFetchLatestAllTask();
    };
    useEffect(() => {
        setisLoading(true);
    }, []);
    useEffect(() => {
        if (selectedOption === null) {
            return;
        } else {
            setSelectedOptionOptimised(selectedOption);
        }
    }, [selectedOption]);

    useEffect(() => {
        if (props?.createdTaskId?.id) {
            const timer = setTimeout(() => {
                getTaskDetails(props?.createdTaskId?.id);
            }, 5000);

            // Cleanup timeout on dependency change or unmount
            return () => clearTimeout(timer);
        }
    }, [props?.createdTaskId?.id]);

    const stripToUTCDate = (data: string) => {
        const date = new Date(data);
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth(); // 0-based
        const day = date.getUTCDate();

        return new Date(Date.UTC(year, month, day));
    };
    // const linkedTaskOptions = [
    //     { id: 'T001', name: 'NF MAILS' },
    //     { id: 'T002', name: 'NF 2' },
    //     { id: 'T003', name: 'NF Regular AV' },
    //     { id: 'T004', name: 'NF priority AV' },
    //     { id: 'T005', name: 'NF New Mail' }
    // ];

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
        teamName: null
    };

    interface CreateTaskNoteProps {
        setShowTask: Dispatch<SetStateAction<boolean>>;
        // Add other props as needed
    }
    const currentFolder = props?.currentFolder;
    const activeKey = props?.activeKey;
    const getAssigneListCasCade = () => {
        const body = {
            filter: {
                division: values?.departmentname?.id
            }
        };
        const params = { per_page: 100 };

        return commonService.postServiceWithParams(`/team/division`, body, params).then((res: any) => {
            const result = res?.data?.results?.map((item: any) => ({
                name: item?.account?.account_name,
                id: item?.account?.id,
                user: 'user'
            }));
            const unique = Array.from(new Map(result.map((i: any) => [i.id, i])).values());
            return unique;
        });
    };

    const getTeamsListCasCade = () => {
        const body = { filter: { created_by: '' } };
        const params = { per_page: 100 };

        return commonService.postServiceWithParams(`/team/list`, body, params).then((res: any) => {
            const result = res?.data?.results?.map((item: any) => ({
                name: item?.team_name,
                id: item?.id,
                user: 'team'
            }));
            const unique = Array.from(new Map(result.map((i: any) => [i.id, i])).values());
            return unique;
        });
    };

    useEffect(() => {
        Promise.all([getAssigneListCasCade(), getTeamsListCasCade()])
            .then(([users, teams]) => {
                const formatted: any = [
                    {
                        label: 'Users',
                        name: 'user',
                        children: users.map((u: any) => ({ label: u.name, value: u.id, user: u.user }))
                    },
                    {
                        label: 'Teams',
                        name: 'team',
                        children: teams.map((t: any) => ({ label: t.name, value: t.id, user: t.user }))
                    }
                ];
                setOptions(formatted);
            })
            .catch((err) => {
                console.error('Failed to load assignees/teams', err);
            });
    }, []);

    useEffect(() => {
        if (!viewvisible) {
            getTaskName();
        }
    }, [viewvisible]);

    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const fileMarkPageRef = useRef(1);
    const loadedPages = useRef<Set<number>>(new Set());

    const getFileType = useCallback((page?: any, searchTerm?: string) => {
        loadedPages.current.add(page);
        const params = {
            per_page: 100,
            page,
            sort_order: 'desc',
            sort_by: 'created_at',
            search: searchTerm || ''
        };

        setLoadingScroll(true);

        commonService
            .postServiceWithParams(`/folder-type/list`, { filter: { department: values?.department?.id } }, params)
            .then((res: any) => {
                const result = res?.data?.results;
                const total = res?.data?.pagination?.total;

                setFileTypeOptions(result);
                setTotalFileTypes(total);
                fileMarkPageRef.current = page;
            })
            .catch((err) => {
                console.error('Error fetching file types:', err);
            })
            .finally(() => {
                setLoadingScroll(false);
            });
    }, []);

    const onSelectionHandle = (e: any) => {
        const newSelection: any = {
            ...(typeof e.value === 'object' ? e.value : { [e.value]: true })
        };
        const node = findNodeByKey(Object.keys(newSelection)[0], treeData);
        if (node.data.entity_type === 'document') {
            setSelectedFileNode(Object.keys(newSelection)[0]);
        }
    };

    const getDepartmentNameList = useCallback(() => {
        const params = { per_page: 100 };

        commonService
            .postServiceWithParams(
                `/division/list`,
                {
                    filter: {
                        department: values?.department?.id
                    }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => ({
                    name: item?.division_name,
                    id: item?.id
                }));
                setDepartmentNameOptions(result);
            })
            .catch((err) => {
                console.error('Error fetching department names:', err);
            });
    }, []);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const handleTaskSave = () => {
        setisLoading(true);
        if (!props?.createdTaskId?.id) return;
        const selected_key = selectedFileNode;
        if (!file && !selected_key) {
            showError('Please select a document to create the task');
            setisLoading(false);
            return;
        }
        const body = {
            task_master: values?.taskname?.id,
            // task_description: values?.taskDescription || '',
            folder: file?.id || selected_key || '',
            root_id: activeKey || currentFolder?.key || rootId,
            file_number: file?.file_number ? file?.file_number : values?.claimNumber,
            sub_claim_number: file?.sub_claim_number || '',
            // step: values?.stepName?.id || '',
            step: values?.stepName?.id || '',
            due_date: formatDate(values?.endDate),
            priority: values?.prioritylist || '',
            status: values?.statusList?.id || '',
            // user: userDetails?.id || '',
            assigned_to: values?.assignedname?.id ? values?.assignedname?.id : null,
            team: values?.teamName?.id ? values?.teamName?.id : null,
            department: values?.department?.id || '',
            watchersId: selectedWatchers,
            linked_task_ids: selectedTasks
        };

        // console.log('body', body, values?.teamName?.id);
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
        const apiCall = commonService.patchService(`/task/${props?.createdTaskId?.id}`, body);
        apiCall
            .then((res) => {
                showSuccess(res?.message);
                props.setEditTaskVisible(false);
                reloadTableAllTask();
                setisLoading(false);
                const newTaskId = res?.data?.id;
                if (file) {
                    props.updateTask(newTaskId);
                }
            })
            .catch((err) => {
                setisLoading(false);
                showError(err?.message);
            });
    };
    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(
        initialValue,
        handleTaskSave,
        selectStatus === '6cee78db-2a68-11f0-a13b-7412b39519e3' || !myTaskEditForms ? EditTaskSaveValidationUnassinged : EditTaskSaveValidation
    );

    // const handleTaskChange = (task: any) => {
    // setUpdateValue('taskDescription', task_name?.description);
    // setUpdateValue('taskDescription', task.description || '');
    // };
    useEffect(() => {
        if (!values?.taskname || !tasknamelist) return; // Ensure task_name exists and tasknamelist is available

        const selectedTask = tasknamelist.find((task: any) => task?.id === values?.taskname?.id);
        if (selectedTask) {
            setUpdateValue('taskDescription', selectedTask?.description || '');
        }
    }, [values?.taskname]); // Added tasknamelist as a dependency to ensure updates

    const resetTask = () => {
        const taskId = Math.floor(Math.random() * 1000).toString();
        setTask({
            id: parseFloat(taskId),
            name: '',
            description: '',
            status: 'Waiting'
        });
    };

    const handleDialogClose = () => {
        if (hasUnsavedChanges) {
            confirmDialog({
                message: 'You have unsaved changes in the task note. Do you really want to close?',
                header: 'Unsaved Changes',
                icon: 'pi pi-exclamation-triangle',
                acceptLabel: 'Yes',
                rejectLabel: 'No',
                accept: () => setShowTask(false)
            });
        } else {
            setShowTask(false);
        }
    };

    // Convert Enum to Dropdown Options
    // Directly create options from the enum
    const priorityOptions = Object.entries(PriorityType).map(([key, value]) => ({
        label: key, // This will display as uppercase in the dropdown

        value: value // This will be the value submitted
    }));
    const StatusOptions = Object.entries(StatusType).map(([key, value]) => ({
        label: key, // This will display as uppercase in the dropdown

        value: value // This will be the value submitted
    }));
    const getStatusOptions = useCallback(() => {
        commonService
            .postService(`/status/list-all`, {})
            .then((res: any) => {
                const result = res?.data?.map((item: any) => ({
                    name: item?.name,
                    id: item?.id
                }));
                setStatusList(result);
            })
            .catch((err) => {
                console.error('Error fetching status options:', err);
            })
            .finally(() => {});
    }, []);

    useEffect(() => {
        getAssigneList();
    }, [dropdownUser]);

    const getAssigneList = async () => {
        const body = {
            filter: {
                division: values?.departmentname?.id,
                is_active: true
            }
        };

        const params = {
            per_page: 100,
            search: dropdownUser || ''
        };

        try {
            const res: any = await commonService.postServiceWithParams(`/team/division`, body, params);

            const result = res?.data?.results?.map((item: any) => ({
                name: item?.account?.account_name,
                id: item?.account?.id,
                user: 'user'
            }));

            // Remove duplicates by id
            const uniqueResult = Array.from(new Map(result.map((item: any) => [item.id, item])).values());

            setAssigneList(uniqueResult);
        } catch (err) {
            console.error('Failed to fetch assignee list:', err);
        }
    };

    useEffect(() => {
        getTeamsList();
    }, [dropdownTeams]);

    const getTeamsList = () => {
        const body = {
            filter: {
                created_by: ''
            }
        };
        const params = {
            per_page: 100,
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

    useEffect(() => {
        const handler = setTimeout(() => {
            getWatchersList();
        }, 500); // delay in ms

        return () => {
            clearTimeout(handler); // cleanup previous timer
        };
    }, [dropdownWatchers]);

    useEffect(() => {
        const handler = setTimeout(() => {
            getLinkedTaskList();
        }, 500); // delay in ms

        return () => {
            clearTimeout(handler); // cleanup previous timer
        };
    }, [dropdownLinkedList]);

    const getStepList = useCallback((id: any) => {
        const body = {
            filter: {
                is_active: true,
                department: id
            }
        };

        const queryParams = {
            per_page: '1000',
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: ''
        };

        commonService
            .postServiceWithParams(`/steps/search`, body, queryParams)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => ({
                    name: item?.step_name,
                    id: item?.id
                }));
                setStepList(result);
            })
            .catch((err) => {
                console.error('Error fetching steps list:', err);
            });
    }, []);

    const getWatchersList = useCallback(() => {
        const queryParams = {
            per_page: '1000',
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
                const result = res?.data?.results?.map((item: any) => ({
                    id: item?.id,
                    name: item?.account_name
                }));
                setWatcherOptions(result);
            })
            .catch((err) => {
                showError(err.message);
            });
    }, []);
    const getLinkedTaskList = () => {
        const query = {
            per_page: '50',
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
            })
            .catch((err) => {
                showError(err.message);
            });
    };

    useEffect(() => {
        getTaskName();
    }, [values?.department]);

    const getTaskName = useCallback(async () => {
        const body = {
            filter: { division: values?.departmentname?.id }
        };

        try {
            const res = await commonService.postServiceWithParams('/task-master/list', body, {
                per_page: 50,
                page: 1,
                sort_by: '',
                sort_order: ''
            });

            const result = res?.data?.results?.map((item: any) => ({
                name: item?.task_name,
                id: item?.id,
                description: item?.task_description
            }));

            setTaskNameList(result);
        } catch (err) {
            console.error('Error fetching task names:', err);
        } finally {
        }
    }, []);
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
                setDepartmentOptions(result);
            })
            .catch((err) => {});
    };

    const getTaskDetails = (id: any) => {
        setisLoading(true);
        commonService
            .getServices(`/task/${id}`)
            .then((res: any) => {
                const taskData = res?.data;

                setUpdateValue('department', {
                    id: taskData?.department?.id,
                    name: taskData?.department?.department_name
                });
                setUpdateValue('claimNumber', taskData?.file_number || '');
                fetchFullTree(taskData?.file_number);
                setUpdateValue('departmentname', {
                    id: taskData?.division?.id,
                    name: taskData?.division?.division_name
                });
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
                setUpdateValue('fileType', {
                    id: taskData?.file_type?.id,
                    name: taskData?.file_type?.name
                });
                setUpdateValue('stepName', {
                    id: taskData?.step?.id,
                    name: taskData?.step?.step_name
                });

                props.onWatchersFetched(taskData?.watchers);

                const getWatchers: any = taskData?.watchers?.map((watcher: any) => watcher?.id);
                setSelectedWatchers(getWatchers);
                setUpdateValue('username', taskData?.user?.account_name || '');
                setUserDetails(taskData?.user?.user_name || '');
                setTeambyAPI(taskData?.team?.team_name);
                setUserbyAPI(taskData?.assigned_to?.account_name);
                set2TeambyAPI(taskData?.team?.team_name);
                set2UserbyAPI(taskData?.user?.account_name);

                const assigne: any = { name: taskData?.assigned_to?.account_name, id: taskData?.assigned_to?.id, user: 'user' };

                const teamName = {
                    name: taskData?.team?.team_name,
                    id: taskData?.team?.id,
                    user: 'team'
                };

                if (taskData?.assigned_to?.account_name && taskData?.team) {
                    setAssignmentType('Teams');
                    setUpdateValue('teamName', teamName);
                    setSelectedAssignee(teamName);
                    setUpdateValue('assignedname', assigne);
                } else if (taskData?.assigned_to?.account_name) {
                    setAssignmentType('Users');
                    setSelectedAssignee(assigne);
                    setUpdateValue('assignedname', assigne);
                } else if (taskData?.team?.team_name) {
                    setAssignmentType('Teams');
                    setUpdateValue('teamName', teamName);
                    setSelectedAssignee(teamName);
                } else {
                    setAssignmentType('Teams');
                    setUpdateValue('teamName', null);
                    setUpdateValue('assignedname', null);
                }

                setAssignmentOptions(taskData?.assigned_to?.account_name ? assigneList : teamList);
                setSelectedFileNode(taskData?.folder?.id);
                const getLinkedListAPI: any = taskData?.linked_task?.map((task: any) => task?.id);

                setSelectedTasks(getLinkedListAPI);
                const input = taskData?.created_at;
                const formattedDueIn = new Date(input).toLocaleDateString('en-US').replace(/\//g, '-');

                setCreatedDate(convertOnlyDateFormat(taskData?.created_at));
                const formattedDueDate = stripToUTCDate(taskData?.due_date);
                // Ensure you convert ISO string to Date
                setUpdateValue('endDate', formattedDueDate);

                setisLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching task details:', err);
                setisLoading(false);
            });
    };

    useEffect(() => {
        if (props?.createdTaskId?.id) {
            getAssigneList();
            getTeamsList();
        }
    }, [props?.createdTaskId?.id]);

    // const minDate = new Date();

    // minDate.setMonth(prevMonth);
    // minDate.setFullYear(prevYear);
    // useEffect(() => {
    //     setUpdateValue('claimNumber', file?.file_number);
    // }, [file, setUpdateValue]);

    // useEffect(() => {
    //     setUpdateValue('fromUser', userDetails?.account_name);
    // }, [userDetails?.account_name, setUpdateValue]);

    useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
.p-cascadeselect-panel .p-cascadeselect-items .p-cascadeselect-sublist {
            max-height: 218px;
            overflow-y: auto;
        }
    `;
        document.head.appendChild(style);
        getDrawers();
        getStatusOptions();
        setUpdateValue('fromUser', userDetails?.account_name);
        setUpdateValue('claimNumber', file?.file_number);

        return () => {
            document.head.removeChild(style);
        };
    }, []);

    useEffect(() => {
        getDepartmentNameList();
        getTaskName();
    }, [values?.departmentname]);

    const handleStatusBlock = (e: any) => {
        handleChange(e);
        setSelectStatus(e?.target?.value?.id);
        if (e?.target?.value?.id === '6cee78db-2a68-11f0-a13b-7412b39519e3') {
            setUpdateValue('assignedname', null);
            setUpdateValue('teamName', null);
            setSelectedAssignee(null);
            setTeambyAPI('');
            setUserbyAPI('');
        }
    };
    const convertToTreeData1 = (nodes: any) => {
        const leaf = (node: any) => {
            // If it's a folder and has no subfolders or if it's a folder under "Temp" directory
            if (node?.folder_path?.includes('Temp') && node?.folder_name !== 'Temp') {
                return true; // Always true for 'Temp' folder path
            }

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

    const fetchFullTree = (claimNumber: string) => {
        if (claimNumber.length === 0) {
            setTreeData([]);
            return;
        }
        setLoadingTree(true);
        if (claimNumber.length >= 3 && !file) {
            const body = { file_number: claimNumber };

            // commonService
            //     .postService('/folder/full-tree', body )
            //     .then((res)=>{
            //         console.group('fullTree:--', res.data);
            //     })
            //     .catch((err)=>{
            //         showError(err.message);
            //     })

            commonService
                .postServiceWithParams('/folder/list/', body, {
                    per_page: 10,
                    page: 1,
                    sort_order: 'asc',
                    sort_by: 'updated_at',
                    search: claimNumber
                })
                .then((res) => {
                    const claimFolderId = res.data.results[0]?.id;
                    commonService
                        .getServices(`/folder/${claimFolderId}/full-tree`)
                        .then((res) => {
                            const convertedTreeData = convertToTreeData1([res.data]);
                            setRootId(convertedTreeData[0]?.key);
                            setTreeData(convertedTreeData[0]?.children);
                            setLoadingTree(false);
                        })
                        .catch((err) => {
                            // showError(err.message);
                            setLoadingTree(false);
                        });
                })
                .catch((err) => {
                    showError(err.message);
                    setLoadingTree(false);
                });
        }
    };

    const nodeTemplate4 = (node: any, options: any) => {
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
            labelParts.push({ text: truncatedDisplayName + `\u0020(${node?.data?.pages_count})`, style: { fontWeight: 'bold', fontSize: '15px' } });
            fullLabel = node.label + `\u0020(${node?.data?.pages_count})`;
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

    return (
        <div className="p-3 w-full">
            <Toast ref={toast} key="Task Toast"></Toast>
            <TaskDescriptionDialog viewvisible={viewvisible} setViewvisible={setViewvisible} departmentId={values?.departmentname?.id} getTaskNameRefresh={getTaskName} />
            {isloading && <Loader />}
            <div className="w-full">
                <form onSubmit={handleSubmit}>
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
                                                options={departmentDefault}
                                                optionLabel="name"
                                                // optionValue="id"
                                                placeholder="Flow"
                                                className="w-full "
                                                name="department"
                                                disabled={true} // Disable the dropdown
                                                // disabled={disable ? true : false}
                                            />
                                            {errors.department && <p className="text-red-500">{errors.department}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <label htmlFor="claimNumber" className="text-900 font-semibold">
                                                File Number
                                            </label>
                                            <InputText
                                                id="claimNumber"
                                                type="text"
                                                placeholder="Claim/File Number"
                                                value={file?.file_number ? file?.file_number : values?.claimNumber}
                                                onChange={(e) => {
                                                    setTreeData([]);
                                                    handleChange(e);
                                                    fetchFullTree(e?.target?.value);
                                                }}
                                                name="claimNumber"
                                                maxLength={20}
                                                disabled={!myTaskEditForms}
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
                                                onChange={handleChange}
                                                options={departmentnameoptions}
                                                optionLabel="name"
                                                placeholder="Department"
                                                className="w-full "
                                                name="departmentname"
                                                filter
                                                disabled
                                                // disabled={disable ? true : false}
                                            />
                                            {errors.departmentname && <p className="text-red-500">{errors.departmentname}</p>}
                                        </div>
                                        <div className="col-6 field">
                                            <div style={{ display: 'flex' }}>
                                                <label htmlFor="taskname" className="text-900 font-semibold">
                                                    Task Name <span className="text-red-500">*</span>
                                                </label>
                                                <Tooltip target=".add-icon" />

                                                <div
                                                    className="add-icon"
                                                    data-pr-tooltip={myTaskEditForms ? 'Add new item' : 'Permission denied'}
                                                    style={{
                                                        paddingLeft: '5px',
                                                        marginBottom: '8px',
                                                        cursor: myTaskEditForms ? 'pointer' : 'not-allowed',
                                                        opacity: myTaskEditForms ? 1 : 0.5
                                                    }}
                                                    onClick={() => myTaskEditForms && setViewvisible(true)}
                                                >
                                                    <i className="pi pi-plus" />
                                                </div>
                                            </div>

                                            <Dropdown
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
                                                disabled={!myTaskEditForms}
                                            />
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
                                                rows={5}
                                                cols={30}
                                                // autoResize
                                                value={values?.taskDescription}
                                                name="taskDescription"
                                                disabled={true}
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
                                                onChange={(e) => handleStatusBlock(e)}
                                                options={statusList}
                                                optionLabel="name"
                                                // optionValue="value"
                                                placeholder="Status"
                                                className="w-full "
                                                name="statusList"
                                                // disabled={disable ? true : false}
                                            />
                                            {errors.statusList && <p className="text-red-500">{errors.statusList}</p>}
                                        </div>

                                        <div className="col-6 field mt-0">
                                            <label htmlFor="filetype" className="text-900 font-semibold">
                                                File Type <span className="text-red-500">*</span>
                                            </label>
                                            <Dropdown id="filetype" value={values?.fileType} onChange={handleChange} options={FileTypeoptions} optionLabel="name" placeholder="File Type" className="w-full " name="fileType" filter disabled />

                                            {errors.fileType && <p className="text-red-500">{errors.fileType}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <label htmlFor="stepName" className="text-900 font-semibold">
                                                Step <span className="text-red-500">*</span>
                                            </label>
                                            <Dropdown
                                                id="stepName"
                                                value={values?.stepName}
                                                onChange={(e) => handleChange({ target: { name: 'stepName', value: e.value } })}
                                                name="stepName"
                                                options={steplist}
                                                disabled={disable || !values.departmentname}
                                                optionLabel="name"
                                                placeholder="Step"
                                                className="w-full"
                                                filter
                                                virtualScrollerOptions={{ itemSize: 38 }}
                                            />
                                            {errors.stepName && <p className="text-red-500">{errors.stepName}</p>}
                                        </div>

                                        <div className="col-6 field mt-0">
                                            <label htmlFor="watchers" className="text-900 font-semibold">
                                                Watchers
                                            </label>
                                            <div className="multiselect-tooltip-watchers" data-tooltip-id="watchers-tooltip">
                                                {' '}
                                                <MultiSelect
                                                    id="watchers"
                                                    value={selectedWatchers}
                                                    options={watcherOptions}
                                                    onChange={(e) => setSelectedWatchers(e.value)}
                                                    optionLabel="name"
                                                    optionValue="id"
                                                    placeholder="Watchers"
                                                    className="w-full"
                                                    maxSelectedLabels={4}
                                                    filter
                                                    filterBy="name"
                                                    onFilter={(event) => {
                                                        setDropdownWatchers(event?.filter);
                                                    }}
                                                    disabled={!myTaskEditForms}
                                                />
                                            </div>

                                            <Tooltip target=".multiselect-tooltip-watchers" position="top">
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
                                                    'No Watcher selected'
                                                )}
                                            </Tooltip>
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
                                                    maxSelectedLabels={4}
                                                    filter
                                                    onFilter={(event) => {
                                                        setDropdownLinkedList(event?.filter);
                                                    }}
                                                />
                                            </div>

                                            <Tooltip target=".multiselect-tooltip" position="top">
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
                                                    'No tasks selected'
                                                )}
                                            </Tooltip>
                                        </div>

                                        <div className="col-6 field mt-0">
                                            <label htmlFor="fromUser" className="text-900 font-semibold">
                                                From User <span className="text-red-500">*</span>
                                            </label>
                                            <InputText id="fromUser" type="text" onChange={handleChange} placeholder="From" value={userDetailAPI || ''} disabled />
                                        </div>
                                        <div className="col-6 field mt-0">
                                            {/* Assignment Type Selector */}
                                            <div className="field" style={{ position: 'relative' }}>
                                                <label className="text-900 font-semibold">Assigned Type{values?.statusList?.id !== '6cee78db-2a68-11f0-a13b-7412b39519e3' && <span className="text-red-500"> *</span>}</label>

                                                <Dropdown
                                                    value={assignmentType}
                                                    options={['Users', 'Teams']}
                                                    onChange={(e) => {
                                                        const type = e.value;
                                                        setAssignmentType(type);
                                                        if (type === 'Users') {
                                                            getAssigneList();
                                                        }
                                                        setAssignmentOptions(type === 'Users' ? assigneList : teamList);
                                                        setSelectedAssignee(null); // reset selection
                                                        setUpdateValue('assigned_type', type); // optional backend value
                                                        setUpdateValue('teamName', null);
                                                        setUpdateValue('assignedname', null);

                                                        if (type === 'Users') {
                                                            setTeambyAPI('');
                                                        } else {
                                                            setUserbyAPI('');
                                                        }
                                                    }}
                                                    placeholder="Select Assignment Type"
                                                    className="w-full md:w-[70%]"
                                                    disabled={values?.statusList?.id === '6cee78db-2a68-11f0-a13b-7412b39519e3' || !myTaskEditForms}
                                                />
                                            </div>
                                        </div>
                                        <div className="col-6 field mt-0">
                                            {/* Users Dropdown */}
                                            <div style={{ position: 'relative' }}>
                                                <label className="text-900 font-semibold">Assigned To {values?.statusList?.id !== '6cee78db-2a68-11f0-a13b-7412b39519e3' && <span className="text-red-500"> *</span>}</label>
                                                {assignmentType == 'Users' ? (
                                                    <>
                                                        {' '}
                                                        <Dropdown
                                                            value={assignmentType === 'Users' ? selectedAssignee : null}
                                                            options={assigneList}
                                                            optionLabel="name"
                                                            onChange={(e) => {
                                                                if (assignmentType === 'Users') {
                                                                    setSelectedAssignee(e.value);
                                                                    setUpdateValue('teamName', null);
                                                                    setSelectedOption(e.value);
                                                                    setUpdateValue('assignedname', e.value);
                                                                    setTeambyAPI('');
                                                                }
                                                            }}
                                                            placeholder="Select a User"
                                                            className="w-full md:w-[70%]"
                                                            filter
                                                            onFilter={(event) => {
                                                                setDropdownUser(event?.filter);
                                                            }}
                                                            disabled={values?.statusList?.id === '6cee78db-2a68-11f0-a13b-7412b39519e3' || assignmentType !== 'Users'}
                                                        />
                                                    </>
                                                ) : (
                                                    <>
                                                        <InputText id="fromUser" type="text" value={getUserbyApi || '-'} disabled />
                                                    </>
                                                )}
                                            </div>
                                            {errors.assigneeValidation && <p className="text-red-500">{errors.assigneeValidation}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            {/* Teams Dropdown */}
                                            <div style={{ position: 'relative' }}>
                                                <label className="text-900 font-semibold">Team {values?.statusList?.id !== '6cee78db-2a68-11f0-a13b-7412b39519e3' && <span className="text-red-500"> *</span>}</label>
                                                {assignmentType == 'Teams' ? (
                                                    <>
                                                        {' '}
                                                        <Dropdown
                                                            value={assignmentType === 'Teams' ? selectedAssignee : null}
                                                            options={teamList}
                                                            optionLabel="name"
                                                            onChange={(e) => {
                                                                if (assignmentType === 'Teams') {
                                                                    setSelectedAssignee(e.value);
                                                                    setSelectedOption(e.value);
                                                                    setUpdateValue('teamName', e.value);
                                                                    setUpdateValue('assignedname', null);
                                                                    setUserbyAPI('');
                                                                }
                                                            }}
                                                            placeholder="Select a Team"
                                                            className="w-full md:w-[70%]"
                                                            filter
                                                            onFilter={(event) => {
                                                                setDropdownTeams(event?.filter);
                                                            }}
                                                            disabled={values?.statusList?.id === '6cee78db-2a68-11f0-a13b-7412b39519e3' || assignmentType !== 'Teams'}
                                                        />
                                                    </>
                                                ) : (
                                                    <>
                                                        <InputText id="fromUser" type="text" value={getTeambyApi || '-'} disabled />
                                                    </>
                                                )}
                                            </div>

                                            {/* Error message (only once, regardless of selection type) */}
                                            {errors.assigneeValidation && <p className="text-red-500">{errors.assigneeValidation}</p>}
                                        </div>
                                        {/* <div className="col-6 field mt-0">
                                            <div className="field" style={{ position: 'relative' }}>
                                                <label htmlFor="cs-city" className="text-900 font-semibold">
                                                    Assigned To <span className="text-red-500">*</span>
                                                </label>
                                               

                                                <CascadeSelect
                                                    id="assignedname"
                                                    inputId="cs-city"
                                                    value={selectedValue}
                                                    onChange={(e: any) => {
                                                        setUserOrTeam(e?.value?.user);
                                                        setSelectedValue(e.value);
                                                        setUpdateValue('assignedname', e?.value);
                                                    }}
                                                    options={options}
                                                    optionLabel="label"
                                                    optionGroupLabel="label"
                                                    optionGroupChildren={['children']} // ✅ FIXED LINE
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
                                                Date Initiated <span className="text-red-500">*</span>
                                            </label>
                                            <InputText
                                                id="startDate"
                                                value={createdDate}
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
                                                // inputId="endDate"
                                                placeholder="Due Date"
                                                value={values?.endDate}
                                                minDate={new Date()}
                                                // onChange={handleChange}
                                                onChange={handleChange}
                                                name="endDate"
                                                disabled={!myTaskEditForms}
                                                // disabled={disable ? true : false}
                                            ></Calendar>
                                            {errors?.endDate && <p className="text-red-500">{errors?.endDate}</p>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-content-end gap-4">
                                    <button type="submit" className="p-button p-component p-button-primary">
                                        Update
                                    </button>
                                </div>
                            </div>
                            {!file && (
                                <div className="ml-6" style={{ width: '150vw', height: '65vh' }}>
                                    <h5>Select Document</h5>
                                    <div className="w-full h-full surface-100 overflow-auto">
                                        <Tree
                                            value={treeData}
                                            nodeTemplate={nodeTemplate4}
                                            selectionMode="single"
                                            style={{ backgroundColor: 'transparent', border: 'none' }}
                                            onSelectionChange={(e) => {
                                                onSelectionHandle(e);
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
                </form>
            </div>
        </div>
    );
}

export default CreateTask;
