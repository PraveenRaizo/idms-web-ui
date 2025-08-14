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
import { CreateTaskSaveValidation, TaskNotesValidation, TaskValidationSchema } from '@/app/hooks/validateRules';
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
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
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

function ViewTask(props: any) {
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [linkedTaskOptions, setLinkedTaskOptions] = useState<any>();
    const [selectedFileNode, setSelectedFileNode] = useState<any>();
    const [rootId, setRootId] = useState<string>('');

    const [treeData, setTreeData] = useState<any>([]);
    // const [showTask, setShowTask] = useState(false);

    const [showRightSide, setShowRightSide] = useState(false);

    const toast = useRef<Toast | null>(null);

    const [FileTypeoptions, setFileTypeOptions] = useState<any>([]);

    const [loadingTree, setLoadingTree] = useState(false);
    const [tasknamelist, setTaskNameList] = useState<any>();
    const [isloading, setisLoading] = useState<any>(false);

    // let [taskResponse, setTaskResponse] = useState<any>(null);
    const [selectedWatchers, setSelectedWatchers] = useState([]);

    const [steplist, setStepList] = useState<any>();
    const [assigneList, setAssigneList] = useState<any>();
    const [teamList, setTeamList] = useState<any>();
    const [createdTaskId, setCreatedTaskId] = useState(null);

    const [statusList, setStatusList] = useState<[StatusType]>();
    const [departmentnameoptions, setDepartmentNameOptions] = useState<any>();

    const [selectedTasks, setSelectedTasks] = useState([]); // 'Form5' selected by default
    const [createdDate, setCreatedDate] = useState<string>('');
    const router = useRouter();
    const [getUserbyApi, setUserbyAPI] = useState<any>('');
    const [getTeambyApi, setTeambyAPI] = useState<any>('');
    const [assignmentType, setAssignmentType] = useState<string>('');
    // const [FileTypeoptions, setFileTypeOptions] = useState<any[]>([]);

    // const { addTask, editTask, closeDialog, dialogConfig, selectedTask, members } = useContext(TaskContext);
    const notes = [
        { name: 'Christopher Nolen', date: '09/17/2024 2:20 PM', description: 'Policy mapped and updated ' },
        { name: 'Laura Mercy', date: '08/15/2024 4:32 AM', description: 'Claim is not bound a policy.Please check' }
        // { name: 'Christopher Nolen', date: '2024/09/15', time: '2:20 PM', description: 'Policy mapped and updated' }
    ];

    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);

    const [viewvisible, setViewvisible] = useState<boolean>(false);
    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');

    const [userDetailAPI, setUserDetails] = useState<string>('');

    const [PriorityOptions, setPriorityOptions] = useState([
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 },
        { label: '4', value: 4 }
    ]);

    useEffect(() => {
        setisLoading(true);
    }, []);

    useEffect(() => {
        if (assigneList && teamList && props?.createdTaskId?.id) {
            const teamUser: any[] = [
                { name: 'Users', list: assigneList },
                { name: 'Teams', list: teamList }
            ].filter((group) => group.list && group.list.length > 0);

            getTaskDetails(props?.createdTaskId?.id);
        }
    }, [assigneList, teamList, props?.createdTaskId?.id]);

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
        endDate: ''
    };

    interface CreateTaskNoteProps {
        setShowTask: Dispatch<SetStateAction<boolean>>;
        // Add other props as needed
    }
    const currentFolder = props?.currentFolder;
    const activeKey = props?.activeKey;
    const { setcreatedTaskId } = props;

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

        commonService
            .postServiceWithParams(`/folder-type/list`, { filter: { department: values?.department?.id } }, params)
            .then((res: any) => {
                const result = res?.data?.results;
                const total = res?.data?.pagination?.total;

                setFileTypeOptions(result);

                fileMarkPageRef.current = page;
            })
            .catch((err) => {
                console.error('Error fetching file types:', err);
            })
            .finally(() => {});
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

    const handleTaskSave = () => {};
    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(initialValue, handleTaskSave, CreateTaskSaveValidation);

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
    const getAssigneList = useCallback(() => {
        const body = {
            filter: {
                division: values?.departmentname?.id
            }
        };
        const params = {
            per_page: 50
        };

        commonService
            .postServiceWithParams(`/team/division`, body, params)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => ({
                    name: item?.account?.account_name,
                    id: item?.account?.id,
                    user: 'user'
                }));
                setAssigneList(result);
            })
            .catch((err) => {
                console.error('Error fetching assignee list:', err);
            });
    }, []);
    const getTeamsList = () => {
        const body = {
            filter: {
                created_by: ''
            }
        };
        const params = {
            per_page: 50
        };

        commonService
            .postServiceWithParams(`/team/list`, body, params)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.team_name,
                        id: item?.id,
                        user: 'team'
                    };
                });
                setTeamList(result);
            })
            .catch((err) => {});
    };
    const getStepList = useCallback((id: any) => {
        const body = {
            filter: {
                is_active: true,
                department: id
            }
        };

        const queryParams = {
            per_page: '50',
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
            per_page: '50',
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: ''
        };

        commonService
            .postServiceWithParams(`/accounts/list`, {}, queryParams)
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
            search: ''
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

    const getTaskDetails = (id: any) => {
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
                const getWatchers: any = taskData?.watchers?.map((watcher: any) => watcher?.id);
                setSelectedWatchers(getWatchers);
                setUpdateValue('username', taskData?.user?.account_name || '');
                setUserDetails(taskData?.user?.user_name || '');

                setTeambyAPI(taskData?.team?.team_name);
                setUserbyAPI(taskData?.assigned_to?.account_name);
                setSelectedFileNode(taskData?.folder?.id);

                const getLinkedListAPI: any = taskData?.linked_task?.map((task: any) => task?.id);

                setSelectedTasks(getLinkedListAPI);
                setSelectedTasks(getLinkedListAPI);
                const input = taskData?.created_at;
                const formattedDueIn = new Date(input).toLocaleDateString('en-US').replace(/\//g, '-');
                if (taskData?.assigned_to?.account_name && taskData?.team) {
                    setAssignmentType('Teams');
                } else if (taskData?.assigned_to?.account_name) {
                    setAssignmentType('Users');
                } else {
                    setAssignmentType('Teams');
                }
                setCreatedDate(formattedDueIn);
                const formattedDueDate = new Date(taskData?.due_date).toLocaleDateString('en-US');
                // Ensure you convert ISO string to Date
                setUpdateValue('endDate', new Date(taskData?.due_date));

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

        getStatusOptions();
        setUpdateValue('fromUser', userDetails?.account_name);
        setUpdateValue('claimNumber', file?.file_number);

        return () => {
            document.head.removeChild(style);
        };
    }, []);
    useEffect(() => {
        getFileType();
        // getStepList(values?.departmentname?.id);
        getStepList('344debed-15fc-43a4-bbd6-27e0cbbfcdd7');
        getWatchersList();
        getLinkedTaskList();
    }, []);
    useEffect(() => {
        getDepartmentNameList();
        getTaskName();
    }, [values?.departmentname]);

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
        setLoadingTree(true);
        if (claimNumber.length === 0) {
            setTreeData([]);
            return;
        }
        if (claimNumber.length >= 3 && !file) {
            // console.log('fullTree:----', claimNumber);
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
                    // console.log('search result:----', res.data.results[0].id);
                    const claimFolderId = res.data.results[0]?.id;
                    commonService
                        .getServices(`/folder/${claimFolderId}/full-tree`)
                        .then((res) => {
                            // console.log('fullTree:----res----', res.data);
                            const convertedTreeData = convertToTreeData1([res.data]);
                            // console.log('convertedTreeData:----', convertedTreeData[0]?.children);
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
                });
        }
    };

    const fetchTreeOptions = async () => {
        setisLoading(true);
        const apiCallPromise = commonService
            .getServices(`/file-tree/settings-list-all`)
            .then((res) => {
                const data = res.data;
                // setSettingsData(data);

                const folderSettings = data.find((setting: any) => setting.name === 'Folder Node Appearance')?.file_tree_options || [];
                setSelectedFolderOptions(folderSettings.map((option: any) => option.name));

                const documentSetting = data.find((setting: any) => setting.name === 'Document Node Apperance')?.file_tree_options[0]?.name || '';
                setSelectedDocumentOption(documentSetting);

                const autoExpandSetting = data.find((setting: any) => setting.name === 'Auto Expand Level')?.file_tree_options[0]?.name || '';

                const filesetting = data.find((setting: any) => setting.name === 'File View')?.file_tree_options[0]?.name || '';

                // if (filesetting === 'Tree View') {
                //     setTreeView(true);
                // }
                setisLoading(false);
            })
            .catch((error) => {
                showError(error.message);
                setisLoading(false);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        // setLoading(false);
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
        // console.log('nodes: ', nodes)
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
                                                Flow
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
                                                    handleChange(e);
                                                    fetchFullTree(e?.target?.value);
                                                }}
                                                name="claimNumber"
                                                maxLength={20}
                                                disabled={true}
                                            />
                                            {errors?.claimNumber && <p className="text-red-500">{errors.claimNumber}</p>}
                                        </div>

                                        <div className="col-6 field mt-0">
                                            <label htmlFor="departmentname" className="text-900 font-semibold">
                                                Department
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
                                                disabled={true}
                                                // disabled={disable ? true : false}
                                            />
                                            {errors.departmentname && <p className="text-red-500">{errors.departmentname}</p>}
                                        </div>
                                        <div className="col-6 field">
                                            <div style={{ display: 'flex' }}>
                                                <label htmlFor="taskname" className="text-900 font-semibold">
                                                    Task Name
                                                </label>
                                                <div aria-disabled style={{ visibility: !values?.departmentname?.id ? 'hidden' : 'visible', paddingLeft: '5px', marginBottom: '8px', cursor: 'none' }} onClick={() => setViewvisible(true)}>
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
                                                disabled={true}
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
                                                Task Description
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
                                                // disabled={disable ? true : false}
                                                maxLength={300}
                                                style={{ resize: 'none' }}
                                                disabled={true}
                                            />
                                            {errors.taskDescription && <p className="text-red-500">{errors.taskDescription}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <label htmlFor="prioritylist" className="text-900 font-semibold">
                                                Priority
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
                                                disabled={true}
                                                // disabled={dialogConfig?.newTask ? false : true}
                                            />
                                            {errors.prioritylist && <p className="text-red-500">{errors.prioritylist}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <label htmlFor="statusList" className="text-900 font-semibold">
                                                Status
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
                                                disabled={true}
                                                // disabled={disable ? true : false}
                                            />
                                            {errors.statusList && <p className="text-red-500">{errors.statusList}</p>}
                                        </div>

                                        <div className="col-6 field mt-0">
                                            <label htmlFor="filetype" className="text-900 font-semibold">
                                                File Type
                                            </label>
                                            <Dropdown id="filetype" value={values?.fileType} onChange={handleChange} options={FileTypeoptions} optionLabel="name" placeholder="File Type" className="w-full " name="fileType" filter disabled={true} />

                                            {errors.fileType && <p className="text-red-500">{errors.fileType}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <label htmlFor="stepName" className="text-900 font-semibold">
                                                Step
                                            </label>
                                            <Dropdown
                                                id="stepName"
                                                value={values?.stepName}
                                                onChange={(e) => handleChange({ target: { name: 'stepName', value: e.value } })}
                                                name="stepName"
                                                options={steplist}
                                                optionLabel="name"
                                                placeholder="Step"
                                                className="w-full"
                                                filter
                                                disabled={true}
                                            />
                                            {errors.stepName && <p className="text-red-500">{errors.stepName}</p>}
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
                                                    filter
                                                    disabled={true}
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

                                            {/* Unique data-tooltip-id for the Tooltip */}
                                            <div className="multiselect-tooltip" data-tooltip-id="linked-tasks-tooltip">
                                                <MultiSelect
                                                    id="linked_tasks"
                                                    value={selectedTasks}
                                                    options={linkedTaskOptions}
                                                    onChange={(e) => setSelectedTasks(e.value)}
                                                    optionLabel="name"
                                                    optionValue="id"
                                                    placeholder="Select Linked Tasks"
                                                    className="w-full"
                                                    filter
                                                    disabled={true}
                                                />
                                            </div>

                                            <Tooltip target=".multiselect-tooltip" position="top">
                                                {selectedTasks && selectedTasks.length > 0 && linkedTaskOptions && Array.isArray(linkedTaskOptions) ? (
                                                    <div>
                                                        <strong>Linked Tasks</strong>
                                                        <ul>
                                                            {selectedTasks.map((taskId: any) => {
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
                                                From User
                                            </label>
                                            <InputText id="fromUser" type="text" onChange={handleChange} placeholder="From" value={userDetailAPI || ''} disabled />
                                        </div>
                                        <div className="col-6 field mt-0">
                                            {/* Assignment Type Selector */}
                                            <div className="field" style={{ position: 'relative' }}>
                                                <label className="text-900 font-semibold">Assigned Type {values?.statusList?.id !== '6cee78db-2a68-11f0-a13b-7412b39519e3' && <span className="text-red-500"> *</span>}</label>

                                                <Dropdown value={assignmentType} options={['Users', 'Teams']} placeholder="Select Assignment Type" className="w-full md:w-[70%]" disabled={true} />
                                            </div>
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <div className="field" style={{ position: 'relative' }}>
                                                <label htmlFor="cs-city" className="text-900 font-semibold">
                                                    Assigned To
                                                </label>
                                                <>
                                                    <InputText id="fromUser" type="text" value={getUserbyApi || '-'} disabled />
                                                </>

                                                {errors.assignedname && <p className="text-red-500">{errors.assignedname}</p>}
                                            </div>
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <div className="field" style={{ position: 'relative' }}>
                                                <label htmlFor="cs-city" className="text-900 font-semibold">
                                                    Team
                                                </label>
                                                <>
                                                    <InputText id="fromUser" type="text" value={getTeambyApi || '-'} disabled />
                                                </>

                                                {errors.assignedname && <p className="text-red-500">{errors.assignedname}</p>}
                                            </div>
                                        </div>
                                        {/* <label htmlFor="assigned_to" className="text-900 font-semibold">
                                                    Assigned To  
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
                                                Date Initiated
                                            </label>
                                            <InputText
                                                id="startDate"
                                                value={createdDate}
                                                placeholder=" Date initiated"
                                                name="dateInitiated"
                                                disabled={true} // Makes it non-editable
                                            />
                                            {errors.dateInitiated && <p className="text-red-500">{errors.dateInitiated}</p>}
                                        </div>
                                        <div className="col-6 field mt-0">
                                            <label htmlFor="endDate" className="text-900 font-semibold">
                                                Due Date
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
                                                disabled={true}
                                                // disabled={disable ? true : false}
                                            ></Calendar>
                                            {errors?.endDate && <p className="text-red-500">{errors?.endDate}</p>}
                                        </div>
                                    </div>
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

export default ViewTask;
