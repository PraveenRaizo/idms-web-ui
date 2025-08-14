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

export default function TemplateDemo() {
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

    const users: User[] = [
        { name: 'Joe', code: 'NY' },
        { name: 'Jia', code: 'RM' },
        { name: 'Priya', code: 'LDN' },
        { name: 'Devi', code: 'IST' },
        { name: 'Pavan', code: 'PRS' }
    ];

    useEffect(() => {
        ProductService.getDepartmentsData().then((data) => setProducts(data));
    }, []);

    const handleEdit = () => {
        router.push('/idms/departments/edit');
    };

    const departmentList = () => {
        router.push('/idms/departments/list');
    };

    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Add Team</span>
        </div>
    );

    const confirmSave = (
        <div className="flex justify-content-end gap-3 ">
            <Button className="p-button-secondary" label="Cancel" onClick={() => setVisible(false)}></Button>
            <Button label="save" onClick={() => setVisible(false)}></Button>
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
                <span className="p-column-title">Team</span>
                {rowData.Team}
            </>
        );
    };
    const CreatedByTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.created_by}
            </>
        );
    };

    const ModifiedByBodyTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">Last Modified On</span>
                {rowData.last_modified_at}
            </>
        );
    };
    const menu = useRef<Menu | null>(null);
    const menuItems = [
        { label: 'Edit', icon: 'pi pi-pencil', command: () => router.push('/idms/admin/role_edit') },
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

    const actionTemplate = (rowData: any) => {
        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
    };

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between">
                    <InputText placeholder="Enter Drawer Name" className="w-18rem" />
                    <div className="flex gap-3">
                        <Button type="button" label="Add Team" icon="pi pi-plus" outlined onClick={() => setVisible(true)} />
                        <Dialog
                            visible={visible}
                            draggable={false}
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
                                        <label htmlFor="Add Team">Add Team</label>
                                        <MultiSelect value={selectedUser} onChange={(e) => setSelectedUser(e.value)} options={users} optionLabel="name" filter placeholder="Select Team" maxSelectedLabels={3} className="w-full" />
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
            <Button className="mb-2" label="Back To Drawer" link icon="pi pi-arrow-left" onClick={departmentList} />

            <div className="card p-0">
                <DataTable
                    value={products}
                    header={header1}
                    tableStyle={{ minWidth: '50rem', minHeight: '30rem' }}
                    stripedRows
                    rowHover
                    emptyMessage={
                        <div className="flex flex-column align-items-center">
                            <Button type="button" icon="pi pi-file text-4xl " className="p-4" rounded />
                            <span className="font-bold mt-2 text-lg">No Result Found</span>
                            <span className="text-black-alpha-30 mt-1">
                                There are no Teams assigned to this Drawer yet. The
                                <br /> newly added Teams will show up here.
                            </span>
                        </div>
                    }
                >
                    <Column header="Team" body={TeamBodyTemplate} field="Team" style={{ minWidth: '10rem', minHeight: '3rem' }} className="font-bold" sortable />

                    <Column header="Created By" field="Created_by" body={CreatedByTemplate} dataType="date" style={{ minWidth: '10rem' }} sortable />

                    <Column header="Last Modified On" body={ModifiedByBodyTemplate} field="last_modified_at" style={{ minWidth: '10rem' }} sortable />

                    <Column header="Action" body={actionTemplate} field="Action" style={{ minWidth: '10rem' }} />
                </DataTable>
            </div>
            {confirmSave}
        </>
    );
}
