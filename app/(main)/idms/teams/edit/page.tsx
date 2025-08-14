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

interface users {
    id: string;
    account_name: string;
    user_name: string;
    access_control: boolean;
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
    const [visible, setVisible] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [users, setUsers] = useState<users[]>([]);
    const [previewUsers, setPreviewUsers] = useState<users[]>([]); // State for table preview
    const [checked, setChecked] = useState(false);
    const [departments, setDepartments] = useState<any[]>([]);
    const [selectedDepartment, setSelectedDepartment] = useState<Department>();
    const [teamName, setTeamName] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [departName, setDepartName] = useState<string>('');
    const [isloading, setisLoading] = useState<boolean>(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState('');
    const id = searchParams.get('id');

    const handleUserChange = (e: any) => {
        setSelectedUsers([...e.value]); // Update state with the selected users array
    };

    useEffect(() => {
        getTeamsDetails(id);
    }, [id]);

    const getTeamsDetails = async (id?: any) => {
        try {
            const response = await commonService?.getServices(`/team/${id}`);
            if (response?.status === 'success') {
                setTeamName(response?.data?.team_name);
                setSelectedDepartment({
                    id: response?.data?.division?.id,
                    department_name: response?.data?.division?.division_name,
                    department_description: response?.data?.division?.division_description
                });
                const reviewFinal: any = response?.data.team_member?.map((item: any) => {
                    return {
                        id: item?.account?.id,
                        user_name: item?.account?.user_name,
                        account_name: item?.account?.account_name,
                        access_control: item?.account?.is_active
                    };
                });
                const selectDropdowns: any = response?.data.team_member?.map((item: any) => {
                    return {
                        id: item?.account?.id,
                        user_name: item?.account?.user_name,
                        account_name: item?.account?.account_name
                    };
                });
                setSelectedUsers(selectDropdowns);
                setPreviewUsers(reviewFinal);
            }
        } catch (error: any) {}
    };
    const handleAddUsers = () => {
        // 1) If nothing is selected, show an error
        if (selectedUsers.length === 0) {
            showError('Users should be selected');
            return;
        }

        // 2) Build a new “preview” list that exactly matches selectedUsers.
        //    - If a selected user was already in previewUsers, carry over its object (and any flags like access_control).
        //    - Otherwise, add the user freshly with access_control: false.
        const newPreview = selectedUsers.map((sel) => {
            const already = previewUsers.find((pu) => pu.id === sel.id);
            if (already) {
                return already; // keep whatever access_control (or other properties) it already had
            }
            return {
                ...sel,
                access_control: false
            };
        });

        // 3) Replace previewUsers with exactly newPreview (this automatically “removes” any old previewUsers
        //    that aren’t currently selected).
        setPreviewUsers(newPreview);

        // 4) Close the modal/overlay
        setVisible(false);
    };

    const teamsList = () => {
        router.push('/idms/teams/list');
    };
    const updateTeam = () => {
        let hasError = false;

        if (teamName.length > 200) {
            hasError = true;
        }

        if (!teamName || teamName.trim() === '') {
            setError('Please enter a valid Team Name');
            hasError = true;
        } else if (teamName.length > 200) {
            setError('Team Name cannot exceed 200 characters');
            hasError = true;
        }

        if (!selectedDepartment) {
            setDepartName('Please select the Department');
            hasError = true;
        } else {
            setDepartName('');
        }
        if (previewUsers.length <= 0) {
            showError('Please select the User');
        }
        if (hasError) return;
        const finalUser: any = previewUsers?.map((item: any) => {
            return { id: item?.id, is_admin: item?.accessControl };
        });
        const body = {
            team_name: teamName,
            users: finalUser,
            division: selectedDepartment?.id
        };
        setisLoading(true);
        const apiPromiseawait = commonService
            .patchService(`/team/${id}`, body)
            .then((res) => {
                router.push('/idms/teams/list');
                showSuccess(res?.message);
                setisLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setisLoading(false);
            });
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
            <span className="font-bold white-space-nowrap"> Edit User</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Cancel" onClick={() => setVisible(false)}></Button>
            <Button className="flex-1" label="Add" onClick={handleAddUsers}></Button>
        </div>
    );
    useEffect(() => {
        fetchAccounts();
        fetchDepartments();
    }, []);
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBySearch]);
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
            })
            .catch((err) => {
                showError(err?.message);
            });
    };

    const fetchDepartments = async () => {
        setLoading(true); // Start loading
        const apiCallPromise = await commonService
            .getServices(`/division/list-all`)
            .then((res) => {
                const mappedDepartments =
                    res?.data.map((item: any) => ({
                        id: item.id,
                        department_name: item.division_name, // Change 'file_name' to the correct property if needed
                        department_description: item.division_description
                    })) || [];
                setDepartments(mappedDepartments);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between">
                    <div className="flex gap-3">
                        <div>
                            {' '}
                            <InputText
                                value={teamName}
                                placeholder="Enter Team Name"
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length > 0 && value[0] === ' ') {
                                        setError('Team name cannot start with a space.');
                                        return;
                                    } else if (value.length <= 50) {
                                        setTeamName(value);
                                        setError('');
                                    } else {
                                        setError('Team name cannot exceed 50 characters.');
                                    }
                                }}
                                className="w-18rem"
                            />
                            {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
                        </div>
                        <div>
                            {' '}
                            <Dropdown
                                value={selectedDepartment}
                                onChange={(e) => {
                                    setSelectedDepartment(e.value);
                                    setDepartName('');
                                }}
                                options={departments}
                                optionLabel="department_name"
                                placeholder="Select a Department"
                                className="w-full md:w-18rem"
                            />
                            {departName && <p className="text-red-400 text-sm mt-1">{departName}</p>}
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {/* <div>
                        {showSearch ?
                            <div className="p-inputgroup flex-1">
                                <InputText
                                    value={searchValue}
                                    onChange={handleChange}
                                    placeholder="Search" />
                                <Button  icon="pi pi-search" onClick={handleSearch} />
                            </div> : <Button  type="button" icon="pi pi-search" outlined onClick={handleSearch} />
                        }
                    </div> */}
                        <Button type="button" label="Add User" icon="pi pi-plus" outlined onClick={() => setVisible(true)} />
                        {visible && (
                            <>
                                {' '}
                                <Dialog
                                    draggable={false}
                                    visible={visible}
                                    modal
                                    header={headerElement}
                                    footer={footerContent}
                                    style={{ width: '35rem', maxHeight: '80vh' }}
                                    onHide={() => {
                                        if (!visible) return;

                                        // Build a new array of the same object‐references that come from `users[]`
                                        const synced = previewUsers
                                            .map((prev) => {
                                                // find the *exact* object from `users` that has this id
                                                return users.find((u) => u.id === prev.id);
                                            })
                                            .filter((u): any => !!u);
                                        // (the filter just removes any unmatched, but normally they should all match)

                                        setSelectedUsers(synced);
                                        setVisible(false);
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
                                                    display="chip"
                                                    filter
                                                    placeholder="Select Users"
                                                    maxSelectedLabels={3}
                                                    className="w-full"
                                                    onFilter={(event: any) => {
                                                        setDropdownCreatedBySearch(event.filter);
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </Dialog>
                            </>
                        )}
                    </div>
                </div>
            </>
        );
    };

    const header1 = renderHeader1();

    const accessControlTemplate = (rowData: any) => {
        const handleToggle = (e: any) => {
            setPreviewUsers((prevUsers) => prevUsers.map((user) => (user.id === rowData.id ? { ...user, accessControl: e.value } : user)));
        };

        return <InputSwitch checked={rowData.accessControl || false} onChange={handleToggle} />;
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
            <Button label="Back To Teams" link icon="pi pi-arrow-left" onClick={teamsList} />
            <h2 className="text-5xl mb-5">Edit Team</h2>
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={previewUsers}
                            header={header1}
                            // tableStyle={{ minHeight: '30rem' }}
                            stripedRows
                            rowHover
                            emptyMessage={
                                <div className="flex flex-column align-items-center">
                                    <Button type="button" icon="pi pi-file text-4xl " className="p-4" rounded />
                                    <span className="font-bold mt-2 text-lg">No Result Found</span>
                                    <span className="text-secondary mt-1 text-center pb-2">
                                        There are no Users assigned to this Team yet. The
                                        <br /> newly added Users will show up here.
                                    </span>
                                </div>
                            }
                        >
                            <Column header="Account Name" field="account_name" style={{ minWidth: '22rem' }} className="font-bold" sortable />

                            <Column header="User Name" field="user_name" dataType="date" style={{ minWidth: '22rem' }} sortable />

                            <Column header="Role" body={accessControlTemplate} style={{ minWidth: '22rem' }}></Column>

                            {/* <Column header="Action" field="task_name" style={{ minWidth: '22rem' }} /> */}
                            <Column
                                header="Action"
                                body={(rowData) => (
                                    <Button
                                        icon="pi pi-trash"
                                        onClick={() => {
                                            setPreviewUsers(previewUsers.filter((user) => user.id !== rowData.id));
                                            setSelectedUsers(selectedUsers.filter((user) => user.id !== rowData.id)); // Remove from selected users as well
                                        }}
                                    />
                                )}
                                style={{ minWidth: '10rem' }}
                            />
                        </DataTable>
                    </div>
                </div>
                <div className=" col-12 flex justify-content-end gap-3 ">
                    <Button label="Update" onClick={updateTeam}></Button>
                </div>
            </div>
        </>
    );
}
