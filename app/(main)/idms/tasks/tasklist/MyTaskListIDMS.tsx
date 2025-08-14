'use client';

import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { classNames } from 'primereact/utils';
import React, { useEffect, useRef, useState } from 'react';
import type { Demo } from '@/types';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Editor } from 'primereact/editor';
import { Calendar } from 'primereact/calendar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import ViewTask from './ViewTask';

import EditTaskUi from './EditTaskUi';
import EditTaskNote from './EditTaskNote';
import { useAppSelector } from '@/store/page';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import convertDateFormat, { DateFormatUtc } from '@/app/(main)/utilities/DateConverter';

import ActivityHistory from './ActivityHistory';
import { commonService } from '@/app/helpers/common.service';
import Loader from '@/app/(main)/utilities/Loader';
import { getCookie } from '@/app/helpers/cookies';
import { setViewTaskID } from '@/store/slices/view.TaskId.slice';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { editMyTask } from '@/store/slices/task.route.slice';

const MyTaskListIDMS = (props: any) => {
    const [notesViewMode, setNotesViewMode] = useState<boolean>(false);
    const [clickedTask, setClickedTask] = useState<any>({});
    const [loading, setLoading] = useState<boolean>(false);
    const menu = useRef<Menu | null>(null);
    const [taskVisible, setTaskVisible] = useState<boolean>(false);
    const [viewtask, setViewTask] = useState<boolean>(false);

    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const toast = useRef(null);
    const [taskNoteVisible, setTaskNoteVisible] = useState<boolean>(false);
    const [historyEnable, setHistoryEnable] = useState(false);
    const [editTaskVisible, setEditTaskVisible] = useState(false);
    const [editTaskNoteVisible, setEditTaskNoteVisible] = useState(false);
    const [showNames, setShowNames] = useState(false);
    const [watchers, setWatchers] = useState([]);
    const [historyData, setHistoryData] = useState([]);
    const dispatch = useDispatch();
    const router = useRouter();

    const { setFetchTask, fetchTask } = props;
    let userId: any = null;
    const initialData: any = getCookie('initial_data');
    if (initialData) {
        // const parsedData = JSON.parse(initialData);
        userId = initialData?.id;
    }
    const permissions = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };

    const fetchTaskAudit = async (id: any) => {
        const apiCallPromise = await commonService
            .getServices(`/task-audit/${id}`)
            .then((res) => {
                setHistoryData(res?.data?.data);
            })
            .catch((err) => {});
    };

    const handleWatchersUpdate = (data: any) => {
        setWatchers(data);
    };

    const reloadAllTask = () => {
        props?.reloadMyTasks();
    };

    const lockUnlockTask = (rowData: any) => {
        setLoading(true);
        commonService
            .postService(`/task/lock-unlock`, { task_id: rowData?.id })
            .then((res) => {
                showSuccess(res.message);
                setFetchTask(!fetchTask);
            })
            .catch((err) => {
                showError(err.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const deleteTask = () => {
        setLoading(true);
        commonService
            .deleteService(`/task/${clickedTask?.id}`)
            .then((res) => {
                showSuccess(res?.message);
                setFetchTask(!fetchTask);
            })
            .catch((err) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const getReturnToSender = async () => {
        try {
            const response = await commonService.patchService(`/task/return-to-creator/${clickedTask?.id}`, {});
        } catch (error: any) {}
    };

    const menuItems = [
        {
            label: 'View Task',
            icon: 'pi pi-eye',
            command: () => {
                dispatch(setViewTaskID({ ...clickedTask, pageNo: props?.pageNo }));
                router.push('/idms/tasks/view_task');
                dispatch(editMyTask());
            }
        },
        {
            label: 'Edit Task',
            icon: 'pi pi-pencil',
            command: () => {
                if (checkPermission('edit_task')) {
                    dispatch(setViewTaskID(clickedTask?.id));
                    router.push('/idms/tasks/edit-task');
                    dispatch(editMyTask());
                } else {
                    showWarning("You don't have the required access to edit");
                }
            },
            // visible: checkPermission('edit_task'),
            disabled: (clickedTask?.is_locked && clickedTask?.locked_by?.id !== userId) || !checkPermission('edit_task') || props.statusName === 'Completed'
        },
        {
            label: 'Delete Task',
            icon: 'pi pi-trash',
            command: () => {
                deleteTask();
            },
            // visible: checkPermission('delete_task')
            disabled: (clickedTask?.is_locked && clickedTask?.locked_by?.id !== userId) || !checkPermission('delete_task') || props.statusName === 'Completed'
        },
        {
            label: 'Task Notes',
            icon: 'pi pi-file-edit',
            command: () => (checkPermission('edit_task') ? setEditTaskNoteVisible(true) : showWarning("You don't have the required access to edit ")),
            // visible: checkPermission('edit_task'),
            disabled: checkPermission('edit_task') ? (clickedTask.is_locked ? clickedTask.locked_by.id !== userId : false) : true
        },
        {
            label: clickedTask.is_locked ? 'Unlock Task' : 'Lock Task',
            icon: clickedTask.is_locked ? 'pi pi-unlock' : 'pi pi-lock',
            command: () => lockUnlockTask(clickedTask),
            disabled: clickedTask.is_locked ? clickedTask.locked_by.id !== userId : false || props.statusName === 'Completed'
        },

        {
            label: 'Task Audit',
            icon: 'pi pi-history',
            command: () => {
                setHistoryEnable(true);
                fetchTaskAudit(clickedTask?.id);
            },
            visible: checkPermission('view_task_history')
        },
        {
            label: 'Return to Sender',
            icon: 'pi pi-arrow-circle-left',
            command: () => {
                getReturnToSender();
            },
            disabled: props.statusName === 'Completed' || props.statusName === 'Unassigned' || clickedTask?.assigned_to?.id === clickedTask?.user?.id
            // visible: checkPermission('view_task_history')
        }
    ];

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: Demo.Task) => {
        setClickedTask(task);
        // setClickedEditTask(taskId);
        menu.current?.toggle(event);
    };

    const Team: string[] = ['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5', 'Team 6'];

    const priorityBodyTemplate = (data: any) => {
        const currentPriority = data.priority;
        let priorityColor = '';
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
                {/* <span className="p-column-title">Status</span> */}
                <span className={'py-2 px-3 p-tag p-tag-' + priorityColor}>{currentPriority || '-'}</span>
                {/* <Dropdown value={currentPriority} options={priorities} onChange={(e) => handlePriorityChange(data, e.value)} placeholder="Select Status" style={{ width: '135px' }} className="font-bold " /> */}
            </>
        );
    };

    const actionBodyTemplate = (data: any) => {
        setNotesViewMode(props.statusName === 'Completed');

        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, data)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-10rem" onClick={(e) => e.stopPropagation()}></Menu>
            </>
        );
    };

    const createdDateTemplate = (date: any) => {
        const formattedDate = date?.created_at ? DateFormatUtc(date.created_at) : '-';
        return <span className="flex align-items-center font-semibold white-space-nowrap">{formattedDate}</span>;
    };

    const DuedateTemplate = (date: any) => {
        const formattedDate = date?.due_date ? DateFormatUtc(date.due_date) : '-';
        return <span className="flex align-items-center font-semibold white-space-nowrap">{formattedDate}</span>;
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(props?.pageInput, 10);
            if (page >= 1 && page <= Math.ceil(props?.totalRecords / props?.dataPerPage)) {
                props?.setPageNo(page);
            } else {
                props?.setPageInput(`${props?.pageNo}`); // Reset to current page if invalid
            }
        }
    };

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) {
            props?.setPageInput(value);
        }
    };
    const TaskNoteTemplate = () => {
        return (
            <div className="inline-flex align-items-center justify-content-center gap-2">
                <span className="font-bold white-space-nowrap">Task Notes {clickedTask && <span> - {clickedTask?.task_id}</span>}</span>
            </div>
        );
    };
    const template1 = {
        layout: 'RowsPerPageDropdown',
        RowsPerPageDropdown: (options: PaginatorRowsPerPageDropdownOptions) => {
            const dropdownOptions = [
                // { label: 2, value: 2 },
                { label: 5, value: 5 },
                { label: 10, value: 10 },
                { label: 20, value: 20 }
            ];
            return (
                <div className="flex align-items-center">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown
                        value={options.value}
                        options={dropdownOptions}
                        onChange={(e) => {
                            props?.setDataPerPage(e.value);
                            props?.setPageNo(1);
                        }}
                    />
                </div>
            );
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={props?.pageInput} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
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

    const renderFooter1 = () => {
        return (
            <div className="flex align-items-center justify-content-between flex-wrap">
                <Paginator template={template1} first={(props?.pageNo - 1) * props?.dataPerPage} rows={props?.dataPerPage} totalRecords={props?.totalRecords} onPageChange={props?.onPageChange} />
                <Paginator template={template2} first={(props?.pageNo - 1) * props?.dataPerPage} rows={props?.dataPerPage} totalRecords={props?.totalRecords} onPageChange={props?.onPageChange} />
                <Paginator template={template3} first={(props?.pageNo - 1) * props?.dataPerPage} rows={props?.dataPerPage} totalRecords={props?.totalRecords} onPageChange={props?.onPageChange} />
            </div>
        );
    };
    const footer1 = renderFooter1();

    const rowClass = (data: any) => {
        return {
            'p-row-high-priority': data.priority === 1,
            'p-row-locked': data?.is_locked === true,
            'p-row-lock-first-child': true,
            'p-row-lock-last-child': true
        };
    };
    const sort = (e: any) => {
        props?.setSortBy(e.sortField);
        e.sortOrder === 1 ? props?.setSort('ASC') : props?.setSort('DESC');
    };

    const TaskAuditHeader = () => {
        return <div>History - {clickedTask?.file_number}</div>;
    };

    return (
        <div>
            <Toast ref={toast} />
            {loading && <Loader />}
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0 mt-4">
                        <DataTable
                            value={props.taskList}
                            // paginator
                            rows={5}
                            dataKey="id"
                            responsiveLayout="scroll"
                            emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No Results Found</div>}
                            scrollable
                            // stripedRows
                            rowHover
                            footer={footer1}
                            stripedRows
                            // loading={}
                            onSort={sort}
                            sortField={props?.sortBy}
                            sortOrder={props?.sortOrder === 'ASC' ? 1 : -1}
                            selection={props?.selectedProducts}
                            onSelectionChange={(e: any) => {
                                props.setSelectedProducts(e.value);
                            }}
                            rowClassName={rowClass}
                        >
                            <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} frozen alignFrozen="left"></Column>
                            <Column
                                field="task_id"
                                header="Task Id"
                                style={{ minWidth: '10rem' }}
                                className="font-bold"
                                sortable
                                body={(rowData) => (
                                    <div className="flex align-items-center gap-2">
                                        {rowData?.task_id || '-'}
                                        {rowData?.is_locked && <i className="pi pi-lock text-gray-700" title={`Locked by ${rowData?.locked_by?.account_name}`}></i>}
                                    </div>
                                )}
                                // frozen
                                // alignFrozen='left'
                            />
                            <Column
                                field="file_number"
                                header="File Number"
                                style={{ minWidth: '10rem' }}
                                className="font-bold"
                                sortable
                                body={(rowData) => rowData?.file_number || '-'}
                                // frozen
                                // alignFrozen='left'
                            />

                            <Column header="Date Initiated" field="created_at" dataType="date" body={createdDateTemplate} style={{ minWidth: '10rem' }} sortable />
                            <Column header="From User" field="user.account_name" body={(rowdata) => <p>{rowdata?.user?.account_name || '-'}</p>} style={{ minWidth: '10rem' }} sortable />
                            {/* <Column header="Assigned To" field="assigned_to.account_name" body={(rowdata: any) => <p>{rowdata?.assigned_to?.account_name}</p>} style={{ minWidth: '10rem' }} sortable /> */}
                            <Column header="File Name" field="folder.display_folder_name" body={(rowdata) => <p>{rowdata?.folder?.display_folder_name || '-'}</p>} style={{ minWidth: '5rem' }} sortable />
                            <Column header="Task Name" field="task_master.task_name" body={(rowData) => rowData?.task_master?.task_name || '-'} style={{ minWidth: '10rem' }} sortable />
                            <Column
                                header="Task Description"
                                field="task_master.task_description"
                                style={{ minWidth: '15rem', maxWidth: '15rem' }}
                                body={(rowData) => (
                                    <div
                                        style={{
                                            width: '100%',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            display: 'block'
                                        }}
                                        title={rowData?.task_master?.task_description} // tooltip on hover
                                    >
                                        {rowData?.task_master?.task_description || '-'}
                                    </div>
                                )}
                                sortable
                            />
                            <Column header="Flow" field="department.department_name" body={(rowdata) => <p>{rowdata?.department?.department_name || '-'}</p>} style={{ minWidth: '5rem' }} sortable />
                            <Column header="Department" field="department.department_name" body={(rowdata) => <p>{rowdata?.division?.division_name || '-'}</p>} style={{ minWidth: '5rem' }} sortable />

                            <Column header="Step" field="step.step_name" body={(rowdata: any) => <p>{rowdata?.step?.step_name || '-'}</p>} style={{ minWidth: '5rem' }} sortable />
                            <Column header="Due Date" field="due_date" dataType="date" body={DuedateTemplate} style={{ minWidth: '8rem' }} sortable />

                            <Column
                                field="priority"
                                header="Priority"
                                style={{ minWidth: '5rem' }}
                                body={priorityBodyTemplate}
                                sortable
                                // frozen
                                // alignFrozen='right'
                            />

                            {/* <Column
                                field="status"
                                header="Status"
                                style={{ minWidth: '10rem' }}
                                body={statusBodyTemplate}
                                sortable
                                // frozen
                                // alignFrozen='right'
                            /> */}

                            <Column
                                field="locked_by.account_name"
                                header="Locked By"
                                style={{ minWidth: '5rem' }}
                                body={(rowdata) => <p>{rowdata?.locked_by?.account_name ? rowdata?.locked_by?.account_name : '-'}</p>}
                                // sortable
                                // frozen
                                // alignFrozen='right'
                            />

                            <Column
                                field="released_by.account_name"
                                header="Released By"
                                style={{ minWidth: '5rem' }}
                                body={(rowdata) => <p>{rowdata?.released_by?.account_name ? rowdata?.released_by?.account_name : '-'}</p>}
                                // sortable
                                // frozen
                                // alignFrozen='right'
                            />

                            <Column
                                header="Action"
                                bodyClassName="text-center"
                                // headerClassName='text-center'
                                style={{ width: '1rem' }}
                                body={actionBodyTemplate}
                                frozen
                                alignFrozen="right"
                            />
                        </DataTable>
                    </div>
                </div>
            </div>

            <Dialog
                draggable={false}
                header={
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%'
                        }}
                    >
                        <span>Edit Task</span>
                        <span
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.2rem',
                                position: 'relative' // ✅ Make this container the positioning context
                            }}
                        >
                            <i
                                className="pi pi-eye"
                                style={{
                                    fontSize: '1.5rem',
                                    color: 'blue',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={() => setShowNames(true)}
                                onMouseLeave={() => setShowNames(false)}
                            ></i>

                            {showNames && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: '130%',
                                        left: '0',
                                        backgroundColor: '#fff',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                        borderRadius: '6px',
                                        padding: '8px 12px',
                                        zIndex: 10,
                                        whiteSpace: 'nowrap'
                                    }}
                                    onMouseEnter={() => setShowNames(true)}
                                    onMouseLeave={() => setShowNames(false)}
                                >
                                    {watchers.map((name: any, index) => (
                                        <div key={index} style={{ padding: '2px 0' }}>
                                            {name?.account_name}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <span>{watchers.length}</span>
                        </span>
                    </div>
                }
                visible={taskVisible}
                modal
                dismissableMask
                className="mx-3 sm:mx-0 sm:w-full md:w-8 lg:w-6"
                contentClassName="border-round-bottom border-top-1 surface-border p-0"
                onHide={() => {
                    if (!taskVisible) return;
                    setTaskVisible(false);
                }}
            >
                <div className="p-4">
                    <div className="grid p-fluid formgrid">
                        <div className="col-12 field">
                            <label htmlFor="name" className="text-900 font-semibold">
                                Task Name
                            </label>
                            <InputText
                                id="name"
                                type="text"
                                placeholder="Title"
                                // value={formData.taskName}
                                // onChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         name: e.target.value,
                                //     }))
                                // }
                            />
                        </div>
                        <div className="col-12 field">
                            <label htmlFor="claimNumber" className="text-900 font-semibold">
                                File Number
                            </label>
                            <InputText
                                id="claimNumber"
                                type="text"
                                placeholder="claim/file number"
                                // value={task?.claimNumber}
                                // onChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         claimNumber: e.target.value,
                                //     }))
                                // }
                            />
                        </div>

                        <div className="col-12 field">
                            <label htmlFor="team" className="text-900 font-semibold">
                                Team
                            </label>
                            <Dropdown
                                id="team"
                                // value={task?.team}
                                options={Team}
                                // onChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         team: e.value
                                //     }))
                                // }
                                placeholder="Select a Team"
                                className="w-full"
                            />
                        </div>

                        <div className="col-12 field">
                            <label htmlFor="description" className="text-900 font-semibold">
                                Description
                            </label>
                            <Editor
                                // value={formData.department}
                                // onTextChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         description: e.htmlValue ?? "",
                                //     }))
                                // }
                                style={{ height: '150px' }}
                            ></Editor>
                        </div>
                        <div className="col-6 field mt-0">
                            <label htmlFor="start" className="text-900 font-semibold">
                                Start Date
                            </label>
                            <Calendar
                                dateFormat="yy-mm-dd"
                                showTime={false}
                                inputId="start"
                                placeholder="Start Date"
                                // value={task?.startDate as any}
                                // onChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         startDate:
                                //             e.value?.toString() as string,
                                //     }))
                                // }
                            ></Calendar>
                        </div>
                        <div className="col-6 field mt-0">
                            <label htmlFor="end" className="text-900 font-semibold">
                                Due Date
                            </label>
                            <Calendar
                                dateFormat="yy-mm-dd"
                                showTime={false}
                                inputId="end"
                                placeholder="End Date"
                                // value={task?.endDate as any}
                                // onChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         endDate: e.value?.toString() as string,
                                //     }))
                                // }
                            ></Calendar>
                        </div>
                        <div className="col-12 field">
                            <label htmlFor="members" className="text-900 font-semibold">
                                Assign a Team Member
                            </label>
                            <Dropdown
                                inputId="members"
                                // value={task?.members} // ensure `task.members` is a single object for single selection
                                // onChange={(e) =>
                                //     setTask((prevState) => ({
                                //         ...prevState,
                                //         members: [e.value]  // set the selected member
                                //     }))
                                // }
                                options={Team}
                                // optionLabel="name" // use 'name' as the displayed value
                                placeholder="Choose a team member"
                                // itemTemplate={memberOptionTemplate} // custom template with image and name
                                className="w-full" // optional: make dropdown full-width
                            />
                        </div>
                        <div className="col-12 flex justify-content-end mt-4">
                            <Button
                                className="w-8rem mr-3"
                                outlined
                                icon="pi pi-times"
                                label="Cancel"
                                onClick={() => {
                                    if (!taskVisible) return;
                                    setTaskVisible(false);
                                }}
                            ></Button>
                            <Button
                                className="w-8rem"
                                icon="pi pi-check"
                                label="Save"
                                onClick={() => {
                                    if (!taskVisible) return;
                                    setTaskVisible(false);
                                }}
                            ></Button>
                        </div>
                    </div>
                </div>
            </Dialog>
            <ConfirmDialog />
            <Dialog
                draggable={false}
                header={'Task Notes'}
                visible={taskNoteVisible}
                modal
                dismissableMask
                className="mx-3 sm:mx-0 sm:w-full md:w-8 lg:w-6"
                contentClassName="border-round-bottom border-top-1 surface-border p-0"
                onHide={() => {
                    if (!taskNoteVisible) return;
                    setTaskNoteVisible(false);
                }}
            >
                <div className="p-4">
                    <div className="grid p-fluid formgrid">
                        <div className="col-12 field"></div>
                    </div>
                </div>
            </Dialog>
            <Dialog
                draggable={false}
                header={
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%'
                        }}
                    >
                        <span>View Task</span>
                        <span
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.2rem',
                                position: 'relative' // ✅ Make this container the positioning context
                            }}
                        >
                            <i
                                className="pi pi-eye"
                                style={{
                                    fontSize: '1.5rem',
                                    color: 'blue',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={() => setShowNames(true)}
                                onMouseLeave={() => setShowNames(false)}
                            ></i>

                            {showNames && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: '130%',
                                        left: '0',
                                        backgroundColor: '#fff',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                        borderRadius: '6px',
                                        padding: '8px 12px',
                                        zIndex: 10,
                                        whiteSpace: 'nowrap'
                                    }}
                                    onMouseEnter={() => setShowNames(true)}
                                    onMouseLeave={() => setShowNames(false)}
                                >
                                    {watchers.map((name: any, index) => (
                                        <div key={index} style={{ padding: '2px 0' }}>
                                            {name?.account_name}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <span>{watchers.length}</span>
                        </span>
                    </div>
                }
                visible={viewtask}
                modal
                dismissableMask
                style={{ width: '86%' }}
                // contentClassName="border-round-bottom border-top-1 surface-border p-0"
                onHide={() => {
                    if (!viewtask) return;
                    setViewTask(false);
                }}
            >
                <ViewTask createdTaskId={clickedTask} setEditTaskVisible={setEditTaskVisible} setFetchTask={setFetchTask} />
            </Dialog>
            <Dialog
                draggable={false}
                visible={editTaskVisible}
                onHide={() => setEditTaskVisible(false)}
                header={
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%'
                        }}
                    >
                        <span>Edit Task</span>
                        <span
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.2rem',
                                position: 'relative' // ✅ Make this container the positioning context
                            }}
                        >
                            <i
                                className="pi pi-eye"
                                style={{
                                    fontSize: '1.5rem',
                                    color: 'blue',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={() => setShowNames(true)}
                                onMouseLeave={() => setShowNames(false)}
                            ></i>

                            {showNames && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: '130%',
                                        left: '0',
                                        backgroundColor: '#fff',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                        borderRadius: '6px',
                                        padding: '8px 12px',
                                        zIndex: 10,
                                        whiteSpace: 'nowrap'
                                    }}
                                    onMouseEnter={() => setShowNames(true)}
                                    onMouseLeave={() => setShowNames(false)}
                                >
                                    {watchers.map((name: any, index) => (
                                        <div key={index} style={{ padding: '2px 0' }}>
                                            {name?.account_name}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <span>{watchers.length}</span>
                        </span>
                    </div>
                }
                style={{ width: '86%' }}
                modal
            >
                <EditTaskUi createdTaskId={clickedTask} setEditTaskVisible={setEditTaskVisible} setFetchTask={setFetchTask} onWatchersFetched={handleWatchersUpdate} onFetchLatestAllTask={reloadAllTask} />
            </Dialog>
            <Dialog draggable={false} visible={editTaskNoteVisible} onHide={() => setEditTaskNoteVisible(false)} header={TaskNoteTemplate} style={{ width: '35vw' }} modal>
                <EditTaskNote createdTaskId={clickedTask} setEditTaskNoteVisible={setEditTaskNoteVisible} viewMode={notesViewMode} />
            </Dialog>
            <Dialog header={TaskAuditHeader} visible={historyEnable} style={{ width: '40vw' }} onHide={() => setHistoryEnable(false)} draggable={false}>
                <ActivityHistory historyData={historyData} />
            </Dialog>
        </div>
    );
};

export default MyTaskListIDMS;
