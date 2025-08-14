'use client';
import { Button } from 'primereact/button';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable, DataTableExpandedRows, DataTableFilterMeta } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputSwitch } from 'primereact/inputswitch';
import { Checkbox } from 'primereact/checkbox';
import { Demo } from '@/types/demo';
import { Menu } from 'primereact/menu';
import { InputText } from 'primereact/inputtext';

interface User {
    id: number;
    workflowname: string;
    department: string;
    version: string;
    lastmodifiedat: string;
    accessControl?: boolean;
}

function WorkflowManagement() {
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({});
    const [filter, setFilter] = useState<boolean>(false);
    const [globalFilterValue1, setGlobalFilterValue1] = useState('');
    const [expandedRows, setExpandedRows] = useState<any[] | DataTableExpandedRows>([]);
    const [allExpanded, setAllExpanded] = useState(false);
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const [selectedRole, setSelectedRole] = useState(null);
    const [searchValue, setSearchValue] = useState<string>('');
    const [selectedOptions, setSelectedOptions] = useState<any | null>(null);
    const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
    const [checked, setChecked] = useState(false);
    const [inputGroupValue, setInputGroupValue] = useState(false);
    const router = useRouter();

    const roles = [
        { role: 'Examiner', code: 'Em' },
        { role: 'Admin', code: 'Ad' },
        { role: 'Department Manager', code: 'Dm' }
    ];
    const settings = () => {
        router.push('/idms/admin/settings');
    };
    const createWorkflow = () => {
        router.push('/idms/create_workflow');
    };
    const [selectedWorkflows, setSelectedWorkflows] = useState([]);
    const [users, setUsers] = useState([
        { id: 1, workflowname: 'No Fault Clamis', department: 'Admin', version: '1.0', lastmodifiedat: '07/15/2024' },
        { id: 2, workflowname: 'Body injuries', department: 'Examiner', version: '1.0', lastmodifiedat: '07/07/2024' },
        { id: 3, workflowname: 'property Damage clamis', department: 'Pd', version: '1.0', lastmodifiedat: '07/02/2024' },
        { id: 4, workflowname: 'Medical Bills', department: 'MBR', version: '1.0', lastmodifiedat: '06/17/2024' },
        { id: 5, workflowname: 'Police Reports', department: 'AV', version: '1.0', lastmodifiedat: '06/03/2024' },
        { id: 6, workflowname: 'Customer Support', department: 'BI', version: '1.0', lastmodifiedat: '05/21/2024' }
    ]);

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <Button icon="pi pi-filter" text className="p-button-plain"></Button>
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );

    const onSelectionChange = (e: any) => {
        setSelectedWorkflows(e.value);
    };

    const onAccessControlChange = (rowData: any, value: any) => {
        const updatedUsers = users.map((user) => (user.department === rowData.department ? { ...user, accessControl: value } : user));
        setUsers(updatedUsers);
    };
    const accessControlTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.accessControl} onChange={(e) => onAccessControlChange(rowData, e.value)} />;
    };
    const menu = useRef<Menu | null>(null);
    const menuItems = [
        { label: 'Edit', icon: 'pi pi-pencil', command: () => router.push('/idms/create_workflow') },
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

    const actionBodyTemplate = (rowData: any) => {
        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
    };

    const onGlobalFilterChange = (e: any) => {
        setGlobalFilterValue1(e.target.value);
    };

    const header = (
        <>
            <div className="flex justify-content-between align-items-center">
                <h5>Workflow Management</h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText value={globalFilterValue1} onChange={onGlobalFilterChange} placeholder="Search" className="w-full" />
                    </span>
                    {/* <Button icon="pi pi-search" outlined text className="p-button-plain" onClick={() => setFilter(true)} /> */}

                    <Button type="button" icon="pi pi-plus" label="Create workflow" outlined className="w-full sm:w-auto flex-order-0 sm:flex-order-1" onClick={createWorkflow} />
                </div>
            </div>
        </>
    );

    return (
        <>
            <Button label="Back to settings  " link icon="pi pi-arrow-left" onClick={settings} />
            <div className="p-4">
                <div className="grid ">
                    <div className="col-12 ">
                        <div className="card p-0 ">
                            <DataTable
                                value={users}
                                selectionMode={'multiple'}
                                selection={selectedWorkflows}
                                onSelectionChange={onSelectionChange}
                                dataKey="id"
                                header={header}
                                paginatorTemplate="RowsPerPageDropdown CurrentPageReport PrevPageLink NextPageLink"
                                currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
                                rowsPerPageOptions={[5, 10, 15]}
                                responsiveLayout="scroll"
                            >
                                <Column field="workflowname" header="Workflow Name" sortable></Column>
                                <Column field="department" header="Department" sortable></Column>
                                <Column field="version" header="Version" sortable></Column>
                                <Column field="lastmodifiedat" header="Last Modified On" sortable></Column>
                                <Column body={accessControlTemplate} header="Status"></Column>
                                <Column body={actionBodyTemplate} header="Action"></Column>
                            </DataTable>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default WorkflowManagement;
