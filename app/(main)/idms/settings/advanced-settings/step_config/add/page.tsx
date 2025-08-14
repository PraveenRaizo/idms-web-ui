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
    const [userss, setSetusers] = useState<any[]>([]);
    const [isComman, setIsComman] = useState(false);
    const [useroptions, setUserOptions] = useState<any>();
    const [visible, setVisible] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [usersInitial, setUsersInitial] = useState<users[]>([]); //
    const [draweroptions, setDraweroptions] = useState<any>();
    const [departmentOptions, setDepartmentOptions] = useState<any[]>([]);
    const [users, setUsers] = useState<users[]>([]);
    const [previewUsers, setPreviewUsers] = useState<users[]>([]); // State for table preview
    const [checked, setChecked] = useState(false);
    const [departments, setDepartments] = useState<any[]>([]);
    const [selectedDepartment, setSelectedDepartment] = useState<Department>();
    const [teamName, setTeamName] = useState<string>('');
    const [stepName, setStepName] = useState<string>('');
    const [filterDrawer, setFilterDrawer] = useState<any>(null);
    const [department, setDepartment] = useState<{ id: number; name: string } | null>(null);
    const [division, setDivision] = useState<{ id: number; name: string } | null>(null);
    // const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
    const [errors, setErrors] = useState({
        departmentCode: '',
        departmentName: '',
        drawer: '',
        fileType: '',
        users: '',
        departmentDescription: ''
    });
    const [isFormValidToShowSave, setIsFormValidToShowSave] = useState(false);

    const router = useRouter();

    const [isloading, setisLoading] = useState<boolean>(false);
    const [filterDepartment, setFilterDepartment] = useState<any>(null);
    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any>([]);
    const [drawerCode, setDrawerCode] = useState<any>();
    const [departmentValue, setDepartmentValue] = useState(null);
    const [fileTypeName, setFileTypeName] = useState('');
    const [departmentDescription, setDepartmentDescription] = useState('');

    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState('');
    const handleUserChange = (e: any) => {
        setSelectedUsers(e.value);
        // setSelectedUsers([...e.value]); // Update state with the selected users array
    };
    const [departmentName, setDepartmentName] = useState('');
    const [departmentCode, setDepartmentCode] = useState('');
    const [products, setProducts] = useState<Demo.Product[]>([]);

    const [selectedFolderType, setSelectedFolderType] = useState<any>(null);
    const searchParams = useSearchParams();
    const [drawerName, setDrawerName] = useState('');
    const rowID = searchParams.get('id');
    const mode = searchParams.get('mode'); // 'view', 'edit', or null
    const [previousSelectedUsers, setPreviousSelectedUsers] = useState<string[]>([]);

    const isViewMode = mode === 'view';
    const isEditMode = mode === 'edit';

    // useEffect(() =>
    //     {  console.log(selectedUsers,"1selectedUsers")
    //         console.log(useroptions,"1useroptions"),
    //         console.log(userss,"1userss")
    //     }, []);
    useEffect(() => {
        fetchAccountsInitial();

        // fetchDepartments();
    }, []);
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
    const handleAddUsers = () => {
        if (selectedUsers.length === 0) {
            showError('Users should be selected');
            return;
        }

        // Filter out already added users
        // const newUsers = selectedUsers.filter((user) => !previewUsers.some((previewUser) => previewUser.id === user.id)).map((user) => ({ ...user, accessControl: false }));
        // Remove users from previewUsers if they are deselected
        // const updatedPreviewUsers = previewUsers.filter((previewUser) => selectedUsers.some((selectedUser) => selectedUser.id === previewUser.id));
        // Add new users to the preview table
        // Map selected user IDs to full user objects from users list

        const selectedUserObjects = usersInitial.filter((user) => selectedUsers.includes(user.id));
        const updatedPreviewUsers = selectedUserObjects.map((user) => {
            const existingUser = previewUsers.find((prev) => prev.id === user.id);
            return {
                ...user,
                accessControl: existingUser?.accessControl ?? false // Default to false
            };
        });
        //         console.log('All users:', users);
        // console.log('Selected user IDs:', selectedUsers);
        // console.log('Filtered selected user objects:', selectedUserObjects);
        // console.log('Updated previewUsers:', updatedPreviewUsers);
        setPreviewUsers(updatedPreviewUsers);
        setVisible(false);
        setPreviousSelectedUsers([...selectedUsers]);
    };

    const getUserList = async (id?: any) => {
        try {
            const response = await commonService.getServices(`/division/${id}`);
            const accounts = response?.data?.accounts?.map((item: any) => {
                return {
                    name: item?.account?.account_name,
                    id: item?.account?.id
                };
            });

            // console.log('1response123', accounts);

            setUserOptions(accounts);
            // console.log('response1234', accounts);
        } catch (error: any) {}
    };

    const teamsList = () => {
        router.push('/idms/settings/advanced-settings/step_config');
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
            <span className="font-bold white-space-nowrap">Add User</span>
            {/* Add User  */}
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
                }}
            ></Button>
            <Button className="flex-1" label="Add" onClick={handleAddUsers}></Button>
        </div>
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBySearch]);

    const getStepsDetails = async (): Promise<void> => {
        try {
            const response = await commonService.getServices(`/steps/${rowID}`);

            // Set step name
            setStepName(response?.data?.step_name);

            // Set department

            // Set division
            const divisionData = {
                id: response?.data?.division?.id,
                name: response?.data?.division?.division_name
            };
            const departmentData = {
                id: response?.data?.department?.id,
                name: response?.data?.department?.department_name
            };
            setDepartment(divisionData);

            setDivision(departmentData);

            // Set users
            const userDropdown = response?.data?.accounts?.map((item: any) => ({
                id: item?.id,
                name: item?.account_name
            }));

            const accountselected =
                response?.data?.accounts?.map((account: any) => ({
                    id: account?.id,
                    user_name: account?.user_name,
                    account_name: account?.account_name
                })) || [];

            // console.log('Processed accounts:', accountselected);

            //    console.log('Account Selected:', accountselected);

            // console.log('User Dropdown:', userDropdown);
            // const userIds = userDropdown.map((item) => item.id);
            // setSelectedUsers(accountselected);
            setPreviewUsers(accountselected);
            setSelectedUsers(accountselected.map((user: any) => user.id));
            // setSetusers(userIds)
            //    setStatusUserDropDown(userIds);
        } catch (error: any) {
            // Handle error
            // console.error("Error fetching step details:", error);
        }
    };

    const getDepartmentDetailslist = async () => {
        const params = {
            per_page: 50
        };
        commonService
            .postServiceWithParams(
                `/division/list`,
                {
                    filter: {
                        department: filterDrawer?.id || '',
                        //    file_type: id || ''
                        id: filterDepartment?.id || null
                    }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.division_name,
                        id: item?.id
                    };
                });
                const accounts = res?.data?.results?.[0]?.accounts?.map((item: any) => {
                    return {
                        name: item?.account?.account_name,
                        id: item?.account?.id
                    };
                });
                // setUserOptions(accounts);
                setDepartmentOptions(result);
            })
            .catch((err) => {});
    };
    const getDrawers = () => {
        console.log('getDrawers called');
        commonService
            .getServices(`/department/list-all`)
            .then((res) => {
                // console.log('getDrawers response:', res);
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.department_name,
                        id: item?.id,
                        // For Dropdown component, you might want label/value format:
                        label: item?.department_name,
                        value: item?.id
                    };
                });
                setDraweroptions(result);
            })
            .catch((err) => {
                // console.error('getDrawers error:', err); //
                // showError(err?.message || 'Failed to load drawers'); // Show error to user
            });
    };

    useEffect(() => {
        fetchAccounts();
        getStepsDetails();
        getDepartmentDetailslist();
        getDrawers();
        // getUserList();
    }, []);

    useEffect(() => {
        if (department?.id) {
            // setUpdateValue('users', null);
            getUserList(department?.id);
        }
    }, [department?.id]);

    // useEffect(() => {
    //     if (division?.id) {
    //         setDepartment(null)
    //         // setUpdateValue('users', null);
    //         setSelectedUsers([])
    //         getDepartmentDetailslist();
    //     }
    // }, [division?.id]);

    const fetchAccounts = async () => {
        setLoading(true); // Start loading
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
                // console.log('Fetched users:', mappedUsers);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };
    // useEffect(() => {
    //     if (rowID) {
    //         fetchDepartmentsbyID(rowID);
    //     }
    // }, [rowID]);
    // const fetchDepartmentsbyID = async (idToFilterBy?: string) => {
    //     if (!idToFilterBy) return;

    //     setisLoading(true);
    //     try {
    //         const response = await commonService.getServices(`/division/${idToFilterBy}`);
    //         const data = response?.data;
    //         if (data) {
    //             updateFormFields(data); // Assuming this sets form fields
    //         }
    //     } catch (error) {
    //         console.error('Error fetching department by ID:', error);
    //     } finally {
    //         setisLoading(false);
    //     }
    // };

    const updateFormFields = (rowData: any) => {
        setDepartmentCode(rowData.division_code || '');
        setDepartmentName(rowData.division_name || '');
        setFileTypeName(rowData.department.department_name || '');
        setDrawerName(rowData.file_type.name || null);
        setDepartmentDescription(rowData.division_description || '');
        setChecked(rowData.is_common || false);

        setSelectedFolderType(rowData.fileType || null);

        const users =
            rowData.accounts?.map((item: any) => ({
                id: item.account.id,
                user_name: item.account.user_name,
                account_name: item.account.account_name,
                accessControl: item.is_admin
            })) || [];

        setPreviewUsers(users);
        // console.log('Set previewUsers from API:', users);
        setSelectedUsers(users.map((user: { id: any }) => user.id));
    };

    // useEffect(() => {
    //     getDepartmentDetails();
    //     ProductService.getDepartmentsData().then((data) => setProducts(data));
    // }, []);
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
        if (previewUsers.length === 0) {
            showError('At least one user must be assigned.');
            return;
        }

        // ✅ Validation: at least one admin
        // const hasAdmin = previewUsers.some((user) => user.accessControl === true);
        // if (!hasAdmin) {
        //     showError('At least one user must be marked as admin.');
        //     return;
        // }

        // const body = {
        //     users: previewUsers.map((user) => ({
        //         id: user.id,
        //         // is_admin: user.accessControl
        //     }))
        // };

        //  const body = previewUsers.map(user => user.id);
        const body = {
            users: previewUsers.map((user) => user.id)
        };

        setisLoading(true);

        commonService
            .patchService(`/steps/${rowID}`, body) // 🟡 PATCH call
            .then((res) => {
                showSuccess(res?.message || 'Step updated successfully');
                router.push('/idms/settings/advanced-settings/step_config');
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

    const deleteUserTemplate = (rowData: any) => {
        const deleteCheckUserEdit = async () => {
            try {
                const response = await commonService.postService('/division/check-user', { user: rowData?.id, step: rowID, type: 'step' });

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
                showSuccess(res?.message);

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

    // const renderHeader1 = () => {
    //     return (
    //         <>
    //             <div className="p-4">
    //                 <div className="flex flex-wrap gap-4">

    //                     <div className="field w-full md:w-16rem">
    //                         <label htmlFor="department_code">Step Name {<span className="text-red-500">*</span>}</label>

    //                         <InputText
    //                             id="department_code"
    //                             className={`mt-2 w-full ${errors.departmentCode ? 'p-invalid' : ''}`}
    //                             value={departmentCode}
    //                             maxLength={10}
    //                             onChange={(e) => {
    //                                 const value = e.target.value;
    //                                 if (value.trim() === '' && value !== '') {
    //                                     return;
    //                                 }
    //                                 setDepartmentCode(value);
    //                                 if (errors.departmentCode) {
    //                                     setErrors((prev) => ({ ...prev, departmentCode: '' }));
    //                                 }
    //                             }}
    //                             disabled={isViewMode || isEditMode}
    //                         />
    //                         {errors.departmentCode && <small className="p-error">{errors.departmentCode}</small>}
    //                     </div>

    //                     <div className="field w-full md:w-16rem">
    //                         <label htmlFor="department_name">
    //                             Drawer <span className="text-red-500">*</span>
    //                         </label>
    //                         <div
    //                             className="relative department-name-tooltip-target"
    //                             data-pr-tooltip={departmentName?.length > 27 ? departmentName : 'No Department Name'}
    //                             data-pr-position="bottom"
    //                             data-pr-disabled={!(isViewMode || isEditMode) || departmentName?.length <= 27}
    //                         >
    //                             <InputText
    //                                 id="department_name"
    //                                 className={`mt-2 w-full ${errors.departmentName ? 'p-invalid' : ''}`}
    //                                 value={departmentName}
    //                                 onChange={(e) => {
    //                                     const value = e.target.value;
    //                                     if (value.trim() === '' && value !== '') {
    //                                         return;
    //                                     }
    //                                     setDepartmentName(value);
    //                                     if (errors.departmentName) {
    //                                         setErrors((prev) => ({ ...prev, departmentName: '' }));
    //                                     }
    //                                 }}
    //                                 disabled={isViewMode || isEditMode}
    //                                 maxLength={50}
    //                                 style={{
    //                                     textOverflow: 'ellipsis',
    //                                     overflow: 'hidden',
    //                                     whiteSpace: 'nowrap',
    //                                     pointerEvents: 'auto'
    //                                 }}
    //                             />
    //                         </div>

    //                         <Tooltip
    //                             target=".department-name-tooltip-target"
    //                             position="bottom"
    //                             pt={{
    //                                 text: {
    //                                     style: {
    //                                         width: '250px',
    //                                         whiteSpace: 'normal',
    //                                         wordWrap: 'break-word',
    //                                         textAlign: 'center'
    //                                     }
    //                                 },
    //                                 arrow: {
    //                                     style: {
    //                                         left: '50%',
    //                                         transform: 'translateX(-50%)'
    //                                     }
    //                                 }
    //                             }}
    //                         />

    //                         {errors.departmentName && <small className="p-error">{errors.departmentName}</small>}
    //                     </div>

    //                     <div className="field w-full md:w-16rem">
    //                         <label htmlFor="department_description">
    //                             Department <span className="text-red-500">*</span>
    //                         </label>

    //                         <div
    //                             className="relative department-description-tooltip-target"
    //                             data-pr-tooltip={departmentDescription?.length > 27 ? departmentDescription : 'No Description'}
    //                             data-pr-position="bottom"
    //                             data-pr-disabled={!(isViewMode || isEditMode) || departmentDescription?.length <= 27}
    //                         >
    //                             <InputText
    //                                 id="department_description"
    //                                 className={`mt-2 w-full ${errors.departmentDescription ? 'p-invalid' : ''}`}
    //                                 maxLength={250}
    //                                 value={departmentDescription}
    //                                 onChange={(e) => {
    //                                     const value = e.target.value;
    //                                     if (value.trim() === '' && value !== '') {
    //                                         return;
    //                                     }
    //                                     setDepartmentDescription(value);
    //                                     if (errors.departmentDescription) {
    //                                         setErrors((prev) => ({ ...prev, departmentDescription: '' }));
    //                                     }
    //                                 }}
    //                                 disabled={isViewMode || isEditMode}
    //                                 style={{
    //                                     textOverflow: 'ellipsis',
    //                                     overflow: 'hidden',
    //                                     whiteSpace: 'nowrap',
    //                                     pointerEvents: 'auto'
    //                                 }}
    //                             />
    //                         </div>

    //                         <Tooltip
    //                             target=".department-description-tooltip-target"
    //                             position="bottom"
    //                             pt={{
    //                                 text: {
    //                                     style: {
    //                                         width: '250px',
    //                                         minWidth: '250px',
    //                                         maxWidth: '250px',
    //                                         whiteSpace: 'normal',
    //                                         wordWrap: 'break-word',
    //                                         display: 'inline-block',
    //                                         textAlign: 'center' // Centers text inside the tooltip
    //                                     }
    //                                 },
    //                                 arrow: {
    //                                     style: {
    //                                         left: '50%',
    //                                         transform: 'translateX(-50%)' // Centers the arrow dynamically
    //                                     }
    //                                 }
    //                             }}
    //                         />
    //                         {errors.departmentDescription && <small className="p-error">{errors.departmentDescription}</small>}
    //                     </div>

    //                     {/* Add User Button */}
    //                     {!isViewMode && (
    //                         <div className="flex align-items-end ml-auto">
    //                             <Button
    //                                 type="button"
    //                                 label="Add User"
    //                                 icon="pi pi-plus"
    //                                 outlined
    //                                 className="h-3rem"
    //                                 onClick={() => {
    //                                     setPreviousSelectedUsers([...selectedUsers]); // ✅ backup
    //                                     setVisible(true); // ✅ open dialog
    //                                 }}
    //                                 disabled={isAddUserDisabled && mode !== 'edit'}
    //                             />
    //                         </div>
    //                     )}

    //                     <Dialog
    //                         draggable={false}
    //                         visible={visible}
    //                         modal
    //                         header={headerElement}
    //                         footer={footerContent}
    //                         style={{ width: '35rem', maxHeight: '80vh' }}
    //                         onHide={() => {
    //                             if (!visible) return;
    //                             setVisible(false);
    //                             // Revert to previous selection if user cancels
    //                             setSelectedUsers(previousSelectedUsers);
    //                         }}
    //                     >
    //                         <div className="grid py-2">
    //                             <div className="col-12">
    //                                 <div className="field col-12">
    //                                     <label htmlFor="User">User</label>
    //                                     <MultiSelect
    //                                         value={selectedUsers}
    //                                         onChange={handleUserChange}
    //                                         options={users}
    //                                         optionLabel="user_name"
    //                                         placeholder="Select Users"
    //                                         maxSelectedLabels={1}
    //                                         optionValue="id"
    //                                         className="w-full"
    //                                         filter
    //                                         onFilter={(event: any) => {
    //                                             setDropdownCreatedBySearch(event.filter);
    //                                         }}
    //                                     />
    //                                 </div>
    //                             </div>
    //                         </div>
    //                     </Dialog>
    //                 </div>
    //             </div>
    //         </>
    //     );
    // };
    const renderHeader1 = () => {
        return (
            <>
                <div className="p-4">
                    <div className="flex flex-wrap gap-4">
                        {/* Step Name Field */}
                        <div className="field w-full md:w-16rem">
                            <label htmlFor="step_name">Step Name {<span className="text-red-500">*</span>}</label>
                            <InputText
                                id="step_name"
                                className={`mt-2 w-full ${errors.departmentCode ? 'p-invalid' : ''}`}
                                value={stepName}
                                maxLength={50}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    setStepName(value);
                                    if (errors.departmentCode) {
                                        setErrors((prev) => ({ ...prev, departmentCode: '' }));
                                    }
                                }}
                                disabled={isViewMode || isEditMode}
                            />
                            {errors.departmentCode && <small className="p-error">{errors.departmentCode}</small>}
                        </div>

                        {/* Department Field */}

                        {/* Division Field */}
                        <div className="field w-full md:w-16rem">
                            <label htmlFor="division">
                                Drawer <span className="text-red-500">*</span>
                            </label>
                            <div
                                className="relative division-tooltip-target"
                                data-pr-tooltip={division?.name && division.name.length > 27 ? division.name : 'No Division'}
                                data-pr-position="bottom"
                                data-pr-disabled={!(isViewMode || isEditMode) || !division?.name || division.name.length <= 27}
                            >
                                {isViewMode || isEditMode ? (
                                    <InputText
                                        id="division"
                                        className={`mt-2 w-full ${errors.departmentDescription ? 'p-invalid' : ''}`}
                                        value={division?.name || ''}
                                        onChange={(e) => {
                                            // setFilterDrawer(e.value)
                                            // If you want to make this editable, you'll need to implement proper division selection
                                        }}
                                        disabled={true} // Assuming division is selected from dropdown in actual implementation
                                        maxLength={50}
                                        style={{
                                            textOverflow: 'ellipsis',
                                            overflow: 'hidden',
                                            whiteSpace: 'nowrap',
                                            pointerEvents: 'auto'
                                        }}
                                    />
                                ) : (
                                    <Dropdown
                                        id="division"
                                        className={`mt-2 w-full ${errors.departmentDescription ? 'p-invalid' : ''}`}
                                        value={division}
                                        options={draweroptions}
                                        optionLabel="label"
                                        optionValue="value"
                                        onChange={(e) => {
                                            setDivision(e.value);
                                            if (errors.departmentDescription) {
                                                setErrors((prev) => ({ ...prev, departmentDescription: '' }));
                                            }
                                            getUserList(e.value.id);
                                        }}
                                        placeholder="Select Drawer"
                                        disabled={isViewMode || isEditMode}
                                    />
                                )}
                            </div>
                            <Tooltip
                                target=".division-tooltip-target"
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
                            {errors.departmentDescription && <small className="p-error">{errors.departmentDescription}</small>}
                        </div>

                        <div className="field w-full md:w-16rem">
                            <label htmlFor="department">
                                Department <span className="text-red-500">*</span>
                            </label>
                            <div
                                className="relative department-tooltip-target"
                                data-pr-tooltip={department?.name && department.name.length > 27 ? department.name : 'No Department'}
                                data-pr-position="bottom"
                                data-pr-disabled={!(isViewMode || isEditMode) || !department?.name || department.name.length <= 27}
                            >
                                {isViewMode || isEditMode ? (
                                    <InputText
                                        id="department"
                                        className={`mt-2 w-full ${errors.departmentName ? 'p-invalid' : ''}`}
                                        value={department?.name || ''}
                                        onChange={(e) => {
                                            // If you want to make this editable, you'll need to implement proper department selection
                                            // For now, keeping it as display-only if it comes from API
                                        }}
                                        disabled={true} // Assuming department is selected from dropdown in actual implementation
                                        maxLength={50}
                                        style={{
                                            textOverflow: 'ellipsis',
                                            overflow: 'hidden',
                                            whiteSpace: 'nowrap',
                                            pointerEvents: 'auto'
                                        }}
                                    />
                                ) : (
                                    <Dropdown
                                        id="department"
                                        className={`mt-2 w-full ${errors.departmentName ? 'p-invalid' : ''}`}
                                        value={department}
                                        options={departmentOptions}
                                        optionLabel="label"
                                        optionValue="value"
                                        onChange={(e) => {
                                            setDepartment(e.value);
                                            setFilterDepartment(e.value);
                                            //   console.log('Selected Department:', e.value);
                                            //   console.log('Selected Department ID:', filterDepartment);
                                            if (errors.departmentName) {
                                                setErrors((prev) => ({ ...prev, departmentName: '' }));
                                            }
                                            getUserList(e.value.id);
                                        }}
                                        placeholder="Select Department"
                                        disabled={isViewMode || isEditMode}
                                    />
                                )}
                            </div>
                            <Tooltip
                                target=".department-tooltip-target"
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
                                        setPreviousSelectedUsers([...selectedUsers]);
                                        setVisible(true);
                                    }}
                                    disabled={isAddUserDisabled && mode === 'view'}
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
                                setSelectedUsers(previousSelectedUsers);
                            }}
                        >
                            <div className="grid py-2">
                                <div className="col-12">
                                    <div className="field col-12">
                                        <label htmlFor="User">Users</label>
                                        <MultiSelect
                                            value={selectedUsers}
                                            onChange={handleUserChange}
                                            options={useroptions}
                                            optionLabel="name"
                                            placeholder="Select Users"
                                            maxSelectedLabels={1}
                                            optionValue="id"
                                            className="w-full"
                                            filter
                                            onFilter={(event: any) => {
                                                setDropdownCreatedBySearch(event.filter);
                                            }}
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

    return (
        <>
            {/* <i className="pi pi-arrow-left mr-2"  onClick={teamsList}></i>
        <span className='text-blue-600'>Back To Teams</span> */}
            {isloading && <Loader />}
            <Button label="Back To Step" link icon="pi pi-arrow-left" onClick={teamsList} />
            {/* <h2 className="text-3xl mb-5">{isViewMode ? 'View Department' : isEditMode ? 'Edit Department Users' : 'Add Department'}</h2>
             */}
            <div
                className="flex align-items-center justify-content-between"
                style={{ marginBottom: '1.25rem', marginTop: '1.25rem' }} // this equals mb-5
            >
                <h2 className="text-3xl m-0">{isViewMode ? 'View Step' : isEditMode ? 'Edit Step' : 'Create Step'}</h2>
            </div>

            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            // value={selectedUsers}
                            value={previewUsers}
                            //   value={userss}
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
                            {/* <Column header="Is Admin" body={accessControlTemplate} style={{ minWidth: '22rem' }} /> */}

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
