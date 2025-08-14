'use client';
import { Calendar } from 'primereact/calendar';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import React, { Dispatch, SetStateAction, use, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
// import { TaskContext } from './context/taskcontext';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { commonService } from '@/app/helpers/common.service';
import { useAppSelector } from '@/store/page';
import { CreateTaskSaveValidation, TaskNotesValidation } from '@/app/hooks/validateRules';
import useForm from '@/app/hooks/useForm';
import { showError, showInfo, showSuccess } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';
import { MultiSelect } from 'primereact/multiselect';
import { Tree } from 'primereact/tree';
import { Tooltip } from 'primereact/tooltip';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { useRouter } from 'next/navigation';

import { useDispatch, useSelector } from 'react-redux';
import { Card } from 'primereact/card';
import { setViewTaskID } from '@/store/slices/view.TaskId.slice';
import { Button } from 'primereact/button';
import { resetTaskRoutingState } from '@/store/slices/task.route.slice';
import { Divider } from 'primereact/divider';
import { Dialog } from 'primereact/dialog';
import ViewLinkedTaskDialog from './ViewLinkedTaskDialog';
import { Checkbox } from 'primereact/checkbox';
import { tempID } from '@/utils/tempId';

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

function ViewTask(props: any) {
    const [title, setTitle] = useState('');
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [linkedTaskOptions, setLinkedTaskOptions] = useState<any>();
    const [selectedFileNode, setSelectedFileNode] = useState<any>();
    const [expandedKeys, setExpandedKeys] = useState<any>({});
    const [treeData, setTreeData] = useState<any>([]);
    const [loadingTree, setLoadingTree] = useState(false);
    const [tasknamelist, setTaskNameList] = useState<any>();
    const [isloading, setisLoading] = useState<any>(false);
    // let [taskResponse, setTaskResponse] = useState<any>(null);
    const [selectedWatchers, setSelectedWatchers] = useState([]);
    const [selectedTasks, setSelectedTasks] = useState([]); // 'Form5' selected by default
    const [createdDate, setCreatedDate] = useState<string>('');
    const router = useRouter();
    const [getUserbyApi, setUserbyAPI] = useState<any>('');
    const [getTeambyApi, setTeambyAPI] = useState<any>('');
    const [assignmentType, setAssignmentType] = useState<string>('');
    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);
    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');
    const clickedTask = useSelector((state: any) => state);
    const [userDetailAPI, setUserDetails] = useState<string>('');
    // const [folderPermissions, setFolderPermissions] = useState([]);
    // const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const folderPermissions = useAppSelector((state: any) => state?.user?.folderFilePermissions);
    const permissionsLoaded = true;
    const [selectedLinkedTask, setSelectedLinkedTask] = useState<string | null>(null);
    const [isTempChecked, setIsTempChecked] = useState<boolean>(false);
    const userId = useAppSelector((state: any) => state?.user?.userdata?.id);

    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };
    const dispatch = useDispatch();
    const file = props?.file;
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

    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const routeMytask = useSelector((state: any) => state.taskRoute);
    useEffect(() => {
        setisLoading(true);
        return () => {
            dispatch(resetTaskRoutingState());
        };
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
    const handleTaskSave = () => {};
    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(initialValue, handleTaskSave, CreateTaskSaveValidation);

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

    useEffect(() => {
        if (permissionsLoaded && clickedTask?.viewtask?.clickedTask?.id) {
            getTaskDetails(clickedTask?.viewtask?.clickedTask?.id);
        }
    }, [clickedTask?.viewtask?.clickedTask?.id, permissionsLoaded]);

    const getTaskDetails = (id: any) => {
        setisLoading(true);
        commonService
            .getServices(`/task/${id}`)
            .then((res: any) => {
                const taskData = res?.data;
                setTitle(taskData?.task_id);
                setIsTempChecked(taskData?.is_temp);
                setUpdateValue('department', {
                    id: taskData?.department?.id,
                    name: taskData?.department?.department_name
                });
                setUpdateValue('claimNumber', taskData?.file_number || '');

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
                const input = taskData?.created_at;

                const formattedDueIn = convertDateFormat(input);
                setAssignmentType(taskData?.assigned_type);
                setCreatedDate(formattedDueIn);
                const formattedDueDate = convertDateFormat(taskData?.due_date);
                // Ensure you convert ISO string to Date
                setUpdateValue('endDate', formattedDueDate);
                if (taskData?.is_temp) {
                    fetchFullTree(taskData?.file_number, taskData?.folder?.id, tempID, taskData?.division?.id);
                } else {
                    fetchFullTree(taskData?.file_number, taskData?.folder?.id, taskData?.file_type?.id, taskData?.division?.id);
                }
                setisLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching task details:', err);
                setisLoading(false);
            });
    };

    useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
.p-cascadeselect-panel .p-cascadeselect-items .p-cascadeselect-sublist {
            max-height: 218px;
            overflow-y: auto;
        }
    `;
        document.head.appendChild(style);

        setUpdateValue('fromUser', userDetails?.account_name);
        setUpdateValue('claimNumber', file?.file_number);

        return () => {
            document.head.removeChild(style);
        };
    }, []);
    useEffect(() => {
        // getStepList(values?.departmentname?.id);
        getWatchersList();
        getLinkedTaskList();
    }, []);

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

    const fetchFullTree = (claimNumber: string, selectedNode?: string, file_type?: string, DepartmentID?: any) => {
        if (!claimNumber?.length) {
            setTreeData([]);
            setLoadingTree(false);
            return;
        }

        if (claimNumber.length >= 3 && !file) {
            setLoadingTree(true);

            // const body = {
            //     division: DepartmentID,
            //     file_number: claimNumber,
            //     folder_type: values?.fileType?.id || file_type // make sure this is an ID string
            // };

            const body = {
                ...(!values?.departmentname?.is_common && { division: values?.departmentname?.id }),
                file_number: claimNumber,
                folder_type: file_type // make sure this is an ID string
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
                        // setRootId(rootNode?.key);
                        setTreeData(rootNode?.children || []);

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
                })
                .catch((err) => {
                    showError(err?.message || 'Failed to fetch full tree');
                    setTreeData([]);
                })
                .finally(() => {
                    setLoadingTree(false);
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

    const handleLinkedTaskOpen = (taskId: string) => {
        setSelectedLinkedTask(taskId);
    };

    const handleLinkedTaskClose = () => {
        setSelectedLinkedTask(null); // closes the dialog
    };

    return (
        <>
            {' '}
            <Button
                label={`Back to ${routeMytask?.isEditingMyTask ? 'My Task' : 'All Task'} `}
                link
                icon="pi pi-arrow-left"
                onClick={() => {
                    router.back();
                    dispatch(setViewTaskID(null));
                }}
                style={{ marginBottom: '1rem' }}
            />
            <div className="p-3 w-full bg-white p-3 px-5">
                <h3 className="flex align-items-center gap-2">
                    <span>{`View Task - ${title ? title : ''}`}</span>
                </h3>
                <Divider />
                {isloading && <Loader />}
                <div className="w-full">
                    <form>
                        <Card>
                            <div className="flex flex-row">
                                <div className="flex flex-column">
                                    <div className="flex flex-row">
                                        <div className="grid p-fluid formgrid ">
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    Flow <span className="text-red-500">*</span>
                                                </label>
                                                <InputText value={values?.department?.name || ''} readOnly className="w-full text-black" placeholder="-" />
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
                                                <InputText value={values?.fileType?.name || ''} readOnly className="w-full text-black" placeholder="-" title={values?.fileType?.name} />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    File Number <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    value={file?.file_number ? file?.file_number : values?.claimNumber || '-'}
                                                    readOnly
                                                    className="w-full text-black"
                                                    placeholder="-"
                                                    title={file?.file_number ? file?.file_number : values?.claimNumber}
                                                />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold">
                                                    Department <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    value={values?.departmentname?.name || ''}
                                                    readOnly
                                                    className="w-full text-black"
                                                    placeholder="-"
                                                    title={values?.departmentname?.name || ''}
                                                    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                                />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="claimNumber" className="text-900 font-semibold min-w-[80px]">
                                                    Step <span className="text-red-500">*</span>
                                                </label>

                                                <InputText
                                                    value={values?.stepName?.name || ''}
                                                    readOnly
                                                    className="w-full text-black"
                                                    placeholder="-"
                                                    title={values?.stepName?.name || ''}
                                                    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                                />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    Task Name <span className="text-red-500">*</span>
                                                </label>
                                                <InputText
                                                    value={values?.taskname?.name || ''}
                                                    readOnly
                                                    className="w-full text-black"
                                                    placeholder="-"
                                                    title={values?.taskname?.name || ''}
                                                    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                                />
                                            </div>

                                            <div className="col-12 field">
                                                <label htmlFor="taskDescription" className="text-900 font-semibold">
                                                    Task Description <span className="text-red-500">*</span>
                                                </label>
                                                <InputTextarea id="taskDescription" placeholder="Task Description" rows={5} cols={30} value={values?.taskDescription} name="taskDescription" readOnly={true} maxLength={300} style={{ resize: 'none' }} />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    Priority <span className="text-red-500">*</span>
                                                </label>
                                                <InputText value={values?.prioritylist || ''} readOnly className="w-full text-black" placeholder="-" />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="claimNumber" className="text-900 font-semibold min-w-[80px]">
                                                    Status <span className="text-red-500">*</span>
                                                </label>
                                                <InputText value={values?.statusList?.name || ''} readOnly className="w-full text-black" placeholder="-" />
                                            </div>

                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px] mt-1">Watchers:</label>
                                                <InputTextarea
                                                    value={
                                                        selectedWatchers?.length > 0 && Array.isArray(watcherOptions)
                                                            ? selectedWatchers
                                                                  .map((taskId) => {
                                                                      const task = watcherOptions?.find((option) => option.id === taskId);
                                                                      return task?.name || 'Unknown Task';
                                                                  })
                                                                  .join('\n')
                                                            : '-'
                                                    }
                                                    rows={3}
                                                    readOnly={true}
                                                    style={{ resize: 'none', width: '100%' }}
                                                />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px] mt-1">Linked Task:</label>
                                                {/* <InputTextarea
                                                    value={
                                                        selectedTasks?.length > 0 && Array.isArray(linkedTaskOptions)
                                                            ? selectedTasks
                                                                  .map((taskId) => {
                                                                      const task = linkedTaskOptions?.find((option) => option.id === taskId);
                                                                      return task?.name || 'Unknown Task';
                                                                  })
                                                                  .join('\n')
                                                            : '-'
                                                    }
                                                    rows={3}
                                                    readOnly={true}
                                                    style={{ resize: 'none', width: '100%' }}
                                                /> */}

                                                <div
                                                    style={{
                                                        width: '100%',
                                                        padding: '0.5rem',
                                                        border: '1px solid #ced4da',
                                                        borderRadius: '4px',
                                                        height: '4.5rem',
                                                        overflowY: 'scroll'
                                                    }}
                                                >
                                                    {selectedTasks?.length > 0 && Array.isArray(linkedTaskOptions) ? (
                                                        selectedTasks.map((taskId, index) => {
                                                            const task = linkedTaskOptions.find((option) => option.id === taskId);
                                                            return (
                                                                <div key={taskId}>
                                                                    <p
                                                                        style={{ color: '#0d6efd', textDecoration: 'underline', cursor: 'pointer', backgroundColor: 'transparent' }}
                                                                        onClick={(e) => {
                                                                            handleLinkedTaskOpen(taskId);
                                                                        }}
                                                                    >
                                                                        {task?.name || 'Unknown Task'}
                                                                    </p>
                                                                </div>
                                                            );
                                                        })
                                                    ) : (
                                                        <div>-</div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    From User <span className="text-red-500">*</span>
                                                </label>
                                                <InputText value={userDetailAPI || '-'} readOnly className="w-full text-black" placeholder="-" />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    Assigned Type <span className="text-red-500">*</span>{' '}
                                                </label>
                                                <InputText value={assignmentType || '-'} readOnly className="w-full text-black" placeholder="-" />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    {' '}
                                                    Assigned To <span className="text-red-500">*</span>
                                                </label>

                                                <InputText value={getUserbyApi || '-'} readOnly className="w-full text-black" placeholder="-" />
                                            </div>

                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    Date Initiated <span className="text-red-500">*</span>
                                                </label>
                                                <InputText value={createdDate || '-'} readOnly className="w-full text-black" placeholder="-" />
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label className="text-900 font-semibold min-w-[80px]">
                                                    Due Date <span className="text-red-500">*</span>
                                                </label>
                                                <InputText value={values?.endDate || '-'} readOnly className="w-full text-black" placeholder="-" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {!file && (
                                    <div style={{ width: '150vw', height: '65vh', overflowY: 'scroll' }}>
                                        {' '}
                                        <div className="ml-6" style={{ pointerEvents: 'none' }}>
                                            <h5>Selected Document</h5>
                                            <div className="w-full h-full surface-100 overflow-auto">
                                                <Tree
                                                    value={treeData}
                                                    nodeTemplate={nodeTemplate4}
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
                        </Card>
                    </form>
                </div>
                {/* <div className="flex justify-content-end gap-4">
                {' '}
                <Button
                
                    className="p-button p-component p-button-primary"
                    onClick={() => {
                        dispatch(setViewTaskID(clickedTask?.viewtask?.clickedTask?.id));
                        router.push(`/idms/tasks/edit_task`);
                        // window.location.href = '/idms/tasks/edit_task';
                    }}
                >
                    Edit
                </Button>
            </div> */}
            </div>
            {selectedLinkedTask && <ViewLinkedTaskDialog taskId={selectedLinkedTask} handleLinkedTaskClose={handleLinkedTaskClose} />}
        </>
    );
}

export default ViewTask;
