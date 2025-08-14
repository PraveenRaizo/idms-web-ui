'use client';
import { DataTable, DataTableFilterMeta } from 'primereact/datatable';
import React, { useState } from 'react';
import type { Demo } from '@/types';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Column } from 'primereact/column';
import { classNames } from 'primereact/utils';
import { TaskData } from '../../../../../demo/service/TaskService';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { Nullable } from 'primereact/ts-helpers';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Tag } from 'primereact/tag';
interface City {
    name: string;
    code: string;
}

const CompletedTasks = () => {
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([5, 10, 15]);
    const [visible, setVisible] = useState<boolean>(false);
    const [taskVisible, setTaskVisible] = useState<boolean>(false);
    const [taskEditVisible, setTaskEditVisible] = useState<boolean>(false);
    const [date, setDate] = useState<Nullable<Date>>(null);
    const [goToPage, setGoToPage] = useState<number>();
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [selectedCity, setSelectedCity] = useState<City | null>(null);
    const [priority, setPriority] = useState<string>('');
    const [taskDescription, setTaskDescription] = useState<string>('');
    const [department, setDepartment] = useState<string>('');
    const [team, setTeam] = useState<string>('');
    const [globalFilterValue1, setGlobalFilterValue1] = useState<string>('');
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({
        global: { value: '', matchMode: 'contains' } // Proper initialization
    });

    const [formData, setFormData] = useState({
        fileName: '',
        department: '',
        team: '',
        assignedTo: '',
        taskName: '',
        remarks: ''
    });

    const [editData, setEditData] = useState({
        file_number: '',
        department: null,
        team: null,
        assigned_to: null,
        task_name: null,
        remarks: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement> | any) => {
        const { id, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [id]: value
        }));
    };

    const onPageChange = (e: PaginatorPageChangeEvent, index: number) => {
        setFirst(first.map((f, i) => (index === i ? e.first : f)));
        setRows(rows.map((r, i) => (index === i ? e.rows : r)));
    };

    const cities: City[] = [
        { name: 'New York', code: 'NY' },
        { name: 'Rome', code: 'RM' },
        { name: 'London', code: 'LDN' },
        { name: 'Istanbul', code: 'IST' },
        { name: 'Paris', code: 'PRS' }
    ];

    const Priority: string[] = ['High', 'Medium', 'Low', 'Least'];

    const Department: string[] = ['ATIC', 'ATIC 1', 'ATIC 2', 'ATIC 3', 'ATIC 4'];

    const TaskDescription: string[] = ['Task 1', 'Task 2', 'Task 3', 'Task 4', 'Task 5'];

    const Team: string[] = ['NF Mail', 'Mail Room', 'NF Room'];

    const AssignedTo: string[] = ['User 1', 'User 2', 'User 3', 'User 4', 'User 5'];

    const TaskName: string[] = ['Task 1', 'Task 2', 'Task 3', 'Task 4', 'Task 5'];

    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
    };

    const handleTaskSubmit = () => {
        setTaskVisible(false);
    };

    const handleEditSubmit = () => {
        setTaskEditVisible(false);
    };

    // const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const value = e.target.value;
    //     let _filters1 = { ...filters1 };
    //     (_filters1['global'] as any).value = value;

    //     setFilters1(_filters1);
    //     setGlobalFilterValue1(value);
    // };

    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Create a new copy of filters1 and update `global`
        const updatedFilters: DataTableFilterMeta = {
            ...filters1,
            global: {
                ...(filters1.global || { matchMode: 'contains' }), // Preserve existing or initialize
                value: value
            }
        };

        setFilters1(updatedFilters); // Update state
        setGlobalFilterValue1(value); // Update global filter value
    };

    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );

    const taskEditHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Edit Task</span>
        </div>
    );

    const footerContent = (
        <div className="grid">
            <div className="col-6">
                <Button className="w-full" label="Cancel" onClick={() => setVisible(false)} />
            </div>
            <div className="col-6">
                <Button className="w-full" label="Apply" onClick={() => setVisible(false)} />
            </div>
        </div>
    );

    const taskEditFooterContent = (
        <div className="grid">
            <div className="col-6">
                <Button className="w-full" label="Create" onClick={handleEditSubmit} />
            </div>
            <div className="col-6">
                <Button className="w-full" label="Cancel" onClick={() => setTaskEditVisible(false)} />
            </div>
        </div>
    );

    const statusBodyTemplate = (rowData: any) => {
        return <span className="py-2 px-3 p-tag p-tag-success">Completed</span>;
    };

    const handleEdit = (e: any) => {
        setTaskEditVisible(true);
        // setEditData(e)
        setEditData(e);
    };

    const template1 = {
        layout: 'RowsPerPageDropdown',
        RowsPerPageDropdown: (options: PaginatorRowsPerPageDropdownOptions) => {
            const dropdownOptions = [
                { label: 5, value: 5 },
                { label: 10, value: 10 },
                { label: 20, value: 20 }
            ];
            return (
                <div className="flex align-items-center">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown value={options.value} options={dropdownOptions} onChange={options.onChange} />
                </div>
            );
        },
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={currentPage.toString()} tooltip={pageInputTooltip} onChange={onPageInputChange} />
                    </span>
                </div>
            );
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        RowsPerPageDropdown: (options: PaginatorRowsPerPageDropdownOptions) => {
            const dropdownOptions = [
                { label: 5, value: 5 },
                { label: 10, value: 10 },
                { label: 20, value: 20 }
            ];
            return (
                <div className="flex align-items-center flex-wrap">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown value={options.value} options={dropdownOptions} onChange={options.onChange} />
                </div>
            );
        },
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            return (
                <div className="flex flex-wrap gap-3 align-items-center">
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '140px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
                    </span>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={currentPage.toString()} tooltip={pageInputTooltip} onChange={onPageInputChange} />
                    </span>
                </div>
            );
        }
    };
    const template3 = {
        layout: ' PrevPageLink PageLinks NextPageLink',
        PrevPageLink: (options: PaginatorPrevPageLinkOptions) => {
            return (
                <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
                    <span className="p-3">Previous</span>
                    <Ripple />
                </button>
            );
        },
        PageLinks: (options: PaginatorPageLinksOptions) => {
            if ((options.view.startPage === options.page && options.view.startPage !== 0) || (options.view.endPage === options.page && options.page + 1 !== options.totalPages)) {
                const className = classNames(options.className, { 'p-disabled': true });

                return (
                    <span className={className} style={{ userSelect: 'none' }}>
                        ...
                    </span>
                );
            }

            return (
                <button type="button" className={options.className} onClick={options.onClick}>
                    {options.page + 1}
                    <Ripple />
                </button>
            );
        },
        NextPageLink: (options: PaginatorNextPageLinkOptions) => {
            return (
                <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
                    <span className="p-3">Next</span>
                    <Ripple />
                </button>
            );
        }
    };

    const priorityBodyTemplate = (data: any) => {
        const currentPriority = data.priority?.toLowerCase() || '';

        let priorityColor: 'success' | 'info' | 'warning' | 'danger' | null = null;
        switch (currentPriority) {
            case 'low':
                priorityColor = 'success';
                break;
            case 'high':
                priorityColor = 'danger';
                break;
            case 'medium':
                priorityColor = 'warning';
                break;
            default:
                priorityColor = 'info';
                break;
        }

        return (
            <>
                <span className="p-column-title">Status</span>
                <Tag className="capitalize" severity={priorityColor} value={currentPriority} />
            </>
        );
    };

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between align-items-center flex-wrap my-2">
                    <h5>Completed Tasks</h5>
                    <div className="flex gap-3">
                        <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText value={globalFilterValue1} onChange={onGlobalFilterChange1} placeholder="Search" className="w-full" />
                        </span>
                        <Button
                            icon="pi pi-file-export"
                            tooltip="Export"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            outlined
                        />
                        <Button
                            icon="pi pi-filter"
                            tooltip="Filter"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            outlined
                            onClick={() => setVisible(true)}
                        />
                    </div>
                </div>
            </>
        );
    };

    const renderFooter1 = () => {
        return (
            <div className="flex align-items-center justify-content-between flex-wrap">
                <Paginator template={template1} first={first[0]} rows={rows[0]} totalRecords={120} />
                <Paginator template={template2} first={first[0]} rows={rows[0]} totalRecords={120} />
                <Paginator template={template3} first={first[0]} rows={rows[0]} totalRecords={120} />
            </div>
        );
    };

    const header1 = renderHeader1();
    const footer1 = renderFooter1();

    return (
        <>
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={TaskData}
                            // paginator
                            rows={5}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                            rowsPerPageOptions={[5, 10, 25]}
                            totalRecords={TaskData.length}
                            dataKey="id"
                            responsiveLayout="scroll"
                            emptyMessage="No tasks found."
                            stripedRows
                            rowHover
                            header={header1}
                            footer={footer1}
                            // loading={}
                        >
                            <Column field="file_number" header="File Number" style={{ minWidth: '10rem', height: '5rem' }} className="font-bold" sortable />

                            <Column
                                header="Date Initiated"
                                field="startDate"
                                dataType="date"
                                // body={dateBodyTemplate}
                                style={{ minWidth: '10rem' }}
                                sortable
                            />
                            <Column header="From User" field="scanned_by" style={{ minWidth: '10rem' }} sortable />
                            <Column header="Assigned To" field="assigned_to" style={{ minWidth: '10rem' }} sortable />
                            <Column header="Task Description" field="description" style={{ minWidth: '15rem' }} sortable />

                            <Column header="Flow" field="department" style={{ minWidth: '5rem' }} sortable />
                            <Column header="Step" field="team" style={{ minWidth: '5rem' }} sortable />

                            <Column
                                header="Due Date"
                                field="endDate"
                                dataType="date"
                                // body={dateBodyTemplate}
                                style={{ minWidth: '8rem' }}
                                sortable
                            />

                            <Column field="priority" header="Priority" style={{ minWidth: '5rem' }} body={priorityBodyTemplate} sortable />

                            <Column field="status" header="Status" style={{ minWidth: '10rem' }} body={statusBodyTemplate} sortable />
                        </DataTable>
                    </div>
                </div>
            </div>
            <Dialog
                visible={visible}
                draggable={false}
                modal
                header={filterHeaderElement}
                footer={footerContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                }}
            >
                <div className="grid py-2">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid">
                            <div className="field col-12">
                                <label htmlFor="file_name" className="text-900 font-semibold">
                                    File Number
                                </label>
                                <InputText id="file_name" type="text" />
                            </div>

                            <div className="field col-12 md:col-6">
                                <label htmlFor="firstname2" className="text-900 font-semibold">
                                    Date Initiated
                                </label>
                                <Calendar value={date} onChange={(e) => setDate(e.value)} showIcon />
                            </div>
                            <div className="field col-12 md:col-6">
                                <label htmlFor="firstname2" className="text-900 font-semibold">
                                    Due Date
                                </label>
                                <Calendar value={date} onChange={(e) => setDate(e.value)} showIcon />
                            </div>

                            <div className="field col-12">
                                <label htmlFor="priority" className="text-900 font-semibold">
                                    Priority
                                </label>
                                <Dropdown
                                    value={priority}
                                    onChange={(e: DropdownChangeEvent) => setPriority(e.target.value)}
                                    options={Priority}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="assigned_to" className="text-900 font-semibold">
                                    Assigned To
                                </label>
                                <InputText id="assigned_to" type="text" />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="description" className="text-900 font-semibold">
                                    Task Description
                                </label>
                                <Dropdown
                                    value={taskDescription}
                                    onChange={(e: DropdownChangeEvent) => setTaskDescription(e.target.value)}
                                    options={TaskDescription}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="department" className="text-900 font-semibold">
                                    Flow
                                </label>
                                <Dropdown
                                    value={department}
                                    onChange={(e: DropdownChangeEvent) => setDepartment(e.target.value)}
                                    options={Department}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="team" className="text-900 font-semibold">
                                    Step
                                </label>
                                <Dropdown
                                    value={AssignedTo}
                                    onChange={(e: DropdownChangeEvent) => setTeam(e.target.value)}
                                    options={Team}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </Dialog>
            {/* <Dialog
                visible={visible}
                modal
                header={filterHeaderElement}
                footer={footerContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                }}
            >
                <div className="grid py-2">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid">
                            <div className="field col-12">
                                <label htmlFor="file_name" className="text-900 font-semibold">
                                    File Number
                                </label>
                                <InputText id="file_name" type="text" />
                            </div>

                            <div className="field col-12 md:col-6">
                                <label htmlFor="firstname2" className="text-900 font-semibold">
                                    Date Initiated
                                </label>
                                <Calendar value={date} onChange={(e) => setDate(e.value)} showIcon />
                            </div>
                            <div className="field col-12 md:col-6">
                                <label htmlFor="firstname2" className="text-900 font-semibold">
                                    Due Date
                                </label>
                                <Calendar value={date} onChange={(e) => setDate(e.value)} showIcon />
                            </div>

                            <div className="field col-12">
                                <label htmlFor="priority" className="text-900 font-semibold">
                                    Priority
                                </label>
                                <Dropdown
                                    value={priority}
                                    onChange={(e: DropdownChangeEvent) => setPriority(e.target.value)}
                                    options={Priority}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="assigned_to" className="text-900 font-semibold">
                                    Assigned To
                                </label>
                                <InputText id="assigned_to" type="text" />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="description" className="text-900 font-semibold">
                                    Task Description
                                </label>
                                <Dropdown
                                    value={taskDescription}
                                    onChange={(e: DropdownChangeEvent) => setTaskDescription(e.target.value)}
                                    options={TaskDescription}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="department" className="text-900 font-semibold">
                                    Flow
                                </label>
                                <Dropdown
                                    value={department}
                                    onChange={(e: DropdownChangeEvent) => setDepartment(e.target.value)}
                                    options={Department}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="team" className="text-900 font-semibold">
                                    Step
                                </label>
                                <Dropdown
                                    value={AssignedTo}
                                    onChange={(e: DropdownChangeEvent) => setTeam(e.target.value)}
                                    options={Team}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </Dialog> */}
        </>
    );
};

export default CompletedTasks;
