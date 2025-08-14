'use client';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { useState, useCallback, useRef, useEffect } from 'react';
import { Splitter, SplitterPanel } from 'primereact/splitter';
import { Tree, TreeCheckboxSelectionKeys, TreeExpandedKeysType, TreeMultipleSelectionKeys } from 'primereact/tree';
import { TreeNode } from 'primereact/treenode';
import { Dropdown } from 'primereact/dropdown';
import { v4 as uuidv4, validate } from 'uuid';
import { useRouter, useSearchParams } from 'next/navigation';
import { Toast } from 'primereact/toast';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { Checkbox } from 'primereact/checkbox';
import { FolderStructureValidation } from '@/app/hooks/validateRules';
import useForm from '@/app/hooks/useForm';
import IDMSLoader from '@/layout/IDMSLoader';
import autoMergeLevel1 from 'redux-persist/es/stateReconciler/autoMergeLevel1';
import Loader from '@/app/(main)/utilities/Loader';
import infinity from '../../../../../../public/layout/images/infinity.png';

interface Folder {
    id: string;
    folder_name: string;
    version: string;
    sub_folder_count: number;
    is_root: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    is_active: boolean;
    is_deleted: boolean;
    is_multiple: boolean;
    created_by: {
        id: string;
        account_name: string;
        user_name: string;
        email: string;
        otp: string;
        otp_expired_at: string;
        is_active: boolean;
        is_deleted: boolean;
        language: string;
        client: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
    };
    department: {
        id: string;
        department_name: string;
        code: string;
        department_description: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
        is_active: boolean;
        is_deleted: boolean;
    };
    sub_folder: Folder[]; // Nested subfolders
}

