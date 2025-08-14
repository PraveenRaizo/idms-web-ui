'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Column } from 'primereact/column';
import { Chip } from 'primereact/chip';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { MultiSelect } from 'primereact/multiselect';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { InputSwitch } from 'primereact/inputswitch';
import { Dropdown } from 'primereact/dropdown';
import Loader from '@/app/(main)/utilities/Loader';
import { InputTextarea } from 'primereact/inputtextarea';
import { ProductService } from '@/demo/service/ProductService';
import { Demo } from '@/types';
import { Tooltip } from 'primereact/tooltip';
import { Checkbox } from 'primereact/checkbox';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';

interface users {
    id: string;
    account_name: string;
    user_name: string;
    accessControl: boolean;
}
interface Department {
    id: string;
    department_name: string;
    department_description: string | null;
}
export default function TemplateDemo() {
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
    const [isComman, setIsComman] = useState(false);
    const [usersInitial, setUsersInitial] = useState<users[]>([]); // State for initial users
    const [visible, setVisible] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [departmentOptions, setDepartmentOptions] = useState<any[]>([]);
    const [users, setUsers] = useState<users[]>([]);
    const [previewUsers, setPreviewUsers] = useState<users[]>([]); // State for table preview
    const [checked, setChecked] = useState(false);
    const [departments, setDepartments] = useState<any[]>([]);
    const [selectedDepartment, setSelectedDepartment] = useState<Department>();

    const [errors, setErrors] = useState({
        departmentCode: '',
        departmentName: '',
        drawer: '',
        fileType: '',
        users: '',
        departmentDescription: ''
    });
    const [isFormValidToShowSave, setIsFormValidToShowSave] = useState(false);

    const [departName, setDepartName] = useState<string>('');
    const router = useRouter();
    const [errorDrawerName, setErrorDrawerName] = useState<string>('');
    const [isloading, setisLoading] = useState<boolean>(false);
    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any>([]);
    const [drawerCode, setDrawerCode] = useState<any>();
    const [departmentValue, setDepartmentValue] = useState(null);
    const [fileTypeName, setFileTypeName] = useState('');
    const [departmentDescription, setDepartmentDescription] = useState('');
    const [createdBy, setCreatedBy] = useState<string>('');
    const [lastModifiedOn, setLastModifiedOn] = useState<string>('');
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState('');
    const handleUserChange = (e: any) => {
        setSelectedUsers(e?.value);
        // setSelectedUsers([...e.value]); // Update state with the selected users array
    };
    const [departmentName, setDepartmentName] = useState('');
    const [departmentCode, setDepartmentCode] = useState('');
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const [drawer, setDrawer] = useState('');
    // const [description, setDescription] = useState('');
    const [fileType, setFileType] = useState('');
    const [selectedFolderType, setSelectedFolderType] = useState<any>(null);
    const searchParams = useSearchParams();
    const [drawerName, setDrawerName] = useState('');
    const rowID = searchParams.get('id');
    const mode = searchParams.get('mode'); // 'view', 'edit', or null
    const [previousSelectedUsers, setPreviousSelectedUsers] = useState<string[]>([]);

    const isViewMode = mode === 'view';
    const isEditMode = mode === 'edit';
    const isAddMode = !mode && !rowID;

    const handleAddUsers = () => {
        if (selectedUsers.length === 0) {
            showError('Users should be selected');
            return;
        }

        const selectedUserObjects = usersInitial.filter((user) => selectedUsers.includes(user.id));

        // Filter out already added users
        // const newUsers = selectedUsers.filter((user) => !previewUsers.some((previewUser) => previewUser.id === user.id)).map((user) => ({ ...user, accessControl: false }));
        // Remove users from previewUsers if they are deselected
        // const updatedPreviewUsers = previewUsers.filter((previewUser) => selectedUsers.some((selectedUser) => selectedUser.id === previewUser.id));
        // Add new users to the preview table
        // Map selected user IDs to full user objects from users list
        // console.log('isViewMode:1', users);
        // console.log('isViewMode:2', selectedUsers);
        // const selectedUserObjects = users.filter((user) => selectedUsers.includes(user.id));
        // console.log('selectedUserObjects', selectedUserObjects);

        const updatedPreviewUsers = selectedUserObjects.map((user) => {
            const existingUser = previewUsers.find((prev) => prev.id === user.id);
            return {
                ...user,
                accessControl: existingUser?.accessControl ?? false // Default to false
            };
        });
        setPreviewUsers(updatedPreviewUsers);
        setVisible(false);
        setPreviousSelectedUsers([...selectedUsers]);
        setDropdownCreatedBySearch(''); // Clear search input after adding users
        fetchAccounts(); // Refresh the user list after adding
    };

    const teamsList = () => {
        router.push('/idms/departments/list');
    };
    const validateForm = () => {
        const newErrors: any = {};

        if (!departmentCode.trim()) newErrors.departmentCode = 'Department Code is required';
        if (!departmentName.trim()) newErrors.departmentName = 'Department Name is required';
        if (!departmentValue) newErrors.drawer = 'Drawer is required';
        if (!selectedFolderType) newErrors.fileType = 'File Type is required';
        if (!departmentDescription) newErrors.departmentDescription = 'Department Description is required';

        if (!previewUsers || previewUsers.length === 0) {
            showError('At least one user must be assigned');
            newErrors.users = 'At least one user must be assigned';
        } else if (!previewUsers.some((user) => user.accessControl === true)) {
            showError('At least one user must be set as admin');
            newErrors.admin = 'At least one user must be set as admin';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const StatusTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.accessControl} />;
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Add User</span>
        </div>
    );
    const folderTypeOptions = folderTypeOptionsData.map((foldertype: any) => ({
        label: foldertype.name,
        value: { id: foldertype.id, folderTypeName: foldertype.name }
    }));

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Cancel"
                onClick={() => {
                    setSelectedUsers(previousSelectedUsers);
                    setVisible(false);
                    setDropdownCreatedBySearch(''); // Reset search
                    fetchAccounts();
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Add"
                onClick={() => {
                    setDropdownCreatedBySearch(''); // Reset search
                    fetchAccounts();
                    handleAddUsers();
                }}
            ></Button>
        </div>
    );

    useEffect(() => {
        fetchAccounts();

        fetchAccountsInitial();

        // fetchDepartments();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts();
        }, 500);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBySearch]);

    const fetchAccountsInitial = async () => {
        setLoading(true); // Start loading
        const params = {
            page: 1,
            per_page: 1000,
            search: ''
        };

        // Await API call properly
        const apiCallPromise = await commonService
            .postServiceWithParams(`/accounts/list`, {}, params)
            .then((res) => {
                const mappedUsers =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        user_name: item.user_name,
                        account_name: item.account_name
                    })) || [];

                setUsersInitial(mappedUsers);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };

    const fetchAccounts = async () => {
        const params = {
            page: 1,
            per_page: 50,
            search: dropdownCreatedBySearch || ''
        };

        // Await API call properly
        const apiCallPromise = await commonService
            .postServiceWithParams(`/accounts/list`, {}, params)
            .then((res) => {
                const mappedUsers =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        user_name: item.user_name,
                        account_name: item.account_name
                    })) || [];
                setUsers(mappedUsers);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };

    useEffect(() => {
        if (rowID) {
            fetchDepartmentsbyID(rowID);
        }
    }, [rowID]);

    const fetchDepartmentsbyID = async (idToFilterBy?: string) => {
        if (!idToFilterBy) return;

        setisLoading(true);
        try {
            const response = await commonService.getServices(`/division/${idToFilterBy}`);
            const rowData = response?.data;
            if (rowData) {
                setCreatedBy(rowData?.created_by?.account_name || '');
                setLastModifiedOn(rowData?.updated_at || '');
                setDepartmentCode(rowData?.division_code || '');
                setDepartmentName(rowData?.division_name || '');
                setFileTypeName(rowData?.department.department_name || '');
                setDrawerName(rowData?.file_type.name || null);
                setDepartmentDescription(rowData?.division_description || '');
                setIsComman(rowData?.is_common || false);
                setChecked(rowData?.data?.is_common || false);

                setSelectedFolderType(rowData?.fileType || null);
                // setSelectedUsers(rowData.accounts || []);
                const users =
                    rowData.accounts?.map((item: any) => ({
                        id: item?.account.id,
                        user_name: item?.account.user_name,
                        account_name: item?.account.account_name,
                        accessControl: item?.is_admin
                    })) || [];

                setPreviewUsers(users);
                setSelectedUsers(users?.map((user: { id: any }) => user?.id)); // Assuming this sets form fields
            }
        } catch (error) {
            console.error('Error fetching department by ID:', error);
        } finally {
            setisLoading(false);
        }
    };

    // const fetchDepartmentsbyID = async (idToFilterBy?: string) => {
    //     setisLoading(true);
    //     await commonService
    //         .getServiceWithParams(
    //             '/division/${idToFilterBy}',
    //             {
    //                 filter: {
    //                     ...(idToFilterBy && { id: idToFilterBy })
    //                 }
    //             },
    //             {}
    //         )
    //         .then((res) => {
    //             const data = res.data.results?.[0];
    //             if (data) {
    //                 updateFormFields(data);
    //             }
    //         })
    //         .finally(() => {
    //             setisLoading(false);
    //         });
    // };

    useEffect(() => {
        getDepartmentDetails();
        ProductService.getDepartmentsData().then((data) => setProducts(data));
    }, []);

    const getFolderTypes = (departmentId: string) => {
        setLoading(true);
        commonService
            .postService(`/folder-type/list-department-folder-type`, {
                department: departmentId
            })
            .then((res) => {
                setFolderTypeOptionsData(res.data);
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };
    const getDepartmentDetails = async () => {
        try {
            const response = await commonService.getServices('/department/list-all');
            const options = response?.data?.map((item: any) => {
                const { id, department_name } = item;
                return {
                    label: department_name,
                    value: id
                };
            });
            setDepartmentOptions(options);
        } catch (error: any) {}
    };
    const editDepartment = () => {
        // if (!validateForm()) return;

        // ✅ Validation: at least one user
        if (previewUsers.length === 0) {
            showError('At least one user must be assigned.');
            return;
        }

        // ✅ Validation: at least one admin
        const hasAdmin = previewUsers.some((user) => user.accessControl === true);
        if (!hasAdmin) {
            showError('At least one user must be marked as admin.');
            return;
        }

        const body = {
            users: previewUsers.map((user) => ({
                id: user.id,
                is_admin: user.accessControl
            }))
        };

        setisLoading(true);

        commonService
            .patchService(`/division/${rowID}`, body) // 🟡 PATCH call
            .then((res) => {
                showSuccess(res?.message || 'Department updated successfully');
                router.push('/idms/departments/list');
            })
            .catch((err) => {
                showError(err?.message || 'Something went wrong while updating');
                setisLoading(false);
            });
    };
    const isValid = departmentCode.trim() !== '' && departmentName.trim() !== '' && departmentDescription.trim() !== '' && departmentValue && selectedFolderType && previewUsers.length > 0 && previewUsers.some((user) => user.accessControl === true);

    useEffect(() => {
        const isValid =
            departmentCode.trim() !== '' && departmentName.trim() !== '' && departmentDescription.trim() !== '' && departmentValue && selectedFolderType && previewUsers.length > 0 && previewUsers.some((user) => user.accessControl === true);

        setIsFormValidToShowSave(isValid ?? false);
    }, [departmentCode, departmentName, departmentDescription, departmentValue, selectedFolderType, previewUsers]);
    const isAddUserDisabled = !departmentCode.trim() || !departmentName.trim() || !departmentDescription.trim() || !departmentValue || !selectedFolderType || isViewMode || isEditMode;

    const addDepartment = () => {
        if (!validateForm()) return;
        const body = {
            division_name: departmentName,
            division_description: departmentDescription,
            division_code: departmentCode,
            department: departmentValue,
            file_type: selectedFolderType?.id,
            users: previewUsers.map((user) => ({
                id: user.id,
                is_admin: user.accessControl
            })),
            is_common: isComman
        };

        setisLoading(true);
        const apiPromiseawait = commonService
            .postService('/division', body)
            .then((res) => {
                // fetchDepartments();
                showSuccess(res?.message);
                // ✅ Clear all fields
                setDepartmentName('');
                setDepartmentDescription('');
                setDrawerCode('');
                setDepartmentCode('');
                setDepartmentValue(null);
                setFolderTypeOptionsData([]);
                setSelectedFolderType(null);
                setPreviewUsers([]);
                setSelectedUsers([]);
                router.push('/idms/departments/list');
            })
            .catch((err) => {
                showError(err?.message);
                setisLoading(false);
            });
    };

    // const fetchDepartments = async () => {
    //     setLoading(true); // Start loading
    //     const apiCallPromise = await commonService
    //         .getServices(`/division/list-all`)
    //         .then((res) => {
    //             const mappedDepartments =
    //                 res?.data.map((item: any) => ({
    //                     id: item.id,
    //                     department_name: item.division_name, // Change 'file_name' to the correct property if needed
    //                     department_description: item.division_description
    //                 })) || [];
    //             setDepartments(mappedDepartments);
    //         })
    //         .catch((err) => {
    //             showError(err?.message);
    //         });
    // };

    const renderHeader1 = () => {
        return (
            <>
                <div className="p-4">
                    <div className="flex flex-wrap gap-4">
                        {/* Department Code */}

                        {/* <div className="field w-full md:w-16rem">
                            <label htmlFor="department_code">
                                Department Code
                                {!isEditMode && !isViewMode && <span className="text-red-500">*</span>}
                            </label>
                            <div
                                // className="relative"
                                className="relative department-code-tooltip-target" 
                                data-pr-tooltip={departmentCode?.length > 27 ? departmentCode : ''}
                                data-pr-position="bottom"
                                data-pr-at="center"
                                data-pr-my="top"
                                data-pr-disabled={!(isViewMode || isEditMode) || departmentCode?.length <= 27}
                            >
                                <InputText
                                    id="department_code"
                                    className={`mt-2 w-full ${errors.departmentCode ? 'p-invalid' : ''}`}
                                    value={departmentCode}
                                     maxLength={10}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value.trim() === '' && value !== '') {
                                            return;
                                        }
                                        setDepartmentCode(value);
                                        if (errors.departmentCode) {
                                            setErrors((prev) => ({ ...prev, departmentCode: '' }));
                                        }
                                    }}
                                    disabled={isViewMode || isEditMode}
                                    style={{
                                        textOverflow: 'ellipsis',
                                        overflow: 'hidden',
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto',
                                        maxWidth: '100%'
                                    }}
                                />
                            </div>

                

                              <Tooltip
        target=".department-code-tooltip-target"
        position="bottom"
        pt={{
            root: { style: { maxWidth: 'none' } },
            text: { 
                style: { 
                    width: '250px',
                    minWidth: '250px', 
                    maxWidth: '250px',
                    whiteSpace: 'normal',
                    wordWrap: 'break-word',
                    display: 'inline-block',
                } 
            },
            arrow: {
                style: {
                    left: '50%',  // Centers the arrow relative to the tooltip
                    transform: 'translateX(-50%)'  // Fine-tunes centering
                }
            }
        }}
    />

                            {errors.departmentCode && <small className="p-error">{errors.departmentCode}</small>}
                        </div> */}
                        <div className="field w-full md:w-16rem">
                            <label htmlFor="department_code">Department Code {<span className="text-red-500">*</span>}</label>

                            <InputText
                                id="department_code"
                                className={`mt-2 w-full ${errors.departmentCode ? 'p-invalid' : ''}`}
                                value={departmentCode}
                                maxLength={10}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    setDepartmentCode(value);
                                    if (errors.departmentCode) {
                                        setErrors((prev) => ({ ...prev, departmentCode: '' }));
                                    }
                                }}
                                disabled={isViewMode || isEditMode}
                            />
                            {errors.departmentCode && <small className="p-error">{errors.departmentCode}</small>}
                        </div>

                        {/* Department Name */}
                        {/* <div className="field w-full md:w-16rem">
                            <label htmlFor="department_name" className="flex items-center gap-1">
                                Department Name
                                {isViewMode || isEditMode ? <i className="pi pi-info-circle info-icon-tooltip cursor-pointer" title={departmentName || 'No Department Name'}></i> : <span className="text-red-500">*</span>}
                            </label>

                            <InputText
                                style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}
                                id="department_name"
                                className={`mt-2 w-full ${errors.departmentName ? 'p-invalid' : ''}`}
                                value={departmentName}
                                maxLength={50}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    setDepartmentName(value);
                                    if (errors.departmentName) {
                                        setErrors((prev) => ({ ...prev, departmentName: '' }));
                                    }
                                }}
                                disabled={isViewMode || isEditMode}
                            />
                            {errors.departmentName && <small className="p-error">{errors.departmentName}</small>}
                        </div> */}

                        {/* <div className="field w-full md:w-16rem">
    <label htmlFor="department_name">
        Department Name
        {!(isViewMode || isEditMode) && <span className="text-red-500">*</span>}
    </label>
    <div 
        className="relative department-name-tooltip-target"  
        data-pr-tooltip={departmentName?.length > 27 ? departmentName : 'No Department Name'}
        data-pr-position="bottom"
        data-pr-at="center"
        data-pr-my="top"
        data-pr-disabled={!(isViewMode || isEditMode) || departmentName?.length <= 27}
    >
        <InputText
            id="department_name"
            className={`mt-2 w-full ${errors.departmentName ? 'p-invalid' : ''}`}
            value={departmentName}
            onChange={(e) => {
                const value = e.target.value;
                if (value.trim() === '' && value !== '') {
                    return;
                }
                setDepartmentName(value);
                if (errors.departmentName) {
                    setErrors((prev) => ({ ...prev, departmentName: '' }));
                }
            }}
            disabled={isViewMode || isEditMode}
              maxLength={50}
            style={{
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                pointerEvents: 'auto'
            }}
        />
    </div>
<Tooltip
    target=".department-name-tooltip-target"
    position="bottom"
    at="center"
    my="top"
    pt={{
        root: {
            style: {
                maxWidth: 'none',
                display: 'flex',
                justifyContent: 'center' // ⬅️ Makes the tooltip box align horizontally
            }
        },
        text: {
            style: {
                width: '250px',
                minWidth: '250px',
                maxWidth: '250px',
                whiteSpace: 'normal',
                wordWrap: 'break-word',
                display: 'inline-block',
                textAlign: 'center'
            }
        },
        arrow: {
            style: {
                left: '50%',
                transform: 'translateX(-50%)'
            }
        }
    }}
/>




    {errors.departmentName && <small className="p-error">{errors.departmentName}</small>}
</div> */}

                        <div className="field w-full md:w-16rem">
                            <label htmlFor="department_name">
                                Department Name <span className="text-red-500">*</span>
                            </label>
                            <div
                                className="relative department-name-tooltip-target"
                                data-pr-tooltip={departmentName?.length > 27 ? departmentName : 'No Department Name'}
                                data-pr-position="bottom"
                                data-pr-disabled={!(isViewMode || isEditMode) || departmentName?.length <= 27}
                            >
                                <InputText
                                    id="department_name"
                                    className={`mt-2 w-full ${errors.departmentName ? 'p-invalid' : ''}`}
                                    value={departmentName}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value.trim() === '' && value !== '') {
                                            return;
                                        }
                                        setDepartmentName(value);
                                        if (errors.departmentName) {
                                            setErrors((prev) => ({ ...prev, departmentName: '' }));
                                        }
                                    }}
                                    disabled={isViewMode || isEditMode}
                                    maxLength={50}
                                    style={{
                                        textOverflow: 'ellipsis',
                                        overflow: 'hidden',
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                    }}
                                />
                            </div>

                            <Tooltip
                                target=".department-name-tooltip-target"
                                position="bottom"
                                pt={{
                                    text: {
                                        style: {
                                            width: '250px',
                                            whiteSpace: 'normal',
                                            wordWrap: 'break-word',
                                            textAlign: 'center'
                                        }
                                    },
                                    arrow: {
                                        style: {
                                            left: '50%',
                                            transform: 'translateX(-50%)'
                                        }
                                    }
                                }}
                            />

                            {errors.departmentName && <small className="p-error">{errors.departmentName}</small>}
                        </div>

                        {/* Department Description */}
                        {/* <div className="field w-full md:w-16rem">
                            <label htmlFor="department_description" className="flex items-center gap-1" title={isViewMode || isEditMode ? departmentDescription || 'No Description' : ''}>
                                Department Description
                                {!(isViewMode || isEditMode) && <span className="text-red-500">*</span>}
                                {(isViewMode || isEditMode) && <i className="pi pi-info-circle cursor-pointer" />}
                            </label>

                            <InputText
                                style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}
                                id="department_description"
                                className={`mt-2 w-full ${errors.departmentDescription ? 'p-invalid' : ''}`}
                                value={departmentDescription}
                                maxLength={250}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    // Block if only whitespace
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }

                                    setDepartmentDescription(value);

                                    if (errors.departmentDescription) {
                                        setErrors((prev) => ({ ...prev, departmentDescription: '' }));
                                    }
                                }}
                                disabled={isViewMode || isEditMode}
                            />

                            {errors.departmentDescription && <small className="p-error">{errors.departmentDescription}</small>}
                        </div> */}
                        {/* <div className="field w-full md:w-16rem">
    <label htmlFor="department_description">
        Department Description
        {!(isViewMode || isEditMode) && <span className="text-red-500">*</span>}
    </label>

  
    <div 
        className="relative department-description-tooltip-target"
        data-pr-tooltip={departmentDescription?.length > 27 ? departmentDescription : 'No Description'}
        data-pr-position="bottom"
        data-pr-at="center"
        data-pr-my="top"
        data-pr-disabled={!(isViewMode || isEditMode) || departmentDescription?.length <= 27}
    >
        <InputText
            id="department_description"
            className={`mt-2 w-full ${errors.departmentDescription ? 'p-invalid' : ''}`}
              maxLength={250}
            value={departmentDescription}
            onChange={(e) => {
                const value = e.target.value;
                if (value.trim() === '' && value !== '') {
                    return;
                }
                setDepartmentDescription(value);
                if (errors.departmentDescription) {
                    setErrors((prev) => ({ ...prev, departmentDescription: '' }));
                }
            }}
            disabled={isViewMode || isEditMode}
            style={{
                textOverflow: 'ellipsis',
                overflow: 'hidden', 
                whiteSpace: 'nowrap',
                pointerEvents: 'auto'
            }}
        />
    </div>


   
 <Tooltip
        target=".department-description-tooltip-target"
        position="bottom"
        pt={{
            root: { style: { maxWidth: 'none' } },
            text: { 
                style: { 
                    width: '250px',
                    minWidth: '250px', 
                    maxWidth: '250px',
                    whiteSpace: 'normal',
                    wordWrap: 'break-word',
                    display: 'inline-block'
                } 
            },
            arrow: {
                style: {
                    left: '125px' // Center for 250px width (250/2)
                }
            }
        }}
    />
    {errors.departmentDescription && <small className="p-error">{errors.departmentDescription}</small>}
</div> */}

                        <div className="field w-full md:w-16rem">
                            <label htmlFor="department_description">
                                Department Description <span className="text-red-500">*</span>
                            </label>

                            <div
                                className="relative department-description-tooltip-target"
                                data-pr-tooltip={departmentDescription?.length > 27 ? departmentDescription : 'No Description'}
                                data-pr-position="bottom"
                                data-pr-disabled={!(isViewMode || isEditMode) || departmentDescription?.length <= 27}
                            >
                                <InputText
                                    id="department_description"
                                    className={`mt-2 w-full ${errors.departmentDescription ? 'p-invalid' : ''}`}
                                    maxLength={250}
                                    value={departmentDescription}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value.trim() === '' && value !== '') {
                                            return;
                                        }
                                        setDepartmentDescription(value);
                                        if (errors.departmentDescription) {
                                            setErrors((prev) => ({ ...prev, departmentDescription: '' }));
                                        }
                                    }}
                                    disabled={isViewMode || isEditMode}
                                    style={{
                                        textOverflow: 'ellipsis',
                                        overflow: 'hidden',
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                    }}
                                />
                            </div>

                            <Tooltip
                                target=".department-description-tooltip-target"
                                position="bottom"
                                pt={{
                                    text: {
                                        style: {
                                            width: '250px',
                                            minWidth: '250px',
                                            maxWidth: '250px',
                                            whiteSpace: 'normal',
                                            wordWrap: 'break-word',
                                            display: 'inline-block',
                                            textAlign: 'center' // Centers text inside the tooltip
                                        }
                                    },
                                    arrow: {
                                        style: {
                                            left: '50%',
                                            transform: 'translateX(-50%)' // Centers the arrow dynamically
                                        }
                                    }
                                }}
                            />
                            {errors.departmentDescription && <small className="p-error">{errors.departmentDescription}</small>}
                        </div>

                        {/* Drawer */}
                        <div className="field w-full md:w-16rem">
                            <label htmlFor="drawer">Drawer {<span className="text-red-500">*</span>}</label>

                            {isViewMode || isEditMode ? (
                                <InputText id="drawer" className="mt-2 w-full" value={fileTypeName} disabled />
                            ) : (
                                <Dropdown
                                    id="drawer"
                                    className={`mt-2 w-full ${errors.drawer ? 'p-invalid' : ''}`}
                                    value={departmentValue}
                                    options={departmentOptions}
                                    onChange={(e) => {
                                        setDepartmentValue(e.value);
                                        getFolderTypes(e.value);
                                        if (errors.drawer) {
                                            setErrors((prev) => ({ ...prev, drawer: '' }));
                                        }
                                    }}
                                    optionLabel="label"
                                    optionValue="value"
                                    placeholder="Select Drawer"
                                />
                            )}

                            {errors.drawer && <small className="p-error">{errors.drawer}</small>}
                        </div>
                        {/* <div className="field w-full md:w-16rem">
                            <label htmlFor="drawer">
                                Drawer <span className="text-red-500">*</span>
                            </label>
                            <Dropdown
                                id="drawer"
                                className={`mt-2 w-full ${errors.drawer ? 'p-invalid' : ''}`}
                                value={departmentValue}
                                options={departmentOptions}
                                onChange={(e) => {
                                    setDepartmentValue(e.value);
                                    getFolderTypes(e.value);
                                    if (errors.drawer) {
                                        setErrors((prev) => ({ ...prev, drawer: '' }));
                                    }
                                }}
                                placeholder="Select Drawer"
                            />
                            {errors.drawer && <small className="p-error">{errors.drawer}</small>}
                        </div> */}

                        {/* File Type */}
                        <div className="field w-full md:w-16rem">
                            <label htmlFor="file_type" className="flex items-center gap-1" title={isViewMode || isEditMode ? drawerName || 'No File Type' : ''}>
                                File Type
                                {<span className="text-red-500">*</span>}
                                {/* {(isViewMode || isEditMode) && <i className="pi pi-info-circle cursor-pointer" />} */}
                            </label>

                            {isViewMode || isEditMode ? (
                                <InputText style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} id="file_type" className="mt-2 w-full" value={drawerName} disabled />
                            ) : (
                                <Dropdown
                                    id="file_type"
                                    className={`mt-2 w-full ${errors.fileType ? 'p-invalid' : ''}`}
                                    value={selectedFolderType}
                                    onChange={(e) => {
                                        setSelectedFolderType(e.value);
                                        if (errors.fileType) {
                                            setErrors((prev) => ({ ...prev, fileType: '' }));
                                        }
                                    }}
                                    options={folderTypeOptions}
                                    optionLabel="label"
                                    optionValue="value"
                                    placeholder="Select File Type"
                                    disabled={!departmentValue}
                                />
                            )}

                            {errors.fileType && <small className="p-error">{errors.fileType}</small>}
                        </div>

                        {/* <div className="field w-full md:w-12rem flex align-items-center gap-2">
    <Checkbox inputId="comman" checked={isComman} onChange={(e:any) => setIsComman(e.checked)} />
    <label htmlFor="comman" className="ml-2">Comman</label>
</div> */}

                        {/* <div className="flex align-items-center gap-2">
  <Checkbox inputId="comman" checked={isComman} onChange={(e:any) => setIsComman(e.checked)} />
  <label htmlFor="comman" className="ml-2">Comman</label>
</div> */}
                        {/* <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' ,marginTop : '16px'}}>
  <Checkbox inputId="comman" checked={isComman} onChange={(e:any) => setIsComman(e.checked)} />
  <label htmlFor="comman" style={{ margin: 0 }}>Comman</label>
</div> */}

                        {/* Add User Button */}
                        {!isViewMode && (
                            <div className="flex align-items-end ml-auto">
                                <Button
                                    type="button"
                                    label="Add User"
                                    icon="pi pi-plus"
                                    outlined
                                    className="h-3rem"
                                    onClick={() => {
                                        setPreviousSelectedUsers([...selectedUsers]); // ✅ backup
                                        setVisible(true); // ✅ open dialog
                                    }}
                                    disabled={isAddUserDisabled && mode !== 'edit'}
                                />
                            </div>
                        )}

                        <Dialog
                            draggable={false}
                            visible={visible}
                            modal
                            header={headerElement}
                            footer={footerContent}
                            style={{ width: '35rem', maxHeight: '80vh' }}
                            onHide={() => {
                                if (!visible) return;
                                setVisible(false);
                                // Revert to previous selection if user cancels
                                setSelectedUsers(previousSelectedUsers);
                            }}
                        >
                            <div className="grid py-2">
                                <div className="col-12">
                                    <div className="field col-12">
                                        <label htmlFor="User">User</label>
                                        <MultiSelect
                                            value={selectedUsers}
                                            onChange={handleUserChange}
                                            options={users}
                                            optionLabel="user_name"
                                            placeholder="Select Users"
                                            maxSelectedLabels={1}
                                            optionValue="id"
                                            className="w-full"
                                            filter
                                            onFilter={(event: any) => {
                                                if (event?.filter?.length < 1) {
                                                    fetchAccounts();
                                                }
                                                setDropdownCreatedBySearch(event.filter);
                                            }}
                                            showClear
                                        />
                                    </div>
                                </div>
                            </div>
                        </Dialog>
                    </div>
                </div>
            </>
        );
    };

    const header1 = renderHeader1();

    const accessControlTemplate = (rowData: any) => {
        const handleToggle = (e: any) => {
            if (isViewMode) return;
            setPreviewUsers((prevUsers) => prevUsers.map((user) => (user.id === rowData.id ? { ...user, accessControl: e.value } : user)));
        };

        return <InputSwitch checked={rowData.accessControl ?? false} onChange={handleToggle} disabled={isViewMode} />;
    };

    const createTeam = async () => {
        const body = {
            // teamName:
        };

        const apiCallPromise = await commonService
            .postService(`/department`, body)
            .then((res) => {
                const mappedDepartments =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        department_name: item.department_name, // Change 'file_name' to the correct property if needed
                        department_description: item.department_description
                    })) || [];
                setDepartments(mappedDepartments);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };

    const deleteUserTemplate = (rowData: any) => {
        const deleteCheckUserEdit = async () => {
            try {
                const response = await commonService.postService('/division/check-user', { user: rowData?.id, division: rowID, type: 'division' });

                setPreviewUsers((prev) => prev.filter((user) => user.id !== rowData.id));
                setSelectedUsers((prev) => prev.filter((user) => (user.id || user) !== rowData.id));
            } catch (error: any) {
                showError(error?.message);
            }
        };

        const deleteAtAdd = () => {
            // Remove from table
            setPreviewUsers((prev) => prev.filter((user) => user.id !== rowData.id));
            // Remove from MultiSelect
            setSelectedUsers((prev) => prev.filter((user) => (user.id || user) !== rowData.id));
        };

        return <Button icon="pi pi-trash" onClick={rowID ? deleteCheckUserEdit : deleteAtAdd} className="p-button-danger" />;
    };

    return (
        <>
            {/* <i className="pi pi-arrow-left mr-2"  onClick={teamsList}></i>
        <span className='text-blue-600'>Back To Teams</span> */}
            {isloading && <Loader />}
            <Button label="Back To Department" link icon="pi pi-arrow-left" onClick={teamsList} />
            {/* <h2 className="text-3xl mb-5">{isViewMode ? 'View Department' : isEditMode ? 'Edit Department Users' : 'Add Department'}</h2>
             */}
            <div
                className="flex align-items-center justify-content-between"
                style={{ marginBottom: '1.25rem', marginTop: '1.25rem' }} // this equals mb-5
            >
                <h2 className="text-3xl m-0">{isViewMode ? 'View Department' : isEditMode ? 'Edit Department Users' : 'Add Department'}</h2>
                <div className="flex align-items-center gap-2" style={{ marginTop: '2px' }}>
                    <Checkbox inputId="common" checked={isComman} disabled={isViewMode || isEditMode} onChange={(e: any) => setIsComman(e.checked)} />
                    <label htmlFor="common" style={{ margin: 0, fontWeight: 600 }}>
                        Common
                    </label>
                </div>
            </div>

            {/* <div className="flex align-items-center justify-content-between mb-5">
        <h2 className="text-3xl m-0">
          {isViewMode ? 'View Department' : isEditMode ? 'Edit Department Users' : 'Add Department'}
        </h2>

        <div className="flex align-items-center gap-2">
          <Checkbox inputId="comman" checked={isComman} onChange={(e:any) => setIsComman(e.checked)} />
          <label htmlFor="comman" style={{ margin: 0, userSelect: 'none' }}>Comman</label>
        </div>
      </div> */}

            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={previewUsers}
                            header={header1}
                            stripedRows
                            rowHover
                            emptyMessage={
                                <div className="flex flex-column align-items-center">
                                    <Button type="button" icon="pi pi-file text-4xl " className="p-4" rounded />
                                    <span className="font-bold mt-2 text-lg">No Result Found</span>
                                    <span className="text-secondary mt-1 text-center pb-2">
                                        There are no Users assigned to this Team yet. <br />
                                        The newly added Users will show up here.
                                    </span>
                                </div>
                            }
                        >
                            <Column header="Account Name" field="account_name" style={{ minWidth: '22rem' }} className="font-bold" sortable />
                            <Column header="User Name" field="user_name" style={{ minWidth: '22rem' }} sortable />
                            <Column header="Is Admin" body={accessControlTemplate} style={{ minWidth: '22rem' }} />

                            {!isViewMode && <Column header="Action" body={deleteUserTemplate} style={{ minWidth: '10rem' }} />}
                        </DataTable>
                    </div>
                </div>
                <div className="col-12 flex justify-content-end gap-3">
                    {!isViewMode && (
                        <>
                            {!isEditMode && <Button label="Save" onClick={addDepartment} disabled={previewUsers.length === 0} />}

                            {isEditMode && <Button label="Update User" onClick={editDepartment} />}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
