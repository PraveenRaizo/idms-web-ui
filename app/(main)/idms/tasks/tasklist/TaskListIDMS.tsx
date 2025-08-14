'use client';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { classNames } from 'primereact/utils';
import React, { use, useContext, useEffect, useRef, useState } from 'react';
import type { Demo } from '@/types';
import { Dropdown } from 'primereact/dropdown';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Badge } from 'primereact/badge';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Dialog } from 'primereact/dialog';
import ViewTask from './ViewTask';
import EditTaskUi from './EditTaskUi';
import EditTaskNote from './EditTaskNote';
import convertDateFormat, { DateFormatUtc } from '@/app/(main)/utilities/DateConverter';
import { Avatar } from 'primereact/avatar';
import { commonService } from '@/app/helpers/common.service';
import { useAppSelector } from '@/store/page';
import { Toast } from 'primereact/toast';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';
import { getCookie } from '@/app/helpers/cookies';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { setViewTaskID } from '@/store/slices/view.TaskId.slice';
import { editAllTask } from '@/store/slices/task.route.slice';
import { title } from 'process';

interface TaskListProps {
    taskList: Demo.Task[];
    title: string;
    setSelectedProducts: any;
    selectedProducts: any;
}

interface CreateTaskNoteProps {
    taskId: string;
    setShowTask: React.Dispatch<React.SetStateAction<boolean>>;
    createdTaskId: string;
}
const TaskList = (props: any) => {
    const [clickedTask, setClickedTask] = useState<any>({});
    const [notesViewMode, setNotesViewMode] = useState<boolean>(false);
    // const [clickedTask, setClickedTask] = useState<Demo.Task>({});
    const menu = useRef<Menu | null>(null);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [taskNoteVisible, setTaskNoteVisible] = useState<boolean>(false);
    const [viewtask, setViewTask] = useState<boolean>(false);
    const [rowTableTaskDetails, setRowTableTaskDetails] = useState<any>([]);
    const [editTaskVisible, setEditTaskVisible] = useState(false);
    const [editTaskNoteVisible, setEditTaskNoteVisible] = useState(false);
    const [historyEnable, setHistoryEnable] = useState(false);
    const [showNames, setShowNames] = useState(false);
    const [watchers, setWatchers] = useState([]);
    const [historyData, setHistoryData] = useState([]);
    const [watchershover, setWatchersHover] = useState<any>();
    const [loading, setLoading] = useState<boolean>(false);
    const userDetails = useAppSelector((state: any) => state?.user?.userdata);

    // const fetch = props?.fetchAllTasks
    const { setFetchAll } = props;
    const dispatch = useDispatch();
    const router = useRouter();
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

    const lockUnlockTask = (rowData: any) => {
        setLoading(true);
        commonService
            .postService(`/task/lock-unlock`, { task_id: rowData?.id })
            .then((res) => {
                showSuccess(res.message);
                setFetchAll(!props.fetchall);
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
                setFetchAll(!props.fetchall);
            })
            .catch((err) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const BulkUpdate = () => {
        setLoading(true);
        // const date = new Date(values?.due_date);
        // const due_date_without_time = date.toLocaleDateString('en-CA');
        // const body: any = {};
        const additionalFields = {
            // status: values?.status?.id,
            // priority: values?.priority?.id,
            task_ids: props?.selectedProducts?.map((item: any) => item?.id),
            // due_date: values?.due_date && due_date_without_time,
            assigned_to: userDetails?.id
        };
        // Object.entries(additionalFields).forEach(([key, value]) => {
        //     if (value !== undefined && value !== null && value !== '') {
        //         body[key] = value;
        //     }
        // });
        commonService
            .patchService(`/task/bulk-update`, additionalFields)
            .then((res) => {})
            .catch((err) => {
                setLoading(false);
            });
    };
    const getReturnToSender = async () => {
        try {
            const response = await commonService.patchService(`/task/return-to-creator/${clickedTask?.id}`, {});
            console.log('response', response);
        } catch (error: any) {}
    };
    const menuItems = [
        {
            label: 'View Task',
            icon: 'pi pi-eye',
            command: () => {
                dispatch(setViewTaskID({ ...clickedTask, pageNo: props?.pageNo }));
                router.push('/idms/tasks/view_task');
                dispatch(editAllTask());
            }
            // visible: checkPermission('view_task')
        },
        {
            label: 'Edit Task',
            icon: 'pi pi-pencil',
            command: () => {
                dispatch(setViewTaskID(clickedTask?.id));
                router.push('/idms/tasks/edit-task');
                // setEditTaskVisible(true);
                dispatch(editAllTask());
            },
            // visible: checkPermission('edit_task'),
            // disabled: clickedTask.is_locked ? clickedTask.locked_by.id !== userId : false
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
            command: () => setEditTaskNoteVisible(true),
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
                fetchDepartments(clickedTask?.id);
                setHistoryEnable(true);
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
    console.log('setOrder', clickedTask?.assigned_to?.id === clickedTask?.user?.id);
    const fetchDepartments = async (id: any) => {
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
        props?.reloadFetchAllTask();
    };
    const statusOptions = [
        { label: 'To Do', value: 'toDo' },
        { label: 'In Progress', value: 'inProgress' },
        { label: 'In Review', value: 'inReview' },
        { label: 'Completed', value: 'completed' },
        { label: 'Unassigned', value: 'unAssigned' }
    ];

    const getPriorityColor = (priority: string | undefined) => {
        switch (priority) {
            case 'high':
                return '#E9967A'; // Red for High
            case 'medium':
                return '#F0E68C'; // Orange for Medium
            case 'low':
                return '#8FBC8F'; // Green for Low
            case 'least':
                return '#DCDCDC'; // Gray for Least
            default:
                return '#ffffff'; // Default color (white)
        }
    };

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: Demo.Task) => {
        setClickedTask(task);

        const watchersmenu = [
            {
                label: 'Watchers',
                items: task?.watchers?.map((watcher: any) => ({
                    label: watcher?.account_name,
                    icon: 'pi pi-user',
                    command: () => {
                        // Handle watcher click if needed
                    }
                }))
            }
        ];
        setWatchersHover(watchersmenu);
        menu.current?.toggle(event);
    };

    // const onEdit = () => {
    //     onTaskSelect(clickedTask);
    //     showDialog('Edit Task', false);
    // };

    // const onView = () => {
    //     onTaskSelect(clickedTask);
    //     showDialog('View Task', false);
    // };

    // const handlePriorityChange = (task: Demo.Task, priority: string) => {
    //     task.priority = priority;
    //     updateTaskStatus(task);
    // };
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

    const statusAccept = (task: Demo.Task, status: string) => {
        task.inProgress = status === 'inProgress';
        task.inReview = status === 'inReview';
        task.completed = status === 'completed';
        task.unAssigned = status === 'unAssigned';
        // updateTaskStatus(task);
    };

    const showTemplate = (data: any, status: any) => {
        let newStatus = '';

        switch (status) {
            case 'inProgress':
                newStatus = 'In Progress';
                break;
            case 'inReview':
                newStatus = 'In Review';
                break;
            case 'completed':
                newStatus = 'Completed';
                break;
            default:
                newStatus = 'To Do';
                break;
        }

        confirmDialog({
            header: 'Confirmation',
            message: (
                <div className="flex flex-column align-items-center w-full gap-3 my-3">
                    <i className="pi pi-exclamation-circle text-6xl text-primary-500"></i>
                    <span className="font-semibold">{data.file_number}</span>
                    <span>{data.description}</span>
                    <span>{`Are you sure you want to move this task to "${newStatus}"`}</span>
                </div>
            ),
            accept: () => statusAccept(data, status)
        });
    };

    const statusBodyTemplate = (data: any) => {
        const currentStatus = data.completed ? 'completed' : data.inReview ? 'inReview' : data.inProgress ? 'inProgress' : data.unAssigned ? 'unAssigned' : 'toDo';
        return (
            <Dropdown
                value={currentStatus}
                options={statusOptions}
                onChange={(e) => {
                    showTemplate(data, e.value);
                }}
                onClick={(e) => e.stopPropagation()}
                placeholder="Select Status"
                style={{ width: '140px' }}
                className="font-bold"
            />
        );
    };
    const actionBodyTemplate = (data: any) => {
        setRowTableTaskDetails(data);
        setNotesViewMode(props.statusName === 'Completed');
        return (
            <>
                <Button
                    type="button"
                    icon="pi pi-ellipsis-v"
                    className="z-3 ml-auto sm:ml-0"
                    rounded
                    text
                    onClick={(e) => {
                        toggleMenu(e, data);
                    }}
                ></Button>
                {/* <i
                    className="pi pi-eye"
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent row selection when clicking the icon
                        // showDialog('View Task', false); // Your existing logic for showing the dialog
                    }}
                ></i> */}

                <Menu ref={menu} popup model={menuItems} className="w-9rem" onClick={(e) => e.stopPropagation()}></Menu>
            </>
        );
    };
    const taskCountBodyTemplate = () => {
        return (
            <>
                <Badge value="3" severity="info"></Badge>
            </>
        );
    };
    const dateBodyTemplate = (date: any) => {
        return (
            <span className="flex align-items-center font-semibold white-space-nowrap">
                <i className="pi pi-clock mr-2"></i>
                {convertDateFormat(date.startDate)}
            </span>
        );
    };
    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow only digits
        if (/^\d*$/.test(value)) {
            props?.setPageInput(value);
        }
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(props?.pageInput, 10);
            const maxPage = Math.ceil(props?.totalRecords / props?.dataPerPage);

            if (page >= 1 && page <= maxPage) {
                props?.setPageNo(page);
            } else {
                props?.setPageInput(`${props?.pageNo}`); // Reset to current page if invalid
            }
        }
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
            const totalPages = Math.ceil(options.totalRecords / options.rows);
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords} Records | Page {options.currentPage} of {totalPages}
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

    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Task Notes</span>
        </div>
    );
    const TaskNoteTemplate = () => {
        return (
            <div className="inline-flex align-items-center justify-content-center gap-2">
                <span className="font-bold white-space-nowrap">Task Notes {clickedTask && <span> - {clickedTask?.task_id}</span>}</span>
            </div>
        );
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

    const createdDateTemplate = (date: any) => {
        const formattedDate = date?.created_at ? DateFormatUtc(date.created_at) : '-';
        return <span className="flex align-items-center font-semibold white-space-nowrap">{formattedDate}</span>;
    };
    const DuedateTemplate = (date: any) => {
        const formattedDate = date?.due_date ? DateFormatUtc(date.due_date) : '-';
        return <span className="flex align-items-center font-semibold white-space-nowrap">{formattedDate}</span>;
    };
    const sort = (e: any) => {
        props?.setSortBy(e.sortField);

        e.sortOrder === 1 ? props?.setSort('ASC') : props?.setSort('DESC');
        props.setPageNo(1);
    };

    const TaskAuditHeader = () => {
        return <div>History - {clickedTask?.file_number}</div>;
    };

    return (
        <div>
            {loading && <Loader />}
            <ConfirmDialog />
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
                            // stripedRows
                            rowHover
                            scrollable
                            footer={footer1}
                            rowClassName={rowClass}
                            stripedRows
                            // loading={}
                            // selectionMode={rowClick ? null : 'checkbox'}
                            selection={props?.selectedProducts}
                            onSelectionChange={(e: any) => {
                                props.setSelectedProducts(e.value);
                            }}
                            onSort={sort}
                            sortField={props?.sortBy}
                            sortOrder={props?.sortOrder === 'ASC' ? 1 : -1}
                        >
                            <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} frozen align={'left'}></Column>
                            {/* <Column
                                field="task_id"
                                header="Task Id"
                                style={{ minWidth: '10rem' }}
                                className="font-bold"
                                sortable
                                // frozen
                                // alignFrozen='left'
                            />{' '} */}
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
                            />
                            <Column
                                field="file_number"
                                header="File Number"
                                body={(rowData) => rowData?.file_number || '-'}
                                style={{ minWidth: '10rem' }}
                                className="font-bold"
                                sortable
                                // frozen
                                // alignFrozen='left'
                            />
                            <Column header="Date Initiated" field="created_at" dataType="date" body={createdDateTemplate} style={{ minWidth: '10rem' }} sortable />
                            <Column header="From User" field="user.account_name" body={(rowdata) => <p>{rowdata?.user?.account_name || '-'}</p>} style={{ minWidth: '10rem' }} sortable />
                            <Column header="Assigned To" field="assigned_to.account_name" body={(rowdata: any) => <p>{rowdata?.assigned_to?.account_name || '-'}</p>} style={{ minWidth: '10rem' }} sortable />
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
                            <Column header="Flow" field="department.department_name" body={(rowdata) => <p>{rowdata?.department?.department_name ? rowdata?.department?.department_name : '-'}</p>} style={{ minWidth: '5rem' }} sortable />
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
                                header="Action"
                                bodyClassName="text-center"
                                // headerClassName='text-center'
                                style={{ width: '0.5rem' }}
                                body={taskCountBodyTemplate}
                                // frozen alignFrozen='right'
                            /> */}
                            {/* <Column
                                field="priority"
                                header="Priority"
                                style={{ minWidth: '5rem' }}
                                body={priorityBodyTemplate}
                                sortable
                                // frozen
                                // alignFrozen='right'
                            />

                            <Column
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
                visible={taskNoteVisible}
                modal
                header={filterHeaderElement}
                // footer={footerContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                onHide={() => {
                    if (!taskNoteVisible) return;
                    setTaskNoteVisible(false);
                }}
            >
                <div className="grid py-2">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid"></div>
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
                        {/* <Toast ref={toast}></Toast> */}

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
                                // <div
                                //     style={{
                                //         // position: 'absolute',
                                //         top: '130%',
                                //         left: '0',

                                //         backgroundColor: '#fff',
                                //         boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                //         borderRadius: '6px',
                                //         padding: '8px 12px',
                                //         zIndex: 10,
                                //         whiteSpace: 'nowrap'
                                //     }}
                                //     onMouseEnter={() => setShowNames(true)}
                                //     onMouseLeave={() => setShowNames(false)}
                                // >
                                //     {clickedTask?.watchers?.map((name: any, index) => (
                                //         <div key={index} style={{ padding: '2px 0' }}>
                                //             {name?.account_name}
                                //         </div>
                                //     ))}
                                // </div>
                                <Menu style={{ position: 'absolute', top: '130%', right: '30%' }} model={watchershover} id="popup_menu_right" popupAlignment="right" />
                            )}

                            <span>{clickedTask?.watchers?.length}</span>
                        </span>
                    </div>
                }
                visible={viewtask}
                modal
                dismissableMask
                style={{ width: '86%' }}
                onHide={() => {
                    if (!viewtask) return;
                    setViewTask(false);
                }}
            >
                <ViewTask createdTaskId={clickedTask} setEditTaskVisible={setEditTaskVisible} />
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
                                // <div
                                //     style={{
                                //         position: 'absolute',
                                //         top: '130%',
                                //         left: '0',
                                //         backgroundColor: '#fff',
                                //         boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                //         borderRadius: '6px',
                                //         padding: '8px 12px',
                                //         zIndex: 10,
                                //         whiteSpace: 'nowrap'
                                //     }}
                                //     onMouseEnter={() => setShowNames(true)}
                                //     onMouseLeave={() => setShowNames(false)}
                                // >
                                //     {watchers.map((name: any, index) => (
                                //         <div key={index} style={{ padding: '2px 0' }}>
                                //             {name?.account_name}
                                //         </div>
                                //     ))}
                                // </div>
                                <Menu style={{ position: 'absolute', top: '130%', right: '30%' }} model={watchershover} id="popup_menu_right" popupAlignment="right" />
                            )}

                            <span>{watchers.length}</span>
                        </span>
                    </div>
                }
                style={{ width: '86%' }}
                modal
            >
                <EditTaskUi createdTaskId={clickedTask} setEditTaskVisible={setEditTaskVisible} setFetchAll={setFetchAll} onWatchersFetched={handleWatchersUpdate} onFetchLatestAllTask={reloadAllTask} />
            </Dialog>
            <Dialog draggable={false} visible={editTaskNoteVisible} onHide={() => setEditTaskNoteVisible(false)} header={TaskNoteTemplate} style={{ width: '35vw' }} modal>
                <EditTaskNote createdTaskId={clickedTask} setEditTaskNoteVisible={setEditTaskNoteVisible} viewMode={notesViewMode} />
            </Dialog>
            <Dialog header={TaskAuditHeader} visible={historyEnable} style={{ width: '40vw' }} onHide={() => setHistoryEnable(false)} draggable={false}>
                <div className="activity-history">
                    {historyData.map((item: any, index) => {
                        return (
                            <div key={index} className="flex gap-3 mb-5">
                                <Avatar label={item?.created_by?.account_name?.charAt(0)?.toUpperCase() || ''} shape="circle" className="bg-primary text-white" style={{ minWidth: '2.5rem', height: '2.5rem', fontSize: '1rem' }} />
                                <div style={{ padding: '5px' }}>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ marginRight: '5px' }}>{`${item?.created_by?.account_name?.toUpperCase()}`}</div>
                                        <div dangerouslySetInnerHTML={{ __html: item?.action }} />
                                    </div>

                                    <div className="text-sm text-gray-700 mb-1">
                                        {/* {new Date(item?.created_at).toLocaleString('en-US', {
                                        month: 'long',
                                        day: 'numeric',
                                        year: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit',
                                        hour12: true
                                    })} */}
                                        {convertDateFormat(item?.created_at)}
                                    </div>

                                    <div className="text-sm flex flex-wrap items-center">
                                        <React.Fragment>
                                            {item?.old_value !== undefined && item?.old_value !== null && (
                                                <>
                                                    <span className="bg-gray-100 px-2 py-1 border text-sm inline-block mr-1 rounded">{item?.old_value}</span>
                                                    <i className="pi pi-arrow-right text-gray-400 px-2 py-1" />
                                                </>
                                            )}
                                            {item?.new_value !== undefined && item?.new_value !== null && <span className="bg-gray-100 px-2 py-1 border text-sm inline-block mr-1 rounded">{item?.new_value}</span>}
                                        </React.Fragment>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Dialog>
        </div>
    );
};

export default TaskList;
