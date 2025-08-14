// Dashboard.jsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Chart } from 'primereact/chart';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { Calendar } from 'primereact/calendar';
import Loader from '../../utilities/Loader';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useAppSelector } from '@/store/page';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { commonService } from '@/app/helpers/common.service';
import { Skeleton } from 'primereact/skeleton';
import { showError } from '@/app/helpers/toast.helpers';
import { setTaskDetails, setUserDetails, setFolderDetails, setSelectedTasks, setSelectedFoldersDetails } from '@/store/slices/user.slice';
import { DateFormatUtc, ExportFilesDateLocale } from '../../utilities/DateConverter';

import { TaskFilterSchema, TaskFilterValidation } from '@/app/hooks/validateRules';
import { Paginator } from 'primereact/paginator';
import { classNames } from 'primereact/utils';
import { Ripple } from 'primereact/ripple';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import ViewTask from '../tasks/tasklist/ViewTask';
import { Tree } from 'primereact/tree';
import { InputTextarea } from 'primereact/inputtextarea';
import { MultiSelect } from 'primereact/multiselect';
import convertDateFormat, { convertOnlyDateFormat } from '@/app/(main)/utilities/DateConverter';
import axios from 'axios';
import { getCookie } from '@/app/helpers/cookies';
import { showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import useForm from '@/app/hooks/useForm';

// ─────────────────────────────────────────────────────────────────────────────
// Mock data (replace with your real data as needed)
const metricsData = [
    {
        title: 'Total Active Tasks',
        count: 87,
        subtitle: 'All tasks currently in progress or awaiting action',
        icon: 'pi pi-filter'
    },
    {
        title: 'Critical Overdue',
        count: 18,
        subtitle: 'High‐priority tasks past their deadline',
        icon: 'pi pi-exclamation-circle'
    },
    {
        title: 'Pending Reviews',
        count: 24,
        subtitle: 'Tasks requiring approval or feedback',
        icon: 'pi pi-user'
    }
];

const notificationsData = [
    {
        id: 1,
        icon: 'pi pi-shield',
        message: `Critical task 'T004' (Process Estimates) has breached SLA.`,
        time: '15 mins ago'
    },
    {
        id: 2,
        icon: 'pi pi-user-plus',
        message: `New Task 'T024' (DFS Complaint) has been assigned to you.`,
        time: '2 hours ago'
    },
    {
        id: 3,
        icon: 'pi pi-bell',
        message: `Task 'T423' (Police Report Verification) is due today.`,
        time: 'Yesterday'
    }
];

const pieChartOptions = {
    plugins: {
        legend: {
            position: 'bottom',
            labels: {
                boxWidth: 10
            }
        }
    },
    maintainAspectRatio: false
};

const tasksData = [
    {
        id: 'T001',
        name: 'Review MV104',
        step: 'CUS MV104',
        assignee: 'Carmen Contreras',
        status: 'Open',
        priority: 'High',
        dueDate: '2024-08-15'
    },
    {
        id: 'T002',
        name: 'Process BI Estimate',
        step: 'BI Estimate',
        assignee: 'Marcia Ward',
        status: 'Due Today',
        priority: 'High',
        dueDate: '2024-07-28'
    },
    {
        id: 'T004',
        name: 'Review Police Report',
        step: 'CUS-Support',
        assignee: 'Julio Contreras',
        status: 'Overdue',
        priority: 'High',
        dueDate: '2024-07-10'
    },
    {
        id: 'T006',
        name: 'Escalate for additional documents',
        step: 'NF Priority AV',
        assignee: 'Cheryl Glaze',
        status: 'Reassigned',
        priority: 'High',
        dueDate: '2024-07-25'
    },
    {
        id: 'T010',
        name: 'Send for litigation',
        step: 'NF MAILS',
        assignee: 'Kimberley Arroyo',
        status: 'Completed',
        priority: 'Medium',
        dueDate: '2024-07-18'
    }
];

// Helper: render status as a colored Tag
const statusTagTemplate = (rowData: any) => {
    // Now we explicitly say severity can only be one of the four allowed values, or undefined
    let severity: 'info' | 'warning' | 'danger' | 'success' | undefined;

    switch (rowData.status) {
        case 'Open':
            severity = 'info';
            break;
        case 'Due Today':
            severity = 'warning';
            break;
        case 'Overdue':
            severity = 'danger';
            break;
        case 'Reassigned':
            severity = 'success';
            break;
        case 'Completed':
            // No severity means the Tag will render in the default neutral/grey style
            severity = undefined;
            break;
        default:
            severity = undefined;
    }

    return <Tag value={rowData.status} severity={severity} rounded />;
};

// Helper: render action icons
const actionBodyTemplate = () => {
    return (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <i className="pi pi-file" style={{ fontSize: '1.2rem', cursor: 'pointer' }}></i>
            <i className="pi pi-comments" style={{ fontSize: '1.2rem', cursor: 'pointer' }}></i>
        </div>
    );
};

export default function DashboardUser() {
    const [loading, setLoading] = useState<boolean>(false);
    const [notificationLoading, setNotoficationLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    // 4.1 State: department filter (string | null)
    const today = new Date();
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(today.getDate() - 30);
    const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
    const [pieChartLoading, setPieChartLoading] = useState<boolean>(false);
    // 4.2 State: date range for main table ([Date, Date] | null)
    const [dateRange, setDateRange] = useState<Date[] | null>([oneWeekAgo, today]);
    // 4.3 State: date range for exception report
    const [exceptionDateRange, setExceptionDateRange] = useState<Date[] | null>(null);
    const [notifications, setNotifications] = useState<any>();
    const [cardsData, setCardsData] = useState<any>([]);
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);
    const [pieChartDataAPI, setPieChartDataAPI] = useState<any>([]);
    const permissions = useAppSelector((state) => state.user.permissions);
    const userDetails = useAppSelector((state) => state?.user?.userdata);
    const checkPermission = (name: string) => {
        return permissions?.some((perm: any) => perm.permission_name === name);
    };

    const [department, setDepartment] = useState<any>([]);
    const [steps, setSteps] = useState<any>();
    const [tasksData, setTasksData] = useState([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [pageNo, setPageNo] = useState(1);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [exporting, setExporting] = useState(false);
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [dataPerPage, setDataPerPage] = useState(5);
    const [globalFilterPayload, setGlobalFilterPayload] = useState({});
    const [taskViewFilterPayload, setTaskViewFilterPayload] = useState({});

    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [pageInput, setPageInput] = useState('1');
    const pageInputTooltip = "Press 'Enter' to go to the page";
    const [watcherSearch, setWatcherSearch] = useState<string>('');
    const [filter, setFilter] = useState<boolean>(false);
    const [statusList, setStatusList] = useState<{ id: string; name: string }[]>([]);
    const [viewtask, setViewTask] = useState(false);
    const [clickedTask, setClickedTask] = useState<string>('');
    const [watchers, setWatchers] = useState([]);
    const [fetchtask, setFetchTask] = useState<boolean>(false);
    const [editTaskVisible, setEditTaskVisible] = useState(false);
    const [showNames, setShowNames] = useState(false);
    const [taskDetails, setTaskDetail] = useState<any>(null);
    const [viewTaskDialogVisible, setViewTaskDialogVisible] = useState(false);
    const [treeData, setTreeData] = useState<any>([]);
    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);
    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');
    const [selectedFileNode, setSelectedFileNode] = useState<any>();
    const [loadingTree, setLoadingTree] = useState(false);
    const [showDocumentTree, setShowDocumentTree] = useState(true); // or false based on your logic
    const [rootId, setRootId] = useState<string>('');
    const [selectedTask, setSelectedTask] = useState('myTasks');
    const [visible, setVisible] = useState<boolean>(false);
    const calendarRef = useRef<any>(null);
    const capturedCalendarRef = useRef<any>(null);
    const [captureddates, setCapturedDates] = useState<any>(null);
    const [dates, setDates] = useState<any>(null);
    const initialValue = {
        file_number: '',
        step: null,
        created_at: null,
        due_date: null,
        priority: null,
        assigned_to: null,
        task_description: null,
        department: null,
        watchers: null
    };

    useEffect(() => {
        fetchMYTasks(getFinalMergedFilter());
    }, [globalFilterPayload, taskViewFilterPayload, pageNo, dataPerPage, sortBy, sortOrder, globalFilter]);

    useEffect(() => {
        getStatusOptions();
    }, []);
    useEffect(() => {
        getWatchersList();
        getDrawers();
        getSteps();
    }, []);

    const fetchMYTasks = (finalFilter: any) => {
        setLoading(true);
        const queryParams = new URLSearchParams({
            page: pageNo.toString(),
            per_page: dataPerPage.toString(),
            sort_by: sortBy || '',
            sort_order: sortOrder || '',
            search: globalFilter || ''
        }).toString();

        commonService
            .postServiceWithParams(`/task/my-task`, { filter: finalFilter }, queryParams)

            .then((res) => {
                // console.log("res?.data?.results[0]",res?.data?.results)
                setTasksData(res?.data?.results || []);
                setTotalRecords(res?.data?.pagination?.total || 0);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching tasks:', err);
                setLoading(false);
            });
    };
    const fetchTaskDetailsById = (taskId: string) => {
        console.log('Fetching task details for ID:', taskId);
        setLoading(true);

        commonService
            .getServices(`/task/${taskId}`)
            .then((res) => {
                const data = res?.data;

                setTaskDetail(data);
                setLoading(false);
                setViewTaskDialogVisible(true); // Open dialog after data fetch
            })
            .catch((err) => {
                console.error('Error fetching task by ID:', err);
                setLoading(false);
            });
    };
    const getStatusOptions = () => {
        commonService
            .postService(`/status/list-all`, {})
            .then((res: any) => {
                const result = res?.data?.map((item: any) => ({
                    name: item?.name,
                    id: item?.id
                }));

                setStatusList(result);
            })

            .catch((err) => {
                console.error('Failed to fetch status list:', err);
            });
    };
    const getWatchersList = useCallback(() => {
        const queryParams = {
            per_page: '1000',
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: watcherSearch || ''
        };

        commonService
            .postServiceWithParams(`/accounts/list`, {}, queryParams)
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => ({
                    id: item?.id,
                    name: item?.account_name
                }));
                // console.log('setWatcherOptions(result)', result);
                setWatcherOptions(result);
            })
            .catch((err) => {
                showError(err.message);
            });
    }, [watcherSearch]);
    const getDrawers = () => {
        commonService
            .getServices(`/department/list-all`)
            .then((res) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.department_name,
                        id: item?.id
                    };
                });
                setDepartment(result);
            })
            .catch((err) => {});
    };
    const getSteps = () => {
        const body = {
            filter: {
                is_active: true
                // department: id
            }
        };
        const queryParams = {
            per_page: '20',
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: ''
        };
        commonService
            .postServiceWithParams(`/steps/search`, body, queryParams)
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.step_name,
                        id: item?.id
                    };
                });
                setSteps(result);
            })
            .catch((err) => {});
    };
    const fetchFullTree = (claimNumber: string) => {
        setLoadingTree(true);
        if (claimNumber.length === 0) {
            setTreeData([]);
            return;
        }
        if (claimNumber.length >= 3 && showDocumentTree) {
            // console.log('fullTree:----', claimNumber);
            const body = { file_number: claimNumber };

            // commonService
            //     .postService('/folder/full-tree', body )
            //     .then((res)=>{
            //         console.group('fullTree:--', res.data);
            //     })
            //     .catch((err)=>{
            //         showError(err.message);
            //     })

            commonService
                .postServiceWithParams('/folder/list/', body, {
                    per_page: 10,
                    page: 1,
                    sort_order: 'asc',
                    sort_by: 'updated_at',
                    search: claimNumber
                })
                .then((res) => {
                    // console.log('search result:----', res.data.results[0].id);
                    const claimFolderId = res.data.results[0]?.id;
                    commonService
                        .getServices(`/folder/${claimFolderId}/full-tree`)
                        .then((res) => {
                            // console.log('fullTree:----res----', res.data);
                            const convertedTreeData = convertToTreeData1([res.data]);
                            // console.log('convertedTreeData:----', convertedTreeData[0]?.children);
                            setRootId(convertedTreeData[0]?.key);
                            setTreeData(convertedTreeData[0]?.children);
                            setLoadingTree(false);
                        })
                        .catch((err) => {
                            // showError(err.message);
                            setLoadingTree(false);
                        });
                })
                .catch((err) => {
                    showError(err.message);
                });
        }
    };
    const getFinalMergedFilter = () => {
        const merged = {
            ...taskViewFilterPayload,
            ...globalFilterPayload
        };

        return merged;
    };
    const convertToTreeData1 = (nodes: any) => {
        const leaf = (node: any) => {
            // // If it's a folder and has no subfolders or if it's a folder under "Temp" directory
            // if (node?.folder_path?.includes('Temp') && node?.folder_name !== 'Temp') {
            //     return true; // Always true for 'Temp' folder path
            // }

            // If the node is a document, make it a leaf
            if (node?.entity_type === 'document') {
                return true; // Always true if it's a document and manual
            }

            // If it's a folder, check the sub folder count
            if (node?.entity_type === 'folder') {
                return node?.sub_folder_count === 0; // True if no subfolders, false if subfolders exist
            }

            return false; // Default case (in case other conditions don't apply)
        };

        return nodes.map((node: any) => {
            const children = node?.sub_folder ? convertToTreeData1(node?.sub_folder) : [];
            const files = node?.files
                ? node?.files.map((file: any) => ({
                      key: file.id,
                      label: file.folder_name,
                      icon: null,
                      data: file,
                      leaf: leaf(node) // Files (including documents) should always show an expand icon
                  }))
                : [];

            // Handle documents with pages
            const pages = node?.pages
                ? node?.pages.map((page: any) => ({
                      key: page.id,
                      label: page.page_name,
                      icon: null,
                      data: page,
                      leaf: true // Pages should not have an expand icon
                  }))
                : [];

            return {
                key: node.id,
                label: node.folder_name || node.page_name, // Use folder or page name
                icon: null,
                children: [...children, ...files, ...pages], // Include pages in children
                data: node,
                // leaf: (node?.entity_type === 'folder' && node?.sub_folder_count === 0) || node?.folder_path?.split('/')[0] === 'Temp'
                leaf: leaf(node)
            };
        });
    };
    const handleViewTask = (rowData: any) => {
        setClickedTask(rowData.id);
        // console.log('Clicked task ID:', rowData);
        fetchTaskDetailsById(rowData.id);
        fetchFullTree(rowData.file_number);
        setViewTask(true);
    };
    const handleWatchersUpdate = (data: any) => {
        setWatchers(data);
    };
    const StatusBodyTemplate = (data: any) => {
        const currentStatus = data.status?.name?.toLowerCase() || 'unknown';
        let priorityColor = '';
        let inlineStyle = {};

        switch (currentStatus) {
            case 'todo':
                priorityColor = 'secondary';
                inlineStyle = {
                    backgroundColor: '#6c757d', // gray
                    color: 'white'
                };
                break;
            case 'unassigned':
                priorityColor = 'danger'; // red
                break;
            case 'inprogress':
                priorityColor = 'warning'; // yellow
                break;
            case 'inreview':
                priorityColor = 'custom-orange';
                inlineStyle = {
                    backgroundColor: '#f97316', // orange
                    color: 'white'
                };
                break;
            case 'completed':
                priorityColor = 'success'; // green
                break;
            default:
                priorityColor = 'info'; // blue
                break;
        }

        const useInlineStyle = currentStatus === 'todo' || currentStatus === 'inreview';

        return (
            <span
                className={useInlineStyle ? 'py-2 px-3 p-tag' : `py-2 px-3 p-tag p-tag-${priorityColor}`}
                style={{
                    borderRadius: '25px', // always apply this
                    ...(useInlineStyle ? inlineStyle : {}) // merge inlineStyle if useInlineStyle is true
                }}
            >
                {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
            </span>
        );
    };

    const onPageChange = (event: { page: number; rows: React.SetStateAction<number> }) => {
        setPageNo(event.page + 1);
        setDataPerPage(event.rows);
    };

    const onPageInputChange = (e: { target: { value: React.SetStateAction<string> } }) => setPageInput(e.target.value);

    const onPageInputKeyDown = (e: { key: string }) => {
        if (e.key === 'Enter') {
            const page = parseInt(pageInput, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            }
        }
    };

    // Template 1: Rows per page
    const createTemplate1 = (setDataPerPage: { (value: React.SetStateAction<number>): void; (arg0: any): void }, setPageNo: { (value: React.SetStateAction<number>): void; (arg0: number): void }) => ({
        layout: 'RowsPerPageDropdown',
        RowsPerPageDropdown: (options: { value: unknown }) => {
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
                    <Dropdown
                        value={options.value}
                        options={dropdownOptions}
                        onChange={(e) => {
                            setDataPerPage(e.value);
                            setPageNo(1);
                        }}
                    />
                </div>
            );
        }
    });

    // Template 2: Page report & input
    const createTemplate2 = (pageInput: string | undefined, onPageInputChange: React.ChangeEventHandler<HTMLInputElement> | undefined, onPageInputKeyDown: React.KeyboardEventHandler<HTMLInputElement> | undefined, tooltip: string | undefined) => ({
        layout: 'CurrentPageReport',
        CurrentPageReport: (options: {
            totalRecords: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | null | undefined;
            rows: number;
            first: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined;
            last: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined;
            currentPage: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined;
        }) => {
            const totalPages = Math.ceil(totalRecords / options.rows);
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords} Records | Page {options.currentPage} of {totalPages}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={pageInput} tooltip={tooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
                    </span>
                </div>
            );
        }
    });

    // Template 3: Prev/Next buttons with page links
    const template3 = {
        layout: 'PrevPageLink PageLinks NextPageLink',
        PrevPageLink: (options: { className: any; onClick: React.MouseEventHandler<HTMLButtonElement> | undefined; disabled: boolean | undefined }) => (
            <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
                <span className="p-3">Previous</span>
                <Ripple />
            </button>
        ),
        PageLinks: (options: { view: { startPage: number; endPage: any }; page: number; totalPages: any; className: string | undefined; onClick: React.MouseEventHandler<HTMLButtonElement> | undefined }) => {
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
        NextPageLink: (options: { className: any; onClick: React.MouseEventHandler<HTMLButtonElement> | undefined; disabled: boolean | undefined }) => (
            <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
                <span className="p-3">Next</span>
                <Ripple />
            </button>
        )
    };

    const renderFooter1 = () => (
        <div className="flex align-items-center justify-content-between flex-wrap">
            <Paginator template={createTemplate1(setDataPerPage, setPageNo)} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            <Paginator template={createTemplate2(pageInput, onPageInputChange, onPageInputKeyDown, pageInputTooltip)} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            <Paginator template={template3} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
        </div>
    );
    const handleCapturedDateChange = (e: any) => {
        setCapturedDates(e.value);

        // Close when both start and end are selected
        if (e.value && e.value[0] && e.value[1]) {
            capturedCalendarRef.current?.hide?.();
        }
    };
    const PriorityOptions = [
        { name: '1', id: 1 },
        { name: '2', id: 2 },
        { name: '3', id: 3 },
        { name: '4', id: 4 },
        { name: '5', id: 5 }
    ];
    const nodeTemplate4 = (node: any, options: any) => {
        // if (currentFolder.label === 'Temp' && node?.data?.entity_type === 'document') {
        //     setFreezeTree(false);
        // }

        let icon = 'pi-file-pdf';
        let formattedColor: string = 'text-yellow-600';
        // let iconClass: string = `pi ${icon} ${node.data?.is_duplicate ? 'text-red-500' : 'text-yellow-500'}`;
        let iconClass: string = `pi ${icon} text-red-400`;

        if (node?.data?.is_marked) {
            const markerColor = node?.data?.page_mark?.marker_color;
            formattedColor = markerColor?.startsWith('#') ? markerColor : `#${markerColor}`;
            iconClass = 'pi pi-circle-fill';
        }

        if (node.data.entity_type === 'folder') {
            icon = options.expanded ? 'pi-folder-open' : 'pi-folder';
            iconClass = `pi ${icon} text-yellow-500`;
        } else if (node?.data?.is_marked) {
            const markerColor = node?.data?.page_mark?.marker_color;
            formattedColor = markerColor?.startsWith('#') ? markerColor : `#${markerColor}`;
            iconClass = 'pi pi-circle-fill'; // Change file icon to circle-fill
        }
        let fullLabel: string;
        let labelParts: { text: string; style: React.CSSProperties }[] = [];
        if (node.data.page_number && !node?.data?.is_marked) {
            icon = 'pi-file';
            iconClass = `pi ${icon}`;
        }
        if (node.data.page_number) {
            const truncatedDisplayName = node?.label.length > 30 ? `${node?.label.substring(0, 30)}...` : node?.label;
            labelParts.push({ text: truncatedDisplayName, style: {} });
            fullLabel = node?.label;
        } else if (node.data.entity_type === 'folder') {
            const truncatedDisplayName = node?.label.length > 30 ? `${node?.label.substring(0, 30)}...` : node?.label;
            labelParts.push({ text: truncatedDisplayName + `\u0020(${node?.data?.pages_count})`, style: { fontWeight: 'bold', fontSize: '15px' } });
            fullLabel = node.label + `\u0020(${node?.data?.pages_count})`;
        } else {
            // labelParts.push({ text: node?.data?.display_folder_name, style: { fontWeight: 'bold' } });
            // fullLabel = node?.data?.display_folder_name;
            const truncatedDisplayName = node?.data?.display_folder_name?.length > 30 ? `${node?.data?.display_folder_name.substring(0, 30)}...` : node?.data?.display_folder_name;

            labelParts.push({ text: truncatedDisplayName, style: { fontWeight: 'bold' } });
            fullLabel = node?.data?.display_folder_name;
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder last modified date') && node?.data?.updated_at) {
            fullLabel += ` - ${convertDateFormat(node?.data?.updated_at)}`;
            labelParts.push({
                text: ` - ${convertDateFormat(node?.data?.updated_at)}`,
                style: {}
            });
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder type names') && node.data.folder_properties?.folder_type && fullLabel?.split('-')[0] !== 'File') {
            fullLabel += ` - ${node.data.folder_properties?.folder_type}`;
            labelParts.push({
                text: ` - ${node.data.folder_properties?.folder_type}`,
                style: {}
            });
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder description') && node.data.folder_properties?.folder_description) {
            fullLabel += ` - ${node?.data.folder_properties?.folder_description}`;
            labelParts.push({
                text: ` - ${node?.data.folder_properties?.folder_description}`,
                style: { fontWeight: 'bold' }
            });
        }

        const filePattern = /^File-\d+/;

        const hasFileLabel = labelParts.some((part) => filePattern.test(part.text));
        if (hasFileLabel) {
            labelParts.push({
                text: `icon`,
                style: {} // You can customize this style if needed
            });
        }

        if (
            node?.data?.entity_type === 'document' &&
            !node?.data?.page_number &&
            selectedDocumentOption?.includes('Date, Type Name, Type Description') &&
            node?.data?.created_at &&
            node?.data?.folder_properties?.document_type &&
            node?.data?.folder_properties?.document_description
        ) {
            labelParts.push({
                text: `- ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });

            labelParts.push({
                text: ` - ${node.data.folder_properties?.document_type}`,
                style: {}
            });

            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += `- ${convertDateFormat(node?.data?.created_at)} - ${node.data.folder_properties?.document_type} - ${node?.data.folder_properties?.document_description}`;
        }
        if (
            node?.data?.entity_type === 'document' &&
            !node?.data?.page_number &&
            selectedDocumentOption?.includes('Date, Type Name, Document Description') &&
            node?.data?.created_at &&
            node?.data?.folder_properties?.document_type &&
            node?.data?.folder_properties?.document_description
        ) {
            labelParts.push({
                text: `- ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });

            labelParts.push({
                text: ` - ${node.data.folder_properties?.document_type}`,
                style: {}
            });

            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += `- ${convertDateFormat(node?.data?.created_at)} - ${node.data.folder_properties?.document_type} - ${node?.data.folder_properties?.document_description}`;
        }
        if (node?.data?.entity_type === 'document' && !node?.data?.page_number && selectedDocumentOption?.includes('Date, Document Description') && node?.data?.created_at && node?.data?.folder_properties?.document_description) {
            labelParts.push({
                text: ` - ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });
            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += ` - ${convertDateFormat(node?.data?.created_at)} - ${node?.data.folder_properties?.document_description}`;
        }
        // if (currentFolder.label === 'Temp' && node?.data?.entity_type === 'document' && node?.data?.created_at) {
        //     labelParts.push({
        //         text: ` - ${convertDateFormat(node?.data?.created_at)}`,
        //         style: {}
        //     });
        //     fullLabel += ` - ${convertDateFormat(node?.data?.created_at)}`;
        // }
        const truncatedLabel = fullLabel?.length > 35 ? `${fullLabel?.substring(0, 30)}...` : fullLabel;

        // // Determine dynamic background color for the node
        // const isCut = cutMode && copyOrCutItems.has(node.key);
        // const isCopied = copyMode && copyOrCutItems.has(node.key);
        // const isSelected = selectedKey?.[node.key] ?? false;

        // const backgroundColor = isSelected
        //     ? isCut
        //         ? 'rgba(255, 165, 0, 0.2)' // Cut color
        //         : isCopied
        //         ? 'rgba(0, 255, 0, 0.2)' // Copied color
        //         : 'rgba(0, 73, 143, 0.12)' // Default selected color
        //     : 'transparent';
        const selected_key = selectedFileNode ? selectedFileNode : '';
        const backgroundColor = node.key === selected_key ? '#B0C4DE' : 'transparent';

        const handleFileInfoDetails = () => {
            if (node?.data?.reason && Object.keys(node.data.reason).length > 0) {
                // setShowInfoDialog(true);
                let fileInfoData: any = {};
                fileInfoData = node?.data?.reason;
                fileInfoData.created_at = node?.data?.created_at;
                fileInfoData.temp_id = node?.data?.temp_id;
                fileInfoData.loss_type = node?.data?.loss_type;
                fileInfoData.claimant = node?.data?.sub_claimant_name;
                // setFileInfoData(fileInfoData);
            }
        };

        return (
            <div
                className="flex items-center w-full h-full"
                style={{
                    backgroundColor, // Unified background color for toggler and content
                    borderRadius: '5px', // Rounded corners
                    padding: '0.5rem', // Spacing within the container
                    cursor: 'pointer'
                }}
            >
                <span className={`p-treenode-content flex align-items-center gap-2 py-2 w-full text-black-500`} title={fullLabel}>
                    <i className={iconClass} style={{ color: node?.data?.is_marked ? formattedColor : '#facc15' }}></i>
                    <p>{fullLabel}</p>
                </span>
            </div>
        );
    };
    const filterdateformat = (dateString: any) => {
        const date = new Date(dateString);

        const mm = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const dd = String(date.getDate()).padStart(2, '0');
        const yyyy = date.getFullYear();

        const formattedDate = `${yyyy}-${mm}-${dd}`;
        return formattedDate;
    };
    const exportTaskSubmit = async (format: any) => {
        setLoading(true);
        const baseFilter = getFinalMergedFilter();
        // const openTaskfilter: any = {
        //     ...taskViewFilterPayload,
        //     assigned_to: userdetail?.userdata?.id ? userdetail?.userdata?.id : '',
        //     status: userdetail?.userdata?.statusid || ''
        // };
        // console.log('taskViewFilterPayload at export time:', taskViewFilterPayload);
        const watchersIds = values?.watchers?.map((item: any) => item.id);

        const additionalFields = {
            file_number: values?.file_number,
            step: values?.step?.id,
            // created_at: values?.created_at && convertDateFormat(values?.created_at),
            // due_date: values?.due_date && convertDateFormat(values?.due_date),
            start_date: dates && dates[0] ? convertOnlyDateFormat(dates[0]) : null,
            end_date: dates && dates[1] ? convertOnlyDateFormat(dates[1]) : null,
            due_start_date: captureddates && captureddates[0] ? convertOnlyDateFormat(captureddates[0]) : null,
            due_end_date: captureddates && captureddates[1] ? convertOnlyDateFormat(captureddates[1]) : null,
            priority: values?.priority?.id,
            task_description: values?.task_description?.id,
            department: values?.department?.id,
            watchers: watchersIds?.length ? watchersIds : null
        };

        //  Object.entries(additionalFields).forEach(([key, value]) => {
        // if (value !== undefined && value !== null && value !== '') {
        //         baseFilter[key] = value;
        //     }
        // });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task/export-task-report`; // Correct API endpoint

        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { filter: baseFilter, format: format },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${jwtToken}`
                        },
                        responseType: 'blob'
                    }
                )
            ]);

            // Function to download the file
            const downloadFile = (data: any, fileName: string, mimeType: string) => {
                const url = window.URL.createObjectURL(new Blob([data], { type: mimeType }));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            };

            // Download CSV file
            const formattedDate = convertDateFormat(new Date().toISOString());
            downloadFile(csvResponse.data, `Export Task_${formattedDate}.${format === 'csv' ? 'xlsx' : 'pdf'}`, format === 'csv' ? 'text/csv' : 'application/pdf');

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');

            // showSuccess('CSV  downloaded successfully!');
        } catch (err: any) {
            showError('Failed to download files');
        } finally {
            setLoading(false);
        }
    };
    const handleDateChange = (e: any) => {
        setDates(e.value);

        // Close when both start and end are selected
        if (e.value && e.value[0] && e.value[1]) {
            calendarRef.current?.hide?.();
        }
    };
    const taskOptions = [
        { label: 'All Status', value: 'myTasks' },
        { label: 'Completed ', value: 'completedTasks' },
        { label: 'Overdue ', value: 'overdueTasks' }
    ];

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };

    const handleFilterSubmit = () => {
        const payload: Record<string, any> = {};
        // Date formatting utility
        const formatDate = (date: Date) => date.toISOString().split('T')[0];

        if (values?.file_number) payload.file_number = values.file_number;

        if (values?.step?.id) payload.step = values.step.id;
        if (values?.status?.id) payload.status = values.status.id;
        if (values?.priority?.id) payload.priority = values.priority.id;
        if (values?.department?.id) payload.department = values.department.id;
        if (values?.assigned_to?.id) payload.assigned_to = values.assigned_to.id;

        // Watchers as array of IDs
        const watchersIds = values?.watchers?.map((item: any) => item.id);
        if (watchersIds?.length) payload.watchers = watchersIds;

        // Dates
        if (dates?.[0]) payload.start_date = formatDate(dates[0]);
        if (dates?.[1]) {
            payload.end_date = formatDate(dates[1]);
        } else if (dates?.[0]) {
            payload.end_date = formatDate(dates[0]); // fallback to start_date
        }

        if (captureddates?.[0]) payload.due_start_date = formatDate(captureddates[0]);
        if (captureddates?.[1]) {
            payload.due_end_date = formatDate(captureddates[1]);
        } else if (captureddates?.[0]) {
            payload.due_end_date = formatDate(captureddates[0]); // fallback to due_start_date
        }
        // if (values?.file_number) payload.file_number = values.file_number;
        // if (values?.priority?.id) payload.priority = values.priority.id;
        // if (values?.department?.id) payload.department = values.department.id;
        // if (values?.step?.id) payload.step = values.step.id;
        // if (values?.status?.id) payload.status = values.status.id;
        // const watchersIds = values?.watchers?.map((item: any) => item.id);
        // if (watchersIds?.length) payload.watchers = watchersIds;

        // // if (values?.watchers?.id) payload.watchers = values.watchers.id;
        // if (dates?.[0]) payload.start_date = new Date(dates[0]).toISOString();
        // if (dates?.[1]) payload.end_date = new Date(dates[1]).toISOString();
        // if (captureddates?.[0]) payload.document_start_date = new Date(captureddates[0]).toISOString();
        // if (captureddates?.[1]) payload.document_end_date = new Date(captureddates[1]).toISOString();

        setGlobalFilterPayload(payload);
        setPageNo(1);
        // setVisible(false);
    };

    const { values, handleSubmit, handleChange, resetForm } = useForm(initialValue, handleFilterSubmit, TaskFilterValidation);
    const isValuesEmpty = (obj: any) => {
        return Object.values(obj).every((val) => val === null || val === '' || (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0));
    };
    const handleTaskSelection = (e: { value: any }) => {
        const selectedValue = e.value;
        setSelectedTask(selectedValue);

        const payload: Record<string, any> = {};

        switch (selectedValue) {
            case 'myTasks':
                payload.assigned_to = userdetail?.id;
                break;

            case 'completedTasks':
                const completedStatusId = statusList?.find((item) => item.name.toLowerCase() === 'completed')?.id;

                if (completedStatusId) {
                    payload.status = completedStatusId;
                    payload.assigned_to = userdetail?.id;
                }
                break;
            case 'overdueTasks':
            case 'overdueTasks':
                payload.overdue = true;
                break;

            default:
                break;
        }

        setTaskViewFilterPayload(payload); // separate state
        setPageNo(1);
    };
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
    const findNodeByKey = (key: string, nodes: any[]): any | null => {
        // console.log('nodes: ', nodes)
        for (const node of nodes) {
            if (node.key === key) {
                return node; // Return the node if the key matches
            }
            if (node.children) {
                const found = findNodeByKey(key, node.children); // Search in children
                if (found) {
                    return found; // Return the found node
                }
            }
        }
        return null; // Return null if no node matches the key
    };

    const actionBodyTemplate = (rowData: { id: string }) => {
        return <i className="pi pi-eye" style={{ fontSize: '1.2rem', color: '#007bff', cursor: 'pointer' }} title="View Task" onClick={() => handleViewTask(rowData)} />;
    };
    const onSelectionHandle = (e: any) => {
        const newSelection: any = {
            ...(typeof e.value === 'object' ? e.value : { [e.value]: true })
        };
        const node = findNodeByKey(Object.keys(newSelection)[0], treeData);
        if (node.data.entity_type === 'document') {
            setSelectedFileNode(Object.keys(newSelection)[0]);
        }
    };

    const formatDate = (dateString: string | number | Date) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getFullYear()}`;
    };

    const createdDate = formatDate(taskDetails?.created_at);
    const dueDate = formatDate(taskDetails?.due_date);

    // Handler for department dropdown change
    const onDepartmentChange = (e: any) => {
        setSelectedDepartment(e.value as string | null);
    };
    useEffect(() => {
        // Simulate API call or load real data
        fetchNotifications().then(() => setNotoficationLoading(false));
    }, []);
    const router = useRouter();
    const dispatch = useDispatch();
    const userdetail = useAppSelector((state) => state.user.userdata);
    const pieChartData = {
        labels: ['Open Tasks', 'Due Today', 'Completed Tasks', 'Overdue Tasks', 'Reassigned'],
        datasets: [
            {
                data: [pieChartDataAPI?.completed_tasks, pieChartDataAPI?.due_today, pieChartDataAPI?.open_tasks, pieChartDataAPI?.overdue_tasks, pieChartDataAPI?.reassigned_tasks],
                backgroundColor: [
                    '#9FA8DA', // Open
                    '#E0E0E0', // Due Today
                    '#C5E1A5', // Completed
                    '#EF9A9A', // Overdue
                    '#B0BEC5' // Reassigned
                ],
                hoverBackgroundColor: ['#7986CB', '#BDBDBD', '#AED581', '#E57373', '#90A4AE']
            }
        ]
    };
    const onDateRangeChange = (e: any) => {
        setDateRange(e.value as Date[] | null);
        const dates: any = e.value;
        if (Array.isArray(dates) && dates.length === 2) {
            const startDateObj = new Date(dates[0]);
            const endDateObj = new Date(dates[1]);

            const formattedStart = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
            const formattedEnd = endDateObj.toLocaleDateString('en-CA');
            setStartDate(formattedStart);
            setEndDate(formattedEnd);
        } else {
            setStartDate(null);
            setEndDate(null);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            getWatchersList();
        }, 1000);

        return () => clearTimeout(timer);
    }, [watcherSearch]);
    useEffect(() => {
        const today = new Date();
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 30);

        const startDateObj = new Date(oneWeekAgo);
        const endDateObj = new Date(today);

        const formattedStart = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
        const formattedEnd = endDateObj.toLocaleDateString('en-CA');
        setStartDate(formattedStart);
        setEndDate(formattedEnd);
    }, []);

    useEffect(() => {
        if (startDate && endDate !== '1970-01-01') {
            getCardsData();
            pieChartDataDetails();
        }
    }, [startDate, endDate]);

    const subtitle: any = {
        // active_tasks: 'All tasks currently in progress or awaiting action',
        active_tasks: 'All active and pending tasks',
        critical_overdue: 'High‐priority tasks past their deadline',
        pending_review: 'Tasks requiring approval or feedback'
    };

    const iconMap: any = {
        active_tasks: 'pi pi-filter',
        critical_overdue: 'pi pi-exclamation-circle',
        pending_review: 'pi pi-user'
    };

    const linkRouter: any = {
        active_tasks: '/idms/tasks/my_tasks',
        critical_overdue: '/idms/tasks/my_tasks',
        pending_review: '/idms/tasks/my_tasks'
    };
    useEffect(() => {
        fetchNotifications();
    }, [userDetails?.unread_notification_count]);
    const fetchNotifications = async () => {
        const queryParams = {
            per_page: 10
        };
        try {
            const response = await commonService.postServiceWithParams(
                '/notification/list',
                {
                    filter: {
                        is_read: 0,
                        type: 'task'
                    }
                },
                queryParams
            );
            if (response?.data) {
                setNotifications(response?.data?.results || []);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };
    const getprofile = async () => {
        // setisLoading(true);
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                dispatch(setUserDetails(res?.data));
            })
            .catch((err) => {
                // showError(err?.message);
                // setisLoading(false);
            });
    };
    const ReadSingleNotification = (data: any) => {
        commonService
            .patchService(`/notification/read/${data?.id}`, {})
            .then((res) => {
                // fetchNotifications(); // Refresh notifications after marking as read
                getprofile();
            })
            .catch((err) => {
                console.error('Error marking notification as read:', err);
            });
    };
    const ReadAllNotification = () => {
        commonService
            .postService(`/notification/mark-all-read`, {})
            .then((res) => {
                // fetchNotifications(); // Refresh notifications after marking as read
                setNotifications([]);
                getprofile();
            })
            .catch((err) => {
                console.error('Error marking notification as read:', err);
            });
    };
    const handleShowMore = () => {
        setShowNotifications(false);
        router.push('/idms/notification/list');
    };
    const NotificationRedirect = (item: any) => {
        commonService
            .getServices(`/task/${item?.data?.task_id}`)
            .then((res: any) => {
                const taskData = res?.data;
                dispatch(setTaskDetails(res?.data));
                if (taskData?.assigned_to?.id !== userDetails?.id) {
                    // If the task is not assigned to the current user, redirect to the task list
                    if (checkPermission('view_all_task')) {
                        router.push('/idms/tasks/all_tasks');
                    } else {
                        showError('You do not have permission to view this task.');
                    }
                    setShowNotifications(false);
                } else {
                    router.push('/idms/tasks/my_tasks');
                    setShowNotifications(false);
                }
                // set(false);
            })
            .catch((err) => {
                console.error('Error fetching task details:', err);
                // setisLoading(false);
            });
    };
    const removeNotification = (indexToRemove: number) => {
        setNotifications((prev: any) => prev.filter((_: any, index: any) => index !== indexToRemove));
    };
    const getCardsData = async () => {
        try {
            const response = await commonService.postService('/dashboard/user-counts', {
                start_date: startDate,
                end_date: endDate
            });

            const mergedData = (Object.entries(response?.data || {}) as [string, number][]).map(([type, count]) => ({
                type,
                count,
                icon: iconMap[type] || '',
                subtitle: subtitle[type] || '',
                linkRoute: linkRouter[type] || ''
            }));

            setCardsData(mergedData); // <-- use mergedData instead of raw response
        } catch (error: any) {
            showError(error?.message);
        }
    };

    const pieChartDataDetails = async () => {
        try {
            setPieChartLoading(true);
            const response = await commonService.postService('/dashboard/task-status-breakdown', {
                start_date: startDate,
                end_date: endDate
            });
            setPieChartDataAPI(response?.data);
        } catch (error: any) {
            showError(error?.message);
        } finally {
            setPieChartLoading(false);
        }
    };

    function capitalizeWords(str: any) {
        if (!str) return '';
        return str
            .toLowerCase()
            .split(' ')
            .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    // const waitForChartRender = () => {
    //   return new Promise<void>(resolve => {
    //     const checkRender = () => {
    //       const canvas = document.querySelector('.p-chart canvas');
    //       if (canvas && canvas?.complete) {
    //         resolve();
    //       } else {
    //         setTimeout(checkRender, 100);
    //       }
    //     };
    //     checkRender();
    //   });
    // };

    const handleExportDashboardSSAsPDF = async () => {
        // setLoading(true);
        setExporting(true);

        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Try both IDs in order of priority
        const element = document.getElementById('dashboard-content-user');

        function expandAllChildren(element: any) {
            element.style.overflow = 'visible';
            element.style.height = 'auto';
            Array.from(element.children).forEach(expandAllChildren);
        }
        expandAllChildren(element);

        if (!element) {
            console.warn('No dashboard element found to export');
            setExporting(false);
            return;
        }

        const originalInlineHeight = element.style.height;
        const originalInlineOverflowY = element.style.overflowY;

        try {
            element.style.height = element.scrollHeight + 'px';
            element.style.overflow = 'visible';

            await new Promise((resolve) => setTimeout(resolve, 100));

            const canvas = await html2canvas(element, {
                useCORS: true,
                scale: 2,
                scrollY: 0,
                windowWidth: document.body.scrollWidth,
                windowHeight: element.scrollHeight,
                ignoreElements: (el) => {
                    // Skip elements matching this condition
                    return el.classList.contains('pi-calendar') || el.classList.contains('p-calendar') || el.classList.contains('p-button');
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');

            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;
            const pageHeight = pdf.internal.pageSize.getHeight();

            let position = 0;

            while (position < imgHeight) {
                pdf.addImage(imgData, 'PNG', 0, -position, pdfWidth, imgHeight);
                position += pageHeight;

                if (position < imgHeight) {
                    pdf.addPage();
                }
            }

            // Clean up any blank page
            if (pdf.getNumberOfPages() > 1 && position >= imgHeight) {
                pdf.deletePage(pdf.getNumberOfPages());
            }
            const date_now = ExportFilesDateLocale();
            pdf.save(`Quick_Insights_${date_now}.pdf`);
        } catch (e) {
            console.error('PDF generation failed', e);
        } finally {
            element.style.height = originalInlineHeight;
            element.style.overflowY = originalInlineOverflowY;
            // setLoading(false);
            setExporting(false);
        }
    };
    const isLoading = cardsData.length === 0; // or a separate loading state

    return (
        <>
            {loading && <Loader />}
            {exporting && <Loader />}
            <div id="dashboard-content-user" style={{ height: '80vh', overflowY: 'scroll', padding: '1rem' }}>
                {/* Header Section */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        marginBottom: '1rem'
                    }}
                >
                    <div>
                        {userdetail?.user_name ? (
                            <h1
                                style={{
                                    margin: 0,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    maxWidth: '500px' // Adjust as needed
                                }}
                                title={capitalizeWords(userdetail.user_name)}
                            >
                                Welcome, {capitalizeWords(userdetail.user_name)} !
                            </h1>
                        ) : (
                            <h1 style={{ margin: 0 }}>Welcome!</h1>
                        )}

                        <p style={{ margin: '0.25rem 0', color: '#555' }}>Overview of your departments document management status.</p>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap'
                        }}
                    >
                        <i className="pi pi-calendar" style={{ fontSize: '1.2rem', color: '#555' }} />
                        <Calendar
                            selectionMode="range"
                            value={dateRange}
                            onChange={onDateRangeChange}
                            dateFormat="mm-dd-yy"
                            placeholder="3/1/2024 - 3/10/2024"
                            readOnlyInput
                            style={{ width: '14rem', minWidth: '150px', border: 'none' }}
                            maxDate={today}
                        />

                        {/* <Button label="Export" icon="pi pi-share-alt" className="p-button-outlined p-button-rounded" style={{ borderColor: '#6B7280', color: '#000000', backgroundColor: '#FFFFFF' }} onClick={handleExportDashboardSSAsPDF} /> */}
                        <Button type="button" outlined label="Export as pdf" icon="pi pi-upload" onClick={handleExportDashboardSSAsPDF} />
                    </div>
                </div>

                {/* Left (75%) and Right (25%) Columns */}
                <div
                    style={{
                        display: 'flex',
                        gap: '1rem',
                        flexWrap: 'nowrap',
                        marginBottom: '1rem',
                        alignItems: 'flex-start'
                    }}
                >
                    {/* LEFT COLUMN (75%) */}
                    <div
                        style={{
                            flex: '0 0 75%',
                            minWidth: '320px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem'
                        }}
                    >
                        {/* ─ Top Row: Metric Cards ─ */}
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', width: '100%', alignItems: 'stretch' }}>
                            {(isLoading ? Array.from({ length: 4 }) : cardsData).map((m: any, index: number) => (
                                <div
                                    key={m?.type || index}
                                    style={{ flex: '1 1 calc(25% - 1rem)', minWidth: '12rem', cursor: isLoading ? 'default' : 'pointer' }}
                                    onClick={() => {
                                        if (!isLoading) {
                                            if (m?.count == '0') return;

                                            router.push(m.linkRoute);

                                            if (m.subtitle === 'Tasks requiring approval or feedback') {
                                                router.push(`/idms/tasks/all_tasks?tab=${encodeURIComponent(3)}`);
                                            }
                                        }
                                    }}
                                >
                                    <Card
                                        title={
                                            isLoading ? (
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Skeleton width="60%" height="1.2rem" />
                                                    <Skeleton shape="circle" size="1.5rem" />
                                                </div>
                                            ) : (
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: 600 }}>
                                                        {m?.type
                                                            .split('_')
                                                            .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
                                                            .join(' ')}
                                                    </span>
                                                    <i className={m?.icon} style={{ fontSize: '1rem', color: '#555' }} />
                                                </div>
                                            )
                                        }
                                        style={{
                                            borderRadius: '6px',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                            border: '1px solid #c6c6cbff',
                                            height: '100%',
                                            cursor: m?.count == '0' ? 'default' : 'pointer'
                                        }}
                                    >
                                        {isLoading ? (
                                            <>
                                                <Skeleton width="50%" height="2rem" />
                                            </>
                                        ) : (
                                            <>
                                                <div style={{ fontSize: '2rem', fontWeight: 700 }}>{m?.count}</div>
                                                <div style={{ color: '#666', marginTop: '0.5rem' }}>{m?.subtitle}</div>
                                            </>
                                        )}
                                    </Card>
                                </div>
                            ))}
                        </div>

                        {/* ─ Task Status Breakdown ─ */}
                        <div style={{ width: '100%', border: '1px solid #c6c6cbff' }}>
                            <Card
                                title={
                                    <div>
                                        <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>Task Status Breakdown</span>
                                        <div style={{ color: '#555', fontSize: '0.9rem', marginTop: '0.25rem' }}>Current breakdown of tasks by status, providing a quick overview of workflow distribution.</div>
                                    </div>
                                }
                                style={{ borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                            >
                                <div style={{ position: 'relative', width: '100%', height: '339px' }}>
                                    {pieChartLoading || !pieChartDataAPI ? (
                                        <Skeleton width="100%" height="100%" borderRadius="6px" />
                                    ) : (
                                        <Chart
                                            type="pie"
                                            data={{
                                                labels: ['Open Tasks', 'Due Today', 'Completed Tasks', 'Overdue Tasks', 'Reassigned'],
                                                datasets: [
                                                    {
                                                        data: [pieChartDataAPI?.open_tasks, pieChartDataAPI?.due_today, pieChartDataAPI?.completed_tasks, pieChartDataAPI?.overdue_tasks, pieChartDataAPI?.reassigned_tasks],
                                                        backgroundColor: ['#9FA8DA', '#E0E0E0', '#C5E1A5', '#EF9A9A', '#B0BEC5'],
                                                        hoverBackgroundColor: ['#7986CB', '#BDBDBD', '#AED581', '#E57373', '#90A4AE']
                                                    }
                                                ]
                                            }}
                                            options={pieChartOptions}
                                            style={{ width: '100%', height: '100%' }}
                                        />
                                    )}
                                </div>
                            </Card>
                        </div>
                    </div>

                    {/* RIGHT COLUMN (25%) - Notifications */}
                    <div
                        style={{
                            flex: '0 0 25%',
                            minWidth: '280px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            height: '65.5vh'
                        }}
                    >
                        <Card
                            title="Notifications"
                            style={{
                                borderRadius: '6px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                flexGrow: 1,
                                marginRight: '1rem',
                                height: '80vh',
                                // overflowY: 'scroll',
                                border: '1px solid #c6c6cbff'
                            }}
                        >
                            {/* <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}> */}
                            <div style={{ height: '56.5vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {notificationLoading ? (
                                    // Show 4 skeleton placeholders
                                    Array.from({ length: 4 }).map((_, index) => (
                                        <Card key={index} className="relative border-b border-gray-200">
                                            <div className="flex flex-column gap-2 pr-8">
                                                <Skeleton width="80%" height="1.5rem" />
                                                <Skeleton width="95%" height="1rem" />
                                                <Skeleton width="40%" height="1rem" />
                                            </div>
                                        </Card>
                                    ))
                                ) : notifications?.length === 0 ? (
                                    <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>No notifications</div>
                                ) : (
                                    notifications?.slice(0, 4)?.map((n: any, i: any) => (
                                        <Card key={i} className="relative border-b border-gray-200 hover:bg-gray-50 cursor-pointer" onClick={() => NotificationRedirect(n)}>
                                            <Button
                                                icon="pi pi-times"
                                                className="p-button-text p-button-sm absolute top-2 right-0 mr-2"
                                                style={{
                                                    padding: 0,
                                                    minWidth: 'unset',
                                                    width: '1.5rem',
                                                    height: '1.5rem',
                                                    zIndex: 10
                                                }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeNotification(i);
                                                    ReadSingleNotification(n);
                                                }}
                                            />
                                            <div>
                                                <div className="font-semibold text-m text-gray-800">{n.title}</div>
                                                <div className="text-sm text-gray-700 break-words">{n.content}</div>
                                                <div className="text-sm text-gray-800 mt-1">{DateFormatUtc(n.created_at)}</div>
                                            </div>
                                        </Card>
                                    ))
                                )}
                                {notifications?.length > 0 && (
                                    <div
                                        onClick={() => router.push('/idms/notification/list')}
                                        style={{
                                            padding: '1rem',
                                            textAlign: 'center',
                                            color: '#007bff',
                                            cursor: 'pointer',
                                            fontWeight: 500
                                        }}
                                    >
                                        View All Notifications
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Bottom Section: Task Management Table */}
                <div style={{ width: '100%', border: '1px solid #c6c6cbff' }}>
                    <Card style={{ borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '1rem',
                                marginBottom: '1rem'
                            }}
                        >
                            <div style={{ flex: '1 1 auto', minWidth: '200px' }}>
                                <h2 style={{ margin: 0, fontWeight: 600 }}>Task Analysis Report</h2>
                            </div>

                            <div style={{ flex: '1 1 300px', minWidth: '200px' }}>
                                <span className="p-input-icon-left" style={{ width: '100%' }}>
                                    <i className="pi pi-search" />
                                    <InputText value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} placeholder="Search by Task ID" style={{ width: '100%' }} />
                                </span>
                            </div>

                            <div
                                style={{
                                    flex: '1 1 auto',
                                    minWidth: '200px',
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    gap: '0.5rem'
                                }}
                            >
                                {/* <Button label="My Tasks" className="p-button-text" />
                                                    <Button label="Completed Tasks" className="p-button-text" onClick={handleCompletedTasksClick} />
                                                    <Button label="Overdue Tasks" className="p-button-text" /> */}
                                <Dropdown value={selectedTask} options={taskOptions} onChange={handleTaskSelection} optionLabel="label" placeholder="Select Task View" className="w-15rem" />
                                <Button
                                    type="button"
                                    outlined
                                    label="Export as xlsx"
                                    icon="pi pi-upload"
                                    onClick={() => (checkPermission('export_task_history') ? exportTaskSubmit('csv') : showWarning("You don't have the required access to export"))}
                                    disabled={tasksData?.length < 1}
                                />
                                <Button
                                    type="button"
                                    outlined
                                    label="Export as pdf"
                                    icon="pi pi-upload"
                                    onClick={() => (checkPermission('export_task_history') ? exportTaskSubmit('pdf') : showWarning("You don't have the required access to export"))}
                                    disabled={tasksData?.length < 1}
                                />
                                <Button
                                    icon={filter ? 'pi pi-filter-slash' : 'pi pi-filter'}
                                    tooltip="Filter"
                                    outlined={filter ? false : true}
                                    onClick={() => setVisible(true)}
                                    tooltipOptions={{
                                        position: 'bottom'
                                    }}
                                />
                            </div>
                        </div>

                        <Divider />

                        <DataTable
                            value={tasksData}
                            footer={renderFooter1()}
                            rows={dataPerPage}
                            loading={false}
                            onSort={sort}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                            loadingIcon={false}
                            responsiveLayout="scroll"
                            scrollable
                            // globalFilter={globalFilter}
                            emptyMessage={<div style={{ textAlign: 'center', padding: '1rem', width: '100%', fontWeight: 'bold' }}>No Results Found</div>}
                        >
                            <Column header="Task Id" body={(rowData) => rowData.task_id || '—'} style={{ width: '10%' }} sortable />

                            <Column header="Task Name" body={(rowData) => rowData.task_master?.task_name || '—'} style={{ width: '25%' }} sortable />

                            <Column header="Step" body={(rowData) => rowData.step?.step_name || '—'} style={{ width: '15%' }} sortable />

                            <Column header="Assignee" body={(rowData) => rowData.assigned_to?.account_name || '—'} style={{ width: '15%' }} sortable />
                            <Column header="Status" body={StatusBodyTemplate} style={{ width: '15%' }} sortable />
                            <Column header="Priority" body={(rowData) => rowData.priority || '—'} style={{ width: '10%' }} sortable />
                            {/* <Column header="Due Date" body={(rowData) => (rowData.due_date ? new Date(rowData.due_date).toLocaleDateString() : '—')} style={{ width: '10%' }} sortable />
                             */}
                            <Column
                                header="Due Date"
                                body={(rowData) => {
                                    if (!rowData.due_date) return '—';
                                    const date = new Date(rowData.due_date);
                                    const month = String(date.getMonth() + 1).padStart(2, '0');
                                    const day = String(date.getDate()).padStart(2, '0');
                                    const year = date.getFullYear();
                                    return `${month}-${day}-${year}`;
                                }}
                                style={{ width: '10%' }}
                                sortable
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
                    </Card>
                    <Dialog
                        header={
                            <div className="flex justify-content-between align-items-center w-full">
                                <span className="text-xl font-semibold">View Task</span>
                                <div className="flex align-items-center gap-2 relative">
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
                                    <span className="font-medium text-gray-700">{taskDetails?.watchers?.length || 0}</span>
                                </div>
                            </div>
                        }
                        visible={viewTaskDialogVisible}
                        style={{ width: '90vw' }}
                        modal
                        dismissableMask
                        onHide={() => setViewTaskDialogVisible(false)}
                    >
                        <div className="w-full">
                            <form>
                                <div className="flex flex-row">
                                    <div className="flex flex-column">
                                        <div className="flex flex-row">
                                            <div className="grid p-fluid formgrid ">
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Flow <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.department?.department_name || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">File Number</label>
                                                    <InputText
                                                        name="claimNumber"
                                                        value={taskDetails?.file_number}
                                                        disabled
                                                        // onChange={(e) => {
                                                        //     fetchFullTree(e.target.value);
                                                        // }}
                                                    />
                                                </div>

                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Department <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.division?.division_name || ''} disabled />
                                                </div>
                                                <div className="col-6 field">
                                                    <label className="text-900 font-semibold">
                                                        Task Name <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.task_master?.task_name || ''} disabled />
                                                </div>
                                                <div className="col-12 field">
                                                    <label className="text-900 font-semibold">
                                                        Task Description <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputTextarea value={taskDetails?.task_master?.task_description || ''} rows={3} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Priority <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.priority} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Status <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.status?.name || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        File Type <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.file_type?.name || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Step <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.step?.step_name || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">Watchers</label>
                                                    <InputText value={taskDetails?.watchers?.map((w: { user_name: any }) => w.user_name).join(', ') || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">Linked Task</label>
                                                    <InputText value={taskDetails?.linked_task?.map((t: { task_name: any }) => t.task_name).join(', ') || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        From User <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.user?.user_name || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Assigned To <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={taskDetails?.assigned_to?.user_name || ''} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Date Initiated <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={createdDate} disabled />
                                                </div>
                                                <div className="col-6 field mt-0">
                                                    <label className="text-900 font-semibold">
                                                        Due Date <span className="text-red-500">*</span>
                                                    </label>
                                                    <InputText value={dueDate} disabled />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {showDocumentTree && (
                                        <div className="ml-6" style={{ width: '200vw', height: '55vh' }}>
                                            <h5>Select Document</h5>
                                            <div className="w-full h-full surface-100 overflow-auto">
                                                <Tree
                                                    value={treeData}
                                                    nodeTemplate={nodeTemplate4}
                                                    selectionMode="single"
                                                    style={{ backgroundColor: 'transparent', border: 'none' }}
                                                    onSelectionChange={(e) => {
                                                        onSelectionHandle(e);
                                                    }}
                                                />
                                                {loadingTree && (
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                            height: '100px'
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                width: '30px',
                                                                height: '30px',
                                                                border: '4px solid #ccc',
                                                                borderTop: '4px solid #007bff',
                                                                borderRadius: '50%',
                                                                animation: 'spin 1s linear infinite'
                                                            }}
                                                        />
                                                        <style>
                                                            {`
                                                                                      @keyframes spin {
                                                                                        0% { transform: rotate(0deg); }
                                                                                        100% { transform: rotate(360deg); }
                                                                                      }
                                                                                    `}
                                                        </style>
                                                        <span style={{ textAlign: 'center', marginTop: '2px', marginLeft: '3px' }}>Loading, please wait...</span>
                                                    </div>
                                                )}

                                                {treeData?.length === 0 && !loadingTree && (
                                                    <div className="flex align-content-center justify-content-center text-gray-500">
                                                        <i className="pi pi-database text-4xl mb-2"></i>
                                                        <p className="text-lg font-semibold ml-2 mt-1">No Data</p>
                                                    </div>
                                                )}
                                                {/* <p className='text-red-200'>No Data</p> */}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </form>
                        </div>
                    </Dialog>
                    <Dialog
                        visible={visible}
                        draggable={false}
                        modal
                        header={filterHeaderElement}
                        // footer={footerContent}
                        className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                        onHide={() => {
                            if (!visible) return;
                            setVisible(false);
                            resetForm();
                            setDates(null);
                            setCapturedDates(null);
                        }}
                        closeOnEscape={false}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <form onSubmit={handleSubmit}>
                                    <div className="p-fluid formgrid grid">
                                        <div className="field col-12">
                                            <label htmlFor="department" className="text-900 font-semibold">
                                                Flow
                                            </label>
                                            <Dropdown
                                                value={{
                                                    name: 'ATIC',
                                                    id: '344debed-15fc-43a4-bbd6-27e0cbbfcdd7'
                                                }}
                                                name="department"
                                                onChange={handleChange}
                                                options={department}
                                                optionLabel="name"
                                                placeholder=""
                                                className="w-full "
                                                filter
                                                showClear
                                                disabled
                                            />
                                        </div>
                                        <div className="field col-12">
                                            <label htmlFor="file_name" className="text-900 font-semibold">
                                                File Number
                                            </label>
                                            <InputText id="file_name" type="text" name="file_number" value={values?.file_number} onChange={handleChange} />
                                        </div>
                                        <div className="field col-12">
                                            <label htmlFor="team" className="text-900 font-semibold">
                                                Step
                                            </label>
                                            <Dropdown value={values?.step} name="step" onChange={handleChange} options={steps} optionLabel="name" placeholder="" className="w-full " />
                                        </div>

                                        {/* <div className="field col-12 md:col-6">
                                                                                                <label htmlFor="firstname2" className="text-900 font-semibold">
                                                                                                    Date Initiated
                                                                                                </label>
                                                                                                <Calendar name="created_at" value={values?.created_at} onChange={handleChange} showIcon />
                                                                                            </div>
                                                                                            <div className="field col-12 md:col-6">
                                                                                                <label htmlFor="firstname2" className="text-900 font-semibold">
                                                                                                    Due Date
                                                                                                </label>
                                                                                                <Calendar name="due_date" value={values?.due_date} onChange={handleChange} showIcon />
                                                                                            </div> */}
                                        <div className="field col-12">
                                            <label className="text-900 font-semibold">Date Initiated </label>
                                            <Calendar ref={calendarRef} value={dates} onChange={handleDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
                                        </div>
                                        {/* <div className="field col-12">
                                            <label htmlFor="watchers" className="text-900 font-semibold">
                                                Watchers
                                            </label>
                                            <Dropdown value={values?.watchers} name="watchers" onChange={handleChange} options={watcherOptions} optionLabel="name" placeholder="" className="w-full " />
                                        </div> */}
                                        <div className="field col-12">
                                            <label htmlFor="watchers" className="text-900 font-semibold">
                                                Watchers
                                            </label>
                                            <MultiSelect
                                                value={values?.watchers}
                                                name="watchers"
                                                onChange={handleChange}
                                                options={watcherOptions}
                                                optionLabel="name"
                                                placeholder=""
                                                className="w-full "
                                                filter
                                                maxSelectedLabels={1}
                                                onFilter={(event) => {
                                                    setWatcherSearch(event?.filter);
                                                }}
                                                showClear
                                            />
                                        </div>
                                        <div className="field col-12">
                                            <label className="text-900 font-semibold">Due Date </label>
                                            <Calendar ref={capturedCalendarRef} value={captureddates} onChange={handleCapturedDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
                                        </div>
                                        <div className="field col-12">
                                            <label htmlFor="priority" className="text-900 font-semibold">
                                                Priority
                                            </label>
                                            <Dropdown value={values?.priority} onChange={handleChange} name="priority" options={PriorityOptions} optionLabel="name" placeholder="" className="w-full " />
                                        </div>
                                        {/* <div className="field col-12">
                                                                                                <label htmlFor="assigned_to" className="text-900 font-semibold">
                                                                                                    Assigned To
                                                                                                </label>
                                                                                                <Dropdown value={values?.assigned_to} name="assigned_to" onChange={handleChange} options={userlist} optionLabel="name" placeholder="" className="w-full " />
                                                                                            </div> */}
                                        {/* <div className="field col-12">
                                                                                                <label htmlFor="description" className="text-900 font-semibold">
                                                                                                    Task Description
                                                                                                </label>
                                                                                                <Dropdown value={values?.task_description} name="task_description" onChange={handleChange} options={taskoptions} optionLabel="name" placeholder="" className="w-full " />
                                                                                            </div> */}
                                    </div>
                                    <div className="grid">
                                        <div className="col-6">
                                            <Button
                                                className="w-full p-button-secondary"
                                                label="Reset"
                                                onClick={() => {
                                                    dispatch(setFolderDetails(null));
                                                    resetForm();
                                                    setFilter(false);
                                                    setPageNo(1);
                                                    setDates(null);
                                                    setCapturedDates(null);
                                                    setGlobalFilterPayload({});
                                                    setVisible(true);
                                                }}
                                                // outlined
                                                // disabled={filter ? false : true}
                                            />
                                        </div>
                                        <div className="col-6">
                                            <Button
                                                type="submit"
                                                className="w-full"
                                                label="Apply"
                                                onClick={() => {
                                                    const isEmpty =
                                                        !values?.file_number?.trim() &&
                                                        (!dates || dates.length === 0) &&
                                                        (!captureddates || captureddates.length === 0) &&
                                                        (!values?.priority || values?.priority === '') &&
                                                        (!values?.watchers || values?.watchers.length === 0) &&
                                                        (!values?.step || values?.step === '') &&
                                                        (!values?.department || values?.department === '');

                                                    if (isEmpty) {
                                                        showError('Please select at least one filter before applying');
                                                        return;
                                                    }
                                                    setVisible(false);
                                                    setFilter(true);
                                                }}
                                            />
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </Dialog>
                </div>
            </div>
        </>
    );
}
function setShowNames(arg0: boolean): void {
    throw new Error('Function not implemented.');
}
function moment(created_at: any) {
    throw new Error('Function not implemented.');
}
