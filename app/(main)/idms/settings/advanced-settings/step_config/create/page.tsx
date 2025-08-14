'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { Tooltip } from 'primereact/tooltip';
import { InputSwitch } from 'primereact/inputswitch';

interface User {
    id: string;
    account_name: string;
    user_name: string;
    accessControl?: boolean;
}

interface Department {
    id: string;
    name: string;
}

interface Division {
    id: string;
    name: string;
}
interface users {
    id: string;
    account_name: string;
    user_name: string;
    accessControl: boolean;
}
export default function AddStep() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [stepName, setStepName] = useState('');
    const [division, setDivision] = useState<Division | null>(null);
    const [department, setDepartment] = useState<Department | null>(null);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [previewUsers, setPreviewUsers] = useState<User[]>([]);
    const [visible, setVisible] = useState(false);
    const [drawerOptions, setDrawerOptions] = useState<any[]>([]);
    const [departmentOptions, setDepartmentOptions] = useState<any[]>([]);
    const [userOptions, setUserOptions] = useState<any[]>([]);
    const [previousSelectedUsers, setPreviousSelectedUsers] = useState<string[]>([]);
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState('');
    const [usersInitial, setUsersInitial] = useState<users[]>([]); //

    const [errors, setErrors] = useState({
        stepName: '',
        division: '',
        department: '',
        users: ''
    });

    // Fetch initial data
    useEffect(() => {
        getDrawers();
        fetchAccountsInitial(); // Fetch accounts initially
    }, []);

    // Get drawers (divisions)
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
    const getDrawers = () => {
        commonService
            .getServices(`/department/list-all`)
            .then((res) => {
                const result = res?.data?.map((item: any) => ({
                    name: item.department_name,
                    id: item.id,
                    label: item.department_name,
                    value: { id: item.id, name: item.department_name }
                }));
                setDrawerOptions(result);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    // Get departments when division is selected
    const getDepartmentDetails = async (divisionId: string) => {
        try {
            const response = await commonService.postServiceWithParams(`/division/list`, { filter: { department: divisionId } }, { per_page: 50 });

            const departments = response?.data?.results?.map((item: any) => ({
                name: item.division_name,
                id: item.id,
                label: item.division_name,
                value: { id: item.id, name: item.division_name }
            }));

            setDepartmentOptions(departments);
        } catch (error) {
            console.error('Error fetching departments:', error);
        } finally {
            setLoading(false);
        }
    };

    // Get users when department is selected
    // Get users when department is selected
    const getUserList = async (departmentId: string) => {
        try {
            const response = await commonService.getServices(`/division/${departmentId}`);
            const accounts = response?.data?.accounts?.map((item: any) => ({
                id: item.account?.id,
                name: item.account?.account_name || item.account?.user_name, // Fallback to user_name if account_name doesn't exist
                account_name: item.account?.account_name,
                user_name: item.account?.user_name
            }));
            setUserOptions(accounts);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    // Handle division change
    const handleDivisionChange = (e: any) => {
        setDivision(e.value);
        setDepartment(null);
        setSelectedUsers([]);
        setPreviewUsers([]);
        getDepartmentDetails(e.value.id);
    };

    // Handle department change
    const handleDepartmentChange = (e: any) => {
        setDepartment(e.value);
        setSelectedUsers([]);
        setPreviewUsers([]);
        getUserList(e.value.id);
    };

    // Add selected users to preview
    // Add selected users to preview
    const handleAddUsers = () => {
        if (selectedUsers.length === 0) {
            showError('Please select at least one user');
            return;
        }

        // Get the full user objects for the selected IDs
        const selectedUserObjects = usersInitial.filter((user) => selectedUsers.includes(user.id));

        // Merge with existing users, avoiding duplicates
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
    };

    // Toggle admin status for a user
    const toggleAdminStatus = (userId: string) => {
        setPreviewUsers((prevUsers) => prevUsers.map((user) => (user.id === userId ? { ...user, accessControl: !user.accessControl } : user)));
    };

    // Validate form before submission
    const validateForm = () => {
        const newErrors = {
            stepName: !stepName.trim() ? 'Step name is required' : '',
            division: !division ? 'Drawer is required' : '',
            department: !department ? 'Department is required' : '',
            users: previewUsers.length === 0 ? 'At least one user must be assigned' : ''
        };

        setErrors(newErrors);
        return Object.values(newErrors).every((error) => !error);
    };

    // Submit the form
    const handleSubmit = () => {
        if (!validateForm()) return;

        const body = {
            step_name: stepName,
            department: division?.id,
            division: department?.id,
            users: previewUsers.map((user) => ({
                id: user.id,
                is_admin: user.accessControl || false
            }))
        };

        setLoading(true);
        commonService
            .postService('/steps/create', body)
            .then((res) => {
                showSuccess('Step created successfully');
                router.push('/idms/settings/advanced-settings/step_config');
            })
            .catch((err) => {
                showError(err?.message || 'Failed to create step');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // Admin toggle template for DataTable
    const adminToggleTemplate = (rowData: User) => {
        return (
            <div className="flex align-items-center gap-2">
                <InputSwitch checked={rowData.accessControl || false} onChange={() => toggleAdminStatus(rowData.id)} />
                <span>{rowData.accessControl ? 'Admin' : 'User'}</span>
            </div>
        );
    };

    // Render header for the users table
    const renderHeader = () => {
        return (
            <div className="p-4">
                <div className="flex flex-wrap gap-4">
                    {/* Step Name Field */}
                    <div className="field w-full md:w-16rem">
                        <label htmlFor="step_name">
                            Step Name <span className="text-red-500">*</span>
                        </label>
                        <InputText
                            id="step_name"
                            className={`mt-2 w-full ${errors.stepName ? 'p-invalid' : ''}`}
                            value={stepName}
                            maxLength={50}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value.trim() === '' && value !== '') return;
                                setStepName(value);
                                if (errors.stepName) {
                                    setErrors((prev) => ({ ...prev, stepName: '' }));
                                }
                            }}
                        />
                        {errors.stepName && <small className="p-error">{errors.stepName}</small>}
                    </div>

                    {/* Division (Drawer) Field */}
                    <div className="field w-full md:w-16rem">
                        <label htmlFor="division">
                            Drawer <span className="text-red-500">*</span>
                        </label>
                        <Dropdown id="division" className={`mt-2 w-full ${errors.division ? 'p-invalid' : ''}`} value={division} options={drawerOptions} optionLabel="name" onChange={handleDivisionChange} placeholder="Select Drawer" filter />
                        {errors.division && <small className="p-error">{errors.division}</small>}
                    </div>

                    {/* Department Field */}
                    <div className="field w-full md:w-16rem">
                        <label htmlFor="department">
                            Department <span className="text-red-500">*</span>
                        </label>
                        <Dropdown
                            id="department"
                            className={`mt-2 w-full ${errors.department ? 'p-invalid' : ''}`}
                            value={department}
                            options={departmentOptions}
                            optionLabel="name"
                            onChange={handleDepartmentChange}
                            placeholder="Select Department"
                            disabled={!division}
                            filter
                        />
                        {errors.department && <small className="p-error">{errors.department}</small>}
                    </div>

                    {/* Add User Button */}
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
                            disabled={!department}
                        />
                    </div>
                </div>
            </div>
        );
    };

    // Footer for the add users dialog
    const dialogFooter = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Cancel"
                onClick={() => {
                    setSelectedUsers(previousSelectedUsers);
                    setVisible(false);
                }}
            />
            <Button className="flex-1" label="Add" onClick={handleAddUsers} />
        </div>
    );

    return (
        <>
            {loading && <Loader />}

            {/* <div className="flex flex-column gap-2 mb-4">
                <Button 
                    label="Back to Steps" 
                    link 
                    icon="pi pi-arrow-left" 
                    onClick={() => router.push('/idms/settings/advanced-settings/step_config')} 
                    className="p-0"
                />
                <h2 className="text-3xl m-0">Create Step</h2>
            </div> */}
            <Button label="Back To Step" link icon="pi pi-arrow-left" onClick={() => router.push('/idms/settings/advanced-settings/step_config')} />
            {/* <h2 className="text-3xl mb-5">{isViewMode ? 'View Department' : isEditMode ? 'Edit Department Users' : 'Add Department'}</h2>
             */}
            <div
                className="flex align-items-center justify-content-between"
                style={{ marginBottom: '1.25rem', marginTop: '1.25rem' }} // this equals mb-5
            >
                <h2 className="text-3xl m-0">{'Create Step'}</h2>
                {/* <div className="flex align-items-center gap-2" style={{ marginTop: '2px' }}>
                                <Checkbox inputId="common" checked={isComman} disabled={isViewMode || isEditMode} onChange={(e: any) => setIsComman(e.checked)} />
                                <label htmlFor="common" style={{ margin: 0, fontWeight: 600 }}>
                                    Common
                                </label>
                            </div> */}
            </div>

            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={previewUsers}
                            header={renderHeader()}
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
                            <Column field="account_name" header="Account Name" className="font-bold" style={{ minWidth: '20rem' }} />
                            <Column field="user_name" header="User Name" style={{ minWidth: '20rem' }} />
                            {/* <Column header="Access Level" body={adminToggleTemplate} style={{ minWidth: '15rem' }} /> */}
                            <Column
                                header="Action"
                                body={(rowData) => (
                                    <Button
                                        icon="pi pi-trash"
                                        className="p-button-danger"
                                        onClick={() => {
                                            setPreviewUsers((prev) => prev.filter((user) => user.id !== rowData.id));
                                            // Remove from MultiSelect
                                            setSelectedUsers((prev) => prev.filter((user: any) => (user.id || user) !== rowData.id));
                                        }}
                                    />
                                )}
                                style={{ minWidth: '10rem' }}
                            />
                        </DataTable>
                    </div>
                </div>

                <div className="col-12 flex justify-content-end gap-3 mt-4">
                    {/* <Button 
                        label="Cancel" 
                        severity="secondary" 
                        onClick={() => router.push('/idms/settings/advanced-settings/step_config')} 
                    /> */}
                    <Button label="Save" onClick={handleSubmit} disabled={!stepName || !division || !department || previewUsers.length === 0} />
                </div>
            </div>

            {/* Add Users Dialog */}
            <Dialog
                visible={visible}
                draggable={false}
                modal
                header="Add Users"
                footer={dialogFooter}
                style={{ width: '35rem', maxHeight: '80vh' }}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    setSelectedUsers(previousSelectedUsers);
                }}
            >
                <div className="grid py-2">
                    <div className="col-12">
                        <div className="field">
                            <label htmlFor="users">Select Users</label>
                            <MultiSelect
                                id="users"
                                value={selectedUsers}
                                onChange={(e) => setSelectedUsers(e.value)}
                                options={userOptions}
                                maxSelectedLabels={1}
                                optionLabel="name"
                                optionValue="id"
                                placeholder="Select Users"
                                className="w-full"
                                filter
                                onFilter={(e) => setDropdownCreatedBySearch(e.filter)}
                            />
                        </div>
                    </div>
                </div>
            </Dialog>
        </>
    );
}
