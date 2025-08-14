'use client';
import React, { useState, useEffect, useRef } from 'react';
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
import { ProductService } from '../../../../../demo/service/ProductService';
import { Demo } from '../../../../../types/demo';
import { Menu } from 'primereact/menu';
function EditUser() {
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const [searchValue, setSearchValue] = useState<string>('');
    const [selectedUser, setSelectedUser] = useState<City | null>(null);
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [visible, setVisible] = useState<boolean>(false);
    const router = useRouter();

    interface City {
        name: string;
        code: string;
    }

    interface User {
        name: string;
        code: string;
    }

    useEffect(() => {
        ProductService.getUsergroupData().then((data) => setProducts(data));
    }, []);

    const users: User[] = [
        { name: 'Joe', code: 'NY' },
        { name: 'Jia', code: 'RM' },
        { name: 'Priya', code: 'LDN' },
        { name: 'Devi', code: 'IST' },
        { name: 'Pavan', code: 'PRS' }
    ];

    const handleEdit = () => {
        router.push('/idms/user_groups/add');
    };

    const userGropuList = () => {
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

    const TeamBodyTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">Account Name</span>
                {rowData.Account_Name}
            </>
        );
    };
    const CreatedByTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">User Name</span>
                {rowData.User_Name}
            </>
        );
    };

    const ModifiedByBodyTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">Role</span>
                {rowData.Role}
            </>
        );
    };

    const NoOfUsersBodyTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">No of User</span>
                {rowData.NoOfUsers}
            </>
        );
    };
    const menu = useRef<Menu | null>(null);
    const menuItems = [
        // { label: 'Edit', icon: 'pi pi-pencil' },
        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                /* Add delete handler */
            }
        }
    ];

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        menu.current?.toggle(event);
    };

    const ViewIcon = () => {
        return (
            <div className="text-center">
                <i className="pi pi-trash cursor-pointer text-xl"></i>
            </div>
        );
    };

    // const actionTemplate = (rowData: any) => {
    //     return (
    //         <>
    //             <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
    //             <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
    //         </>
    //     );
    // };

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between">
                    <InputText placeholder="Enter Group Name" className="w-18rem" />
                    <div className="flex gap-3">
                        <div>
                            {/* {showSearch ?
                            <div className="p-inputgroup flex-1">
                                <InputText
                                    value={searchValue}
                                    onChange={handleChange}
                                    placeholder="Search" />
                                <Button  icon="pi pi-search" onClick={handleSearch} />
                            </div> : <Button  type="button" icon="pi pi-search" outlined onClick={handleSearch} />
                        } */}
                        </div>
                        <Button type="button" label="Add User" icon="pi pi-plus" outlined onClick={() => setVisible(true)} />
                        <Dialog
                            draggable={false}
                            visible={visible}
                            modal
                            header={headerElement}
                            footer={footerContent}
                            style={{ width: '35rem', height: '30vh' }}
                            onHide={() => {
                                if (!visible) return;
                                setVisible(false);
                            }}
                        >
                            <div className="grid py-2">
                                <div className="col-12">
                                    <div className="field col-12">
                                        <label htmlFor="Add User">Add User</label>
                                        <MultiSelect value={selectedUser} onChange={(e) => setSelectedUser(e.value)} options={users} optionLabel="name" filter placeholder="Select User" maxSelectedLabels={3} className="w-full" />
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
            {/* <i className="pi pi-arrow-left mr-2"  onClick={userGropuList}></i>
        <span className='text-blue-600'>Back To User Groups</span> */}
            <Button label="Back To User Groups" link icon="pi pi-arrow-left" onClick={userGropuList} />
            <h2 className="text-5xl mb-5">Edit Group</h2>

            <div className="card">
                <DataTable
                    value={products}
                    header={header1}
                    tableStyle={{ minWidth: '50rem', minHeight: '30rem' }}
                    stripedRows
                    rowHover
                    emptyMessage={
                        <div className="flex flex-column align-items-center">
                            <Button type="button" icon="pi pi-file text-4xl " className="p-4" rounded />
                            <span className="font-bold mt-2 text-lg">No Data Found</span>
                            <span className="text-black-alpha-30 mt-1">
                                {' '}
                                There are no Users assigned to this Group yet. The
                                <br /> newly added Users will show up here.
                            </span>
                        </div>
                    }
                >
                    <Column header="Account Name" body={TeamBodyTemplate} field="Team" style={{ minWidth: '25rem', minHeight: '3rem' }} className="font-bold" sortable />

                    <Column header="User Name" field="User Name" body={CreatedByTemplate} style={{ minWidth: '25rem' }} sortable />

                    <Column header="Role" body={ModifiedByBodyTemplate} field="Role" style={{ minWidth: '25rem' }} sortable />
                    {/* <Column header="No Of Users" body={NoOfUsersBodyTemplate} field="users" style={{ minWidth: '10rem' }} sortable /> */}

                    <Column header="Action" body={ViewIcon} field="Action" style={{ minWidth: '5rem' }} />
                </DataTable>
            </div>
        </>
    );
}

export default EditUser;
