'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { Chips } from 'primereact/chips';
import { MultiSelect } from 'primereact/multiselect';
import UserGroups from '../list/page';
import { commonService } from '@/app/helpers/common.service';

interface City {
    name: string;
    code: string;
}

interface User {
    name: string;
    code: string;
}

function AddUserGroup() {
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [selectedUser, setSelectedUser] = useState<City | null>(null);
    const [groupname, setGroupName] = useState<any>();
    const [visible, setVisible] = useState<boolean>(false);
    let [users, setUsers] = useState<any>();
    const router = useRouter();

    // const users: User[] = [
    //     { name: 'Joe', code: 'NY' },
    //     { name: 'Jia', code: 'RM' },
    //     { name: 'Priya', code: 'LDN' },
    //     { name: 'Devi', code: 'IST' },
    //     { name: 'Pavan', code: 'PRS' }
    // ];
    useEffect(() => {
        // setCurrentTask(localStorage.getItem('currentTask'));
        getGroup();
    }, []);
    const getGroup = () => {
        commonService
            .getServices(`/groups/${localStorage.getItem('currentTask')}`)
            .then((res) => {
                setUsers(res?.data?.users);
                setGroupName(res?.data?.group_name);
            })
            .catch((err) => {});
    };
    const UserGroupsList = () => {
        router.push('/idms/user_groups/list');
    };

    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Add User</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Cancel" onClick={() => setVisible(false)}></Button>
            <Button className="flex-1" label="Add" onClick={() => setVisible(false)}></Button>
        </div>
    );

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between">
                    {/* <InputText placeholder="Enter Group Name" className="w-18rem" /> */}
                    <div className="flex gap-3">
                        <div>
                            {/* {showSearch ? (
                                <div className="p-inputgroup flex-1">
                                    <InputText value={searchValue} onChange={handleChange} placeholder="Search" />
                                    <Button icon="pi pi-search" onClick={handleSearch} />
                                </div>
                            ) : (
                                <Button type="button" icon="pi pi-search" outlined onClick={handleSearch} />
                            )} */}
                        </div>
                        {/* <Button type="button" label="Add User" icon="pi pi-plus" outlined onClick={() => setVisible(true)} /> */}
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
                            }}
                        >
                            <div className="grid py-2">
                                <div className="col-12">
                                    <div className="field col-12">
                                        <label htmlFor="Add User"> User</label>
                                        <MultiSelect value={selectedUser} onChange={(e) => setSelectedUser(e.value)} options={users} optionLabel="name" display="chip" filter placeholder="Select User" maxSelectedLabels={3} className="w-full" />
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

    return (
        <>
            {/* <i className="pi pi-arrow-left mr-2" onClick={departmentList}></i>
            <span className="text-blue-600">Back To Groups</span> */}
            <Button label="Back To User Groups" className="ml-1" link icon="pi pi-arrow-left" onClick={UserGroupsList} />
            <h3 className="text-xl mb-5 ml-3">View Group - {groupname}</h3>
            <div className="grid">
                <div className="col-12 ml-3">
                    <div className="card p-0">
                        <DataTable
                            header={header1}
                            tableStyle={{ minWidth: '50rem' }}
                            value={users}
                            stripedRows
                            rowHover
                            emptyMessage={
                                <div className="flex flex-column align-items-center">
                                    <Button type="button" icon="pi pi-file text-4xl " className="p-4" rounded />
                                    <span className="font-bold mt-2 text-lg">No Result Found</span>
                                    <span className="text-secondary mt-1 text-center">
                                        There are no Users assigned to this Group yet. The
                                        <br /> newly added Users will show up here.
                                    </span>
                                </div>
                            }
                        >
                            <Column header="Account Name" field="account_name" style={{ minWidth: '10rem' }} className="font-bold" sortable />

                            <Column
                                header="User Name"
                                field="user_name"
                                // dataType="date"
                                // style={{ minWidth: '10rem' }}
                                sortable
                            />

                            <Column header="Email" field="email" sortable />

                            {/* <Column header="Action" field="task_name" style={{ minWidth: '10rem' }} /> */}
                        </DataTable>
                    </div>
                </div>
                {/* <div className="col-12 flex justify-content-end gap-2 w-full mt-3">
                    <Button label="Cancel" className="p-button-secondary" onClick={() => router.push('/idms/user_groups/list')} />
                    <Button label="Apply" className="p-button-primary" onClick={() => router.push('/idms/user_groups/list')} />
                </div> */}
            </div>
        </>
    );
}

export default AddUserGroup;