interface Departments {
    id: string;
    created_at: string;
    created_by: { id: string; account_name: string; email: string };
    department_description: string;
    department_name: string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const StructureInfo = () => {
    const searchParams = useSearchParams();
    const toast = useRef<Toast>(null);
    const [folders, setFolders] = useState<Folder[]>([]); // Folder structure
    const [rootFolderName, setRootFolderName] = useState<string>('');
    const [selectedFileKeys, setSelectedFileKeys] = useState<TreeMultipleSelectionKeys | TreeCheckboxSelectionKeys | null>(null);
    const [expandedKeys, setExpandedKeys] = useState<TreeExpandedKeysType>({ '0': true });
    const [status, setStatus] = useState<boolean>();
    const [version, setVersion] = useState<string>('');
    const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
    const [rootFolder, setRootFolder] = useState<Folder>({
        id: '100',
        folder_name: '',
        version: '',
        sub_folder_count: 0,
        is_root: true,
        created_at: '',
        updated_at: '',
        deleted_at: null,
        is_active: true,
        is_deleted: false,
        is_multiple: false,
        created_by: {
            id: '',
            account_name: '',
            user_name: '',
            email: '',
            otp: '',
            otp_expired_at: '',
            is_active: true,
            is_deleted: false,
            language: '',
            client: '',
            created_at: '',
            updated_at: '',
            deleted_at: null
        },
        department: {
            id: '',
            department_name: '',
            code: '',
            department_description: '',
            created_at: '',
            updated_at: '',
            deleted_at: null,
            is_active: true,
            is_deleted: false
        },
        sub_folder: []
    });
    const router = useRouter();
    const structureId = searchParams.get('id');
    const [department, setDepartment] = useState<string>('');
    const [departments, setDepartments] = useState<Departments[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [isMultiple, setIsMultiple] = useState(false);
    const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any[]>([]);
    const [folderType, setFolderType] = useState<string>('');

    const isViewMode = !!structureId;

    const departmentOptions = (departments || []).map((dept) => ({
        label: dept.department_name,
        value: dept.id
    }));

    const folderTypeOptions = (folderTypeOptionsData || []).map((type) => ({
        label: type.name,
        value: type.id
    }));

    const validateFolders = (foldersList: Folder[]): boolean => {
        let isValid: boolean = true;
        const errors: { [key: string]: string } = {};

        const validateFolder = (folder: Folder) => {
            if (!folder.folder_name.trim()) {
                errors[folder.id] = 'Folder name is required';
                isValid = false;
            }
            if (folder.sub_folder) {
                folder.sub_folder.forEach(validateFolder);
            }
        };

        foldersList.forEach(validateFolder);
        setValidationErrors(errors);
        return isValid;
    };

    useEffect(() => {
        // Fetch departments for dropdown
        const fetchDepartments = async () => {
            setLoading(true);
            const body = {};

            const awaitPromise = commonService
                .postService(`/department/list?per_page=10&page=1&sort_order=asc&sort_by=created_at`, body)
                .then((res) => {
                    setDepartments(res.data.results);
                })
                .catch((err: any) => {
                    showError(err?.message);
                });

            await Promise.all([awaitPromise, delay(500)]);
            setLoading(false);
        };

        fetchDepartments();
    }, []);

    useEffect(() => {
        // Fetch existing data if `structureId` is present (Edit mode)
        const fetchStructureData = async () => {
            if (structureId) {
                setLoading(true);

                const awaitPromise = commonService
                    .getServices(`/folder-structure/${structureId}`)
                    .then((res) => {
                        // setFolders(res.data);
                        const setParentIdsRecursively = (folders: Folder[], parentId: string | null): Folder[] => {
                            return folders.map((folder) => {
                                const updatedFolder = { ...folder };
                                if (folder.sub_folder && folder.sub_folder.length > 0) {
                                    updatedFolder.sub_folder = setParentIdsRecursively(folder.sub_folder, folder.id);
                                }
                                return updatedFolder;
                            });
                        };

                        // Add parent IDs to subfolders
                        const updatedSubFolders = setParentIdsRecursively(res.data.sub_folder, res.data.id);
                        setDepartment(res.data.department.department_name);
                        setVersion(res.data.version);
                        setRootFolder(res.data);
                        setFolders(updatedSubFolders);
                        setFolderType(res.data.folder_type.name);
                    })
                    .catch((err: any) => {
                        showError(err?.message);
                    });

                await Promise.all([awaitPromise, delay(500)]);
                setLoading(false);
            }
        };
        fetchStructureData();
    }, [structureId]);

    const getFolderTypes = (departmentId: string) => {
        commonService
            .postService(`/folder-type/list-department-folder-type`, {
                department: departmentId
            })
            .then((res) => {
                setFolderTypeOptionsData(res.data);
            })
            .catch((err: any) => {
                showError(err?.message);
            });
    };

    const structureSettings = () => {
        router.push('/idms/settings/folder_structure_settings');
    };

    const addFolder = useCallback((parentId: string | null) => {
        const newFolder: Folder = {
            id: uuidv4(),
            folder_name: '',
            version: '1.0.0',
            sub_folder_count: 0,
            is_root: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            deleted_at: null,
            is_active: true,
            is_deleted: false,
            is_multiple: false,
            created_by: { id: '', account_name: '', user_name: '', email: '', otp: '', otp_expired_at: '', is_active: true, is_deleted: false, language: '', client: '', created_at: '', updated_at: '', deleted_at: null },
            department: { id: '', department_name: '', code: '', department_description: '', created_at: '', updated_at: '', deleted_at: null, is_active: true, is_deleted: false },
            sub_folder: []
        };

        const addFolderRecursively = (foldersList: Folder[]): Folder[] => {
            return foldersList.map((folder) => {
                if (folder.id === parentId) {
                    return { ...folder, sub_folder: [...folder.sub_folder, newFolder], sub_folder_count: folder.sub_folder_count + 1 };
                }
                if (folder.sub_folder.length > 0) {
                    return { ...folder, sub_folder: addFolderRecursively(folder.sub_folder) };
                }
                return folder;
            });
        };

        setFolders((prevFolders) => {
            if (parentId === null) {
                // Add at the root level
                return [...prevFolders, newFolder];
            }
            return addFolderRecursively(prevFolders);
        });
    }, []);

    const updateFolderName = (id: string, name: string) => {
        const updateNameRecursively = (folders: Folder[]): Folder[] => {
            return folders.map((folder) => {
                if (folder.id === id) {
                    return { ...folder, folder_name: name };
                } else if (folder.sub_folder.length > 0) {
                    return { ...folder, sub_folder: updateNameRecursively(folder.sub_folder) };
                }
                return folder;
            });
        };

        setFolders((prevFolders) => updateNameRecursively(prevFolders));
    };

    const deleteFolder = useCallback((folderId: string) => {
        const deleteFolderRecursively = (items: Folder[]): Folder[] => {
            return items
                .filter((item) => item.id !== folderId)
                .map((item) => {
                    if (item.sub_folder.length > 0) {
                        const updatedSubFolders = deleteFolderRecursively(item.sub_folder);
                        // Check if the parent folder has any subfolders left, if not, mark it as leaf
                        return { ...item, sub_folder: updatedSubFolders, sub_folder_count: updatedSubFolders.length, leaf: updatedSubFolders.length === 0 };
                    }
                    return item;
                });
        };

        setFolders((prevFolders) => deleteFolderRecursively(prevFolders));
    }, []);

    const saveFolders = async () => {
        if (!validateFolders(folders)) {
            showError('Please ensure all folder name input boxes are not empty');
            return;
        }

        // Recursive function to build the folder structure without parentId
        const buildFolderTreeData = (folders: Folder[]): any[] => {
            return folders.map((folder) => ({
                folder_name: folder.folder_name,
                is_multiple: folder.is_multiple,
                sub_folder: folder.sub_folder?.length > 0 ? buildFolderTreeData(folder.sub_folder) : []
            }));
        };

        const folderTreeData = {
            folder_name: values.folder_name,
            sub_folder: buildFolderTreeData(folders)
            // isMultiple: false
        };

        const saveData = {
            department: values.department,
            version: values.version, // Pass the department ID
            folder_type: values.folderType,
            folderTreeData
        };

        setLoading(true);

        const body = saveData;
        const awaitPromise = commonService
            .postService(`/folder-structure/`, body)
            .then((res) => {
                showSuccess('Folder structure updated successfully');
                setTimeout(() => {
                    router.push('/idms/settings/folder_structure_settings');
                }, 500);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const { handleChange, handleSubmit, resetForm, values, errors } = useForm(
        {
            folder_name: '',
            version: '',
            department: '',
            folderType: ''
            // folders: folders,
        },
        saveFolders, // Callback after successful validation
        FolderStructureValidation // Validation function
    );

    const transformToTreeNode = (folders: Folder[]): TreeNode[] => {
        return folders.map((folder) => ({
            key: String(folder.id), // Ensure key is a string
            label: folder.folder_name || '', // Fallback label
            data: folder, // Store the folder data in the node
            // icon: 'pi pi-fw pi-folder',
            children: transformToTreeNode(folder.sub_folder || []), // Recursive transformation
            leaf: (folder.sub_folder_count && folder.sub_folder_count) > 0 ? false : true
        }));
    };

    const treeOptions: TreeNode[] = [
        {
            key: String(rootFolder.id),
            label: rootFolder.folder_name,
            // icon: 'pi pi-fw pi-folder',
            children: transformToTreeNode(folders),
            leaf: (rootFolder.sub_folder_count && rootFolder.sub_folder_count) > 0 ? false : true
        }
    ];

    // Handle checkbox change
    const handleCheckboxChange: any = (folderId: string, isChecked: boolean) => {
        // Update the folder's `isChecked` state in the folders list
        const updateFoldersCheckedState = (foldersList: Folder[]): Folder[] => {
            return foldersList.map((folder) => {
                if (folder.id === folderId) {
                    // Ensure root folder doesn't get is_multiple: true
                    return {
                        ...folder,
                        isChecked,
                        is_multiple: folder.id !== rootFolder.id && isChecked // Only set is_multiple to true for non-root folders
                    };
                }

                // Recursively update sub-folders
                if (folder.sub_folder?.length) {
                    return { ...folder, sub_folder: updateFoldersCheckedState(folder.sub_folder) };
                }

                return folder;
            });
        };

        // Update the selected folders list
        setSelectedFolders((prevSelectedFolders) => {
            if (isChecked) {
                // Add folderId to selectedFolders
                return [...prevSelectedFolders, folderId];
            } else {
                // Remove folderId from selectedFolders
                return prevSelectedFolders.filter((id) => id !== folderId);
            }
        });

        // Set isMultiple to true if more than one folder is selected
        setIsMultiple(false);

        // Update the folder state with the new checked state
        const updatedFolders = updateFoldersCheckedState(folders);
        setFolders(updatedFolders);
    };

    const renderFoldersOld = useCallback(
        (foldersList: Folder[], level = 1) => {
            return foldersList.map((folder: any, index) => {
                const isTopLevel = level === 1;
                const folderNumber = isTopLevel ? `${index + 1}. ` : ''; // Number top-level folders only

                return (
                    <div key={folder.id} style={{ marginLeft: '15px', marginTop: '10px' }}>
                        <div className="grid p-1">
                            <div style={{ fontWeight: 'bold' }} className="col-1">
                                {folderNumber}
                            </div>
                            <InputText value={folder.folder_name} maxLength={100} onChange={(e) => updateFolderName(folder.id, e.target.value)} placeholder="Enter folder name" style={{ flex: '1' }} className="col-9 p-inputtext-sm" />
                            <div className="col-1" style={{ cursor: 'pointer' }} onClick={(e) => addFolder(folder.id)}>
                                <i className="pi pi-plus p-2 mr-3" />
                            </div>
                            <div className="col-1">
                                <i className="pi pi-trash p-2" style={{ cursor: 'pointer' }} onClick={() => deleteFolder(folder.id)} />
                            </div>

                            <div className="col-1 mt-1">
                                <Checkbox inputId={`folder-checkbox-${folder.id}`} checked={folder.isChecked || false} onChange={(e: any) => handleCheckboxChange(folder.id, e.checked)} />
                            </div>
                        </div>
                        {folder.sub_folder && <div>{renderFolders(folder.sub_folder, level + 1)}</div>}
                    </div>
                );
            });
        },
        [addFolder, updateFolderName, deleteFolder]
    );

    const renderFolders = useCallback(
        (foldersList: Folder[], level = 1) => {
            const baseIndent = 15; // Indentation for each level

            return foldersList.map((folder: any, index) => {
                const isTopLevel = level === 1;
                const folderNumber = isTopLevel ? `${index + 1}. ` : ''; // Number top-level folders only

                return (
                    <div key={folder.id}>
                        {/* Parent Folder Row */}
                        <div
                            style={{
                                marginLeft: `${baseIndent * (level - 1)}px`, // Indent based on level
                                marginTop: '10px',
                                display: 'flex', // Flex layout for consistent alignment
                                alignItems: 'center', // Center items vertically
                                gap: '10px' // Consistent gap between elements
                            }}
                        >
                            {/* Folder Number */}
                            <div style={{ fontWeight: 'bold', minWidth: '30px', textAlign: 'right' }}>{folderNumber}</div>

                            {/* Input Box */}
                            <InputText
                                value={folder.folder_name}
                                maxLength={100}
                                onChange={(e) => updateFolderName(folder.id, e.target.value)}
                                placeholder="Enter folder name"
                                style={{
                                    flex: '1',
                                    minWidth: '200px',
                                    maxWidth: '300px'
                                }}
                                className="p-inputtext-sm"
                            />

                            {/* Add Folder Button */}
                            <div style={{ cursor: 'pointer', width: '30px', textAlign: 'center' }} onClick={() => addFolder(folder.id)}>
                                <i className="pi pi-plus p-2" />
                            </div>

                            {/* Delete Folder Button */}
                            <div style={{ cursor: 'pointer', width: '30px', textAlign: 'center' }} onClick={() => deleteFolder(folder.id)}>
                                <i className="pi pi-trash p-2" />
                            </div>

                            {/* Checkbox */}
                            <Checkbox inputId={`folder-checkbox-${folder.id}`} checked={folder.isChecked || false} onChange={(e: any) => handleCheckboxChange(folder.id, e.checked)} />
                        </div>

                        {/* Subfolders */}
                        {folder.sub_folder && folder.sub_folder.length > 0 && <div style={{ marginTop: '10px' }}>{renderFolders(folder.sub_folder, level + 1)}</div>}
                    </div>
                );
            });
        },
        [addFolder, updateFolderName, deleteFolder, handleCheckboxChange]
    );

    const resetData = () => {
        setRootFolder({
            id: '100',
            folder_name: '',
            version: '',
            sub_folder_count: 0,
            is_root: true,
            created_at: '',
            updated_at: '',
            deleted_at: null,
            is_active: true,
            is_deleted: false,
            is_multiple: false,
            created_by: {
                id: '',
                account_name: '',
                user_name: '',
                email: '',
                otp: '',
                otp_expired_at: '',
                is_active: true,
                is_deleted: false,
                language: '',
                client: '',
                created_at: '',
                updated_at: '',
                deleted_at: null
            },
            department: {
                id: '',
                department_name: '',
                code: '',
                department_description: '',
                created_at: '',
                updated_at: '',
                deleted_at: null,
                is_active: true,
                is_deleted: false
            },
            sub_folder: []
        });
        setFolders([]); // Set child folders
        setVersion('');
        setDepartment('');
    };

    const onNodeExpand = async (event: any) => {
        const { node } = event;
        const id = node.key;

        // Check if subfolders are already present
        const isSubFoldersPresent = node.children.length > 0;
        if (isSubFoldersPresent) return;

        setLoading(true);

        // Fetch new subfolders from the backend
        const awaitPromise = commonService
            .getServices(`/folder-structure/${id}`)
            .then((res) => {
                // Recursively update the folder tree
                const appendSubFolders = (folders: Folder[], targetId: string, newSubFolders: Folder[]): Folder[] => {
                    return folders.map((folder) => {
                        if (folder.id === targetId) {
                            // Append new subfolders
                            return {
                                ...folder,
                                sub_folder: [...folder.sub_folder, ...newSubFolders]
                            };
                        }
                        // Recurse into subfolders
                        if (folder.sub_folder && folder.sub_folder.length > 0) {
                            folder.sub_folder = appendSubFolders(folder.sub_folder, targetId, newSubFolders);
                        }
                        return folder;
                    });
                };

                // Update folders with the new subfolder data
                const updatedFolders = appendSubFolders(folders, id, res.data.sub_folder || []);
                setFolders(updatedFolders);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const nodeTemplate = (node: TreeNode) => {
        // Check if the node is expanded, based on expandedKeys
        const isExpanded = (node.key !== undefined && expandedKeys[node.key]) || false;
        return (
            <div className="custom-node cursor-pointer flex align-items-center">
                <i className={isExpanded ? 'pi pi-folder-open text-yellow-500 mr-2' : 'pi pi-folder text-yellow-500 mr-2'}></i>
                {node.label}
                {node?.data?.is_multiple && <img src={infinity.src} alt="Multiple" className="ml-2" style={{ width: '15px', height: '15px' }} />}
            </div>
        );
    };

    return (
        <form onSubmit={handleSubmit} onReset={resetForm}>
            {/* <div style={{ height: '80vh', overflow: 'scroll' }}> */}
            <div>
                <Toast ref={toast} />
                {loading && <Loader />}
                <Button type="button" className="ml-2" label="Back to structure info" link icon="pi pi-arrow-left" onClick={structureSettings} />
                <h2 className="ml-3">{isViewMode ? 'View Structure' : 'Create Structure'}</h2>
                <Splitter style={{ height: '70vh' }} className={'flex gap-3 ml-3'}>
                    <SplitterPanel size={70} minSize={50} className="form-panel">
                        {/* <form onSubmit={(e) => e.preventDefault()}> */}
                        <div className="grid p-4" style={{ height: '150px' }}>
                            <div className="col-12 md:col-8">
                                <div className="grid p-4">
                                    <div className={`flex ${isViewMode ? 'flex-column' : 'flex-row'} gap-2`}>
                                        {' '}
                                        {/* Conditionally change flex direction */}
                                        <div className={` ${isViewMode ? 'md:col-24' : 'md:col-6'} flex flex-column gap-2`}>
                                            <label>Root Folder</label>
                                            <InputText
                                                name="folder_name"
                                                type="text"
                                                maxLength={100}
                                                value={isViewMode ? rootFolder.folder_name : values.folder_name}
                                                onChange={(e) => {
                                                    handleChange(e);
                                                    setRootFolder({ ...rootFolder, folder_name: e.target.value });
                                                }}
                                                className={`w-full ${errors?.folder_name ? 'error' : ''} `}
                                                style={{ width: '100%' }}
                                                disabled={isViewMode}
                                            />
                                            {!isViewMode && <>{errors?.folder_name && <small className="text-red-500">{errors.folder_name}</small>}</>}
                                        </div>
                                        <div className={` ${isViewMode ? 'md:col-24' : 'md:col-6'} flex flex-column gap-2`}>
                                            <label>Version</label>
                                            <InputText
                                                name="version"
                                                type="text"
                                                maxLength={100}
                                                value={isViewMode ? rootFolder.version : values.version}
                                                onChange={(e) => {
                                                    handleChange(e);
                                                    setRootFolder({ ...rootFolder, version: e.target.value });
                                                }}
                                                className={`w-full ${errors?.version ? 'error' : ''}`}
                                                disabled={isViewMode}
                                            />
                                            {!isViewMode && <>{errors?.version && <small className="text-red-500">{errors.version}</small>}</>}
                                        </div>
                                        <div className={` ${isViewMode ? 'md:col-24' : 'md:col-6'} flex flex-column gap-2`}>
                                            <label>Drawers</label>
                                            {isViewMode ? (
                                                <InputText type="text" value={department} disabled className="w-full" />
                                            ) : (
                                                <>
                                                    <Dropdown
                                                        name="department"
                                                        value={values.department}
                                                        onChange={(e) => {
                                                            handleChange(e);
                                                            setDepartment(e.value);
                                                            getFolderTypes(e.value);
                                                        }}
                                                        options={departmentOptions}
                                                        placeholder=""
                                                        className="w-full"
                                                    />
                                                    {!isViewMode && <>{errors?.department && <small className="text-red-500">{errors.department}</small>}</>}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className={` ${isViewMode ? 'md:col-24' : 'md:col-6'} flex flex-column gap-2 mt-2`}>
                                        {isViewMode ? (
                                            <>
                                                <label>File Type</label>
                                                <InputText type="text" value={folderType} disabled className="w-full" />
                                            </>
                                        ) : (
                                            folderTypeOptionsData.length > 0 && (
                                                <>
                                                    <label>File Types</label>
                                                    <Dropdown
                                                        name="folderType"
                                                        value={values.folderType}
                                                        onChange={(e) => {
                                                            handleChange(e);
                                                            setFolderType(e.value);
                                                        }}
                                                        options={folderTypeOptions}
                                                        placeholder=""
                                                        className="w-full"
                                                    />
                                                    {!isViewMode && <>{errors?.folderType && <small className="text-red-500">{errors.folderType}</small>}</>}
                                                </>
                                            )
                                        )}
                                    </div>
                                    {!isViewMode && (
                                        <div className="mt-4">
                                            <div className="flex align-items-center gap-2">
                                                <h4>Folders</h4>

                                                <Button
                                                    type="button"
                                                    label="Add Folder"
                                                    icon="pi pi-plus"
                                                    onClick={(e) => {
                                                        addFolder(null);
                                                    }}
                                                    className="p-button-text p-button-sm"
                                                    style={{ cursor: 'pointer', marginBottom: '14px' }}
                                                />
                                            </div>
                                            <div style={{ height: '39vh', overflowY: 'auto', overflowX: 'auto', width: '40vw', marginRight: '10px', marginTop: '15px' }}>{renderFolders(folders)}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* </form> */}
                    </SplitterPanel>
                    <SplitterPanel size={isViewMode ? 180 : 50} minSize={isViewMode ? 10 : 30} className="preview-panel" style={{ order: isViewMode ? 2 : 0 }}>
                        <div className="col-12 p-2 w-full" style={{ height: '65vh', overflowY: 'auto', overflowX: 'auto' }}>
                            <h5>Preview</h5>

                            <Tree
                                value={treeOptions}
                                className="border-none p-0"
                                selectionKeys={selectedFileKeys}
                                expandedKeys={expandedKeys}
                                onToggle={(e) => setExpandedKeys(e.value)}
                                onSelectionChange={(e) => setSelectedFileKeys(e.value as TreeMultipleSelectionKeys | TreeCheckboxSelectionKeys | null)}
                                onExpand={(e) => onNodeExpand(e)}
                                nodeTemplate={nodeTemplate}
                            />
                        </div>
                    </SplitterPanel>
                </Splitter>

                {!isViewMode && (
                    <div className="flex gap-2 justify-content-end mt-2">
                        <Button
                            type="reset"
                            label={structureId ? 'Cancel' : 'Reset'}
                            onClick={
                                structureId
                                    ? structureSettings
                                    : () => {
                                          resetData();
                                      }
                            }
                            className="p-button-secondary"
                        />
                        {/* onClick={structureId ? structureSettings : () => { resetData();}} */}
                        <Button type="submit" label="Save" />
                    </div>
                )}
            </div>
        </form>
    );
};

export default StructureInfo;
