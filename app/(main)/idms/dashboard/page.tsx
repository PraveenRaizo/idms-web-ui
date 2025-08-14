// Dashboard.tsx
'use client';
import React, { useState, FC, useEffect, useRef } from 'react';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Chart } from 'primereact/chart';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import DashboardUser from './DashboardUser';
import Link from 'next/link';
import { commonService } from '@/app/helpers/common.service';
import { useRouter } from 'next/navigation';
import { setCompletedTrue } from '@/store/slices/completion.Slice';
import { useDispatch } from 'react-redux';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useAppSelector } from '@/store/page';
import { Skeleton } from 'primereact/skeleton';
import { DateFormatUtc, ExportFilesDateLocale } from '../../utilities/DateConverter';
import { showError, showWarning } from '@/app/helpers/toast.helpers';
import Loader from '../../utilities/Loader';
import { setTaskDetails } from '@/store/slices/user.slice';
import { Ripple } from 'primereact/ripple';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { classNames } from 'primereact/utils';
import { InputText } from 'primereact/inputtext';
import { setalltaskFilter } from '@/store/slices/filter.slice';
import { getCookie } from '@/app/helpers/cookies';
import axios from 'axios';
import { setFilters } from '@/store/slices/filtersSlice';
import { setFiltersEmail } from '@/store/slices/email.filters.slice';
import { setIsCompleted, setStartDatefilter, setEndDatefilter } from '@/store/slices/dashboard.filter.Slice';
/** ----------------------
 * 1. TYPE DEFINITIONS
 * ----------------------
 */

// 1.1 Top‐row metric card data
interface Metric {
    type: string;
    count: number;
    subtitle: string;
    icon: string; // PrimeIcon class
    linkRouter: string;
}

// 1.2 Department dropdown option
interface DepartmentOption {
    label: string;
    value: string | null;
}

// 1.3 Table row for “Department‐wise Task Status”
interface DepartmentRow {
    department: string;
    total: number;
    completed: number;
    inProgress: number;
    overdue_tasks: number;
    percent: number;
    updated: string; // e.g. '2024-03-10'
}

// 1.4 Exception Report item
interface ExceptionItem {
    title: string;
    status: string;
    document_name: string;
    assigned_to: string;
    date: string; // e.g. '2024-03-08'
}

/** ----------------------
 * 2. MOCK DATA (for demo)
 * ----------------------
 */

const departmentOptions: DepartmentOption[] = [
    { label: 'All Departments', value: null },
    { label: 'CUS', value: 'CUS' },
    { label: 'NF', value: 'NF' },
    { label: 'BI', value: 'BI' },
    { label: 'PD', value: 'PD' },
    { label: 'LT', value: 'LT' },
    { label: 'Subro', value: 'Subro' },
    { label: 'Legal', value: 'Legal' }
];

// const departmentTableData: DepartmentRow[] = [
//     { department: 'CUS', total: 85, completed: 70, inProgress: 10, overdue: 5, percent: 82, updated: '2024-03-10' },
//     { department: 'NF', total: 120, completed: 90, inProgress: 25, overdue: 5, percent: 75, updated: '2024-03-09' },
//     { department: 'BI', total: 60, completed: 55, inProgress: 3, overdue: 2, percent: 92, updated: '2024-03-10' },
//     { department: 'PD', total: 150, completed: 110, inProgress: 30, overdue: 10, percent: 73, updated: '2024-03-08' },
//     { department: 'LT', total: 95, completed: 88, inProgress: 6, overdue: 1, percent: 92, updated: '2024-03-10' },
//     { department: 'Subro', total: 70, completed: 60, inProgress: 8, overdue: 2, percent: 86, updated: '2024-03-07' },
//     { department: 'Legal', total: 50, completed: 45, inProgress: 4, overdue: 1, percent: 90, updated: '2024-03-09' }
// ];

// 2.1 Chart data is simply typed as `any` so TS infers keys/values correctly
const processingChartData: any = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    datasets: [
        {
            label: 'Documents Processed',
            data: [200, 220, 180, 260, 240, 280, 300, 320],
            fill: false,
            tension: 0.4,
            borderColor: '#3F51B5'
        },
        {
            label: 'Documents Uploaded',
            data: [180, 200, 160, 240, 220, 260, 280, 300],
            fill: false,
            tension: 0.4,
            borderColor: '#9E9E9E'
        }
    ]
};

// 2.2 Chart options also typed as `any`
const processingChartOptions: any = {
    scales: {
        y: {
            beginAtZero: true,
            ticks: { stepSize: 40 }
        }
    },
    plugins: {
        legend: {
            position: 'bottom'
        }
    },
    maintainAspectRatio: false
};

// const exceptionItems: ExceptionItem[] = [
//     {
//         title: 'Missed SLA: DOC-2024-001 - MV104.pdf',
//         status: 'Overdue',
//         description: 'Document processing for MV104 overdue by 2 days.',
//         owner: 'Marcia',
//         date: '2024-03-08'
//     },
//     {
//         title: 'Error: TASK-IDM003534',
//         status: 'Needs Review',
//         description: 'Missing File number in expense report submission.',
//         owner: 'Carmen',
//         date: '2024-03-09'
//     },
//     {
//         title: 'Stuck Item: INV-2024-015',
//         status: 'Delayed',
//         description: 'Document stuck in OCR Extraction stage.',
//         owner: 'Unassigned',
//         date: '2024-03-07'
//     },
//     {
//         title: 'Processing Delay: 1008634 - Form 5',
//         status: 'Delayed',
//         description: 'Form 5 document processing delayed by 1 day.',
//         owner: 'Kimberley',
//         date: '2024-03-10'
//     },
//     {
//         title: 'Missed SLA: TASK-LEGAL-T010',
//         status: 'Overdue',
//         description: 'Document review for Claimant ABC overdue by 1 day.',
//         owner: 'Luis',
//         date: '2024-03-09'
//     },
//     {
//         title: 'Error: DOC-2024-002',
//         status: 'Corrupted File',
//         description: 'Corrupted file detected during upload for EUO.',
//         owner: 'Cheryl',
//         date: '2024-03-06'
//     }
// ];

/** ----------------------
 * 3. HELPER COMPONENTS / TEMPLATES
 * ----------------------
 */

/**
 * 3.1 Render Overdue count as a circled number
 */

/**
 * 3.2 Render % Completion
 */
const percentBodyTemplate = (rowData: DepartmentRow): JSX.Element => {
    return <span>{rowData.percent}%</span>;
};

/**
 * 3.3 Map exception status to a PrimeReact Tag severity (string)
 */

type TagSeverity = 'danger' | 'warning' | 'info' | 'success' | undefined;

/**
 * Maps status strings to tag props like label, severity, and style.
 */
const getStatusTagProps = (
    status: string
): {
    label: string;
    style?: React.CSSProperties;
    severity?: TagSeverity;
} => {
    switch (status) {
        case 'over_due':
            return { label: 'Overdue', severity: 'danger' }; // red
        case 'needs_review':
            return { label: 'Needs Review', severity: 'warning' }; // yellow
        case 'delayed':
            return {
                label: 'Delayed',
                style: { backgroundColor: '#4DB6AC', color: 'white' } // teal
            };
        case 'corrupted_file':
            return { label: 'Corrupted File', severity: 'danger' }; // red
        case 'missing_file_number':
            return {
                label: 'Missing File Number',
                style: { backgroundColor: '#F48FB1', color: 'white' } // pink
            };
        case 'processing_error':
            return {
                label: 'Processing Error',
                style: { backgroundColor: '#b01818', color: 'white' } // orange
            };
        default:
            return {
                label: status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), // capitalize fallback
                style: { backgroundColor: '#E0E0E0', color: '#333' } // default gray
            };
    }
};

/**
 * Renders the status <Tag> element with dynamic styling.
 */
const statusTag = (status: string): JSX.Element => {
    const { label, severity, style } = getStatusTagProps(status);
    return (
        <Tag
            value={label}
            severity={severity}
            style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: '10px',
                ...style
            }}
            rounded
        />
    );
};

/** ----------------------
 * 4. MAIN DASHBOARD COMPONENT
 * ----------------------
 */
const Dashboard: FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [expectionReportloading, setExpectionReportloading] = useState<boolean>(true);
    // 4.1 State: department filter (string | null)

    const today = new Date();
    const oneMonthAgo = new Date(today);
    oneMonthAgo.setMonth(today.getMonth() - 1);
    const oneWeekAgo = new Date(today);
    const calendarRef = useRef<any>(null);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");

    oneMonthAgo.setMonth(today.getMonth() - 1);
    const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
    const [userEnable, setUserEnable] = useState<boolean>(false);
    // 4.2 State: date range for main table ([Date, Date] | null)
    // const [dateRange, setDateRange] = useState<Date[] | null>([today, today]);
    const startDateObj = new Date(today);
    const endDateObj = new Date(oneMonthAgo);
    const formattedEnd = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
    const formattedStart = endDateObj.toLocaleDateString('en-CA');
    const [tabledateRange, setTableDateRange] = useState<Date[] | null>([oneMonthAgo, today]);
    const [dateRange, setDateRange] = useState<Date[] | null>([oneMonthAgo, today]);

    const [startDate, setStartDate] = useState<string | null>(formattedStart);

    const [endDate, setEndDate] = useState<string | null>(formattedEnd);
    // 4.3 State: date range for exception report
    const [exceptionDateRange, setExceptionDateRange] = useState<Date[] | null>(null);

    const [cardsData, setCardsData] = useState<any>([]);
    // const [startDate, setStartDate] = useState<string | null>(null);
    // const [endDate, setEndDate] = useState<string | null>(null);

    const [tabelstartDate, setTableStartDate] = useState<any>(formattedStart);
    const [tableendDate, setTableEndDate] = useState<any>(formattedEnd);
    const [chartdata, setChartdata] = useState<any>();
    const [pageNo, setPageNo] = useState<any>(1);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [exporting, setExporting] = useState(false);

    const [dataPerPage, setDataPerPage] = useState<any>(5);
    const [totalRecords, setTotalRecords] = useState<any>(5);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [departmentstatusdata, setDepartmentstatusdata] = useState<any>();
    const [exceptionReport, setExceptionReport] = useState<any>();
    const [divisionlist, setDivisionlist] = useState<any>();
    const userdetail = useAppSelector((state) => state.user.userdata);
    const permissions = useAppSelector((state) => state.user.permissions);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const checkPermission = (name: string) => {
        return permissions?.some((perm: any) => perm.permission_name === name);
    };

    const userDetails = useAppSelector((state) => state?.user?.userdata);
    // Handler for department dropdown change
    const onDepartmentChange = (e: any) => {
        setSelectedDepartment(e.value);
    };
    const router = useRouter();
    const dispatch = useDispatch();
    // Handler for main date‐range calendar change
    const overdueBodyTemplate = (rowData: DepartmentRow): JSX.Element => {
        return (
            <>
                {loading ? (
                    <Skeleton />
                ) : (
                    <div
                        style={{
                            width: '1.6rem',
                            height: '1.6rem',
                            lineHeight: '1.6rem',
                            borderRadius: '50%',
                            border: '1px solid #607D8B',
                            color: '#607D8B',
                            textAlign: 'center',
                            fontWeight: 600
                            // margin: '0 auto'
                        }}
                    >
                        {rowData?.overdue_tasks}
                    </div>
                )}
            </>
        );
    };
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };
    const LastupdatedTemplate = (rowdata: any) => {
        return <div>{loading ? <Skeleton /> : DateFormatUtc(rowdata?.last_updated)}</div>;
    };
    const onDateRangeChange = (e: any) => {
        const dates: Date[] = e.value;
        setDateRange(dates);

        if (Array.isArray(dates) && dates.length === 2 && dates[0] && dates[1]) {
            const formattedStart = dates[0].toLocaleDateString('en-CA');
            const formattedEnd = dates[1].toLocaleDateString('en-CA');
            setStartDate(formattedStart);
            setEndDate(formattedEnd);
        } else {
            setStartDate(null);
            setEndDate(null);
        }
    };

    // const onDateRangeChange = () => {
    //     const today = new Date();
    //     const futureDate = new Date();
    //     futureDate.setDate(today.getDate() + 30);

    //     const formattedStart = today.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
    //     const formattedEnd = futureDate.toLocaleDateString('en-CA');

    //     setDateRange([today, futureDate]);
    //     setStartDate(formattedStart);
    //     setEndDate(formattedEnd);
    // };

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow only digits
        if (/^\d*$/.test(value)) {
            setPageInput(value);
        }
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(pageInput, 10);
            const maxPage = Math.ceil(totalRecords / dataPerPage);

            if (page >= 1 && page <= maxPage) {
                setPageNo(page);
            } else {
                setPageInput(`${pageNo}`); // Reset to current page if invalid
            }
        }
    };
    const onDateRangeChangeDepartmentstatus = (e: any) => {
        setTableDateRange(e.value as Date[] | null);
        const dates: any = e.value;

        if (Array.isArray(dates) && dates.length === 2) {
            const startDateObj = new Date(dates[0]);
            const endDateObj = new Date(dates[1]);
            const formattedStart = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
            setTableStartDate(formattedStart);
            const formattedEnd = endDateObj.toLocaleDateString('en-CA');
            setTableEndDate(formattedEnd);
            if (e.value && e.value[0] && e.value[1]) {
                calendarRef.current?.hide?.();
            }
        } else {
            setTableStartDate(null);
            setTableEndDate(null);
        }
    };
    const onDateRangeSelect = (e: any) => {
        const dates = e.value;
        if (Array.isArray(dates) && dates.length === 2) {
            calendarRef.current?.hide();
        }
    };

    // Handler for exception date‐range calendar change
    const onExceptionDateRangeChange = (e: any) => {
        setExceptionDateRange(e.value as Date[] | null);
    };
    useEffect(() => {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);

        const formattedStart = thirtyDaysAgo.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
        const formattedEnd = today.toLocaleDateString('en-CA');

        setStartDate(formattedStart);
        setEndDate(formattedEnd);

        getDivisionList();
        fetchDepartmentwisestatus();
    }, []);
    useEffect(() => {
        fetchDepartmentwisestatus();
    }, [selectedDepartment, sortBy, sortOrder, pageNo, dataPerPage]);
    useEffect(() => {
        if ((tabelstartDate && tableendDate !== '1970-01-01') || (tabelstartDate === null && tableendDate === null)) {
            fetchDepartmentwisestatus();
        }
    }, [tabelstartDate, tableendDate]);
    useEffect(() => {
        if (startDate && endDate !== '1970-01-01') {
            getCardsData();
            getChartData();
            fetchExceptionReport();
        }
    }, [startDate, endDate]);

    const fetchExceptionReport = async () => {
        setLoading(true);
        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: '10',

            sort_by: String(sortBy),
            sort_order: String(sortOrder)

            // search_by: 'name',
            // search: searchValue || ''
        }).toString();
        try {
            const response = await commonService.postServiceWithParams(
                `/dashboard/exception-list`,
                {
                    filter: {
                        start_date: startDate,
                        end_date: endDate
                    }
                },
                queryParams
            );
            if (response) {
                setExceptionReport(response?.data?.results);
            }
            setExpectionReportloading(false);
        } catch (err) {}
    };
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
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
                            setDataPerPage(e.value);
                            setPageNo(1);
                        }}
                    />
                </div>
            );
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            // const totalPages = Math.ceil(options.totalRecords / options.rows);
            const totalPages = Math.max(1, Math.ceil(options.totalRecords / options.rows));

            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords} Records | Page {options.currentPage} of {totalPages}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={pageInput} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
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

    const DateFormatLocal = (data: any) => {
        const date = new Date(data);

        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');

        const timePart = `${hours}:${minutes}:${seconds}`;
        const datePart = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;

        return timePart === '00:00:00' ? datePart : `${datePart} ${timePart}`;
    };

    const handleViewAllTasks = () => {
        if (tabledateRange && tabledateRange[0]) {
            console.log(DateFormatLocal(tabledateRange[0]), 'tabledateRange');
        } else {
            console.log('tabledateRange is null or undefined');
        }
        console.log(tabledateRange, 'tabledateRange');
        dispatch(
            setalltaskFilter({
                department: selectedDepartment,
                startDate: tabledateRange && tabledateRange[0] ? DateFormatLocal(tabledateRange[0]) : null,
                endDate: tabledateRange && tabledateRange[1] ? DateFormatLocal(tabledateRange[1]) : null
            })
        );
        router.push('/idms/tasks/all_tasks?from=dashboard');
    };

    const renderFooter1 = () => {
        return (
            <div className="flex align-items-center justify-content-between flex-wrap">
                <Paginator template={template1} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template2} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template3} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            </div>
        );
    };
    const actionBodyTemplate = (rowData: any) => {
        return (
            <div style={{ display: 'flex', gap: '1rem' }}>
                <div></div>
                <div className="cursor-pointer">
                    <i
                        className="pi pi-eye"
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent row selection when clicking the icon
                            // showDialog('View Task', false); // Your existing logic for showing the dialog
                            const query = new URLSearchParams({
                                id: rowData?.division_id,
                                start_date: tabelstartDate,
                                end_date: tableendDate
                            }).toString();

                            router.push(`/idms/dashboard/step-wise?${query}`);
                            // router.push(`/idms/dashboard/step-wise?id=${rowData?.division_id}?start_date=${tabelstartDate}&end_date=${tableendDate}`);
                        }}
                    ></i>
                </div>
            </div>
        );
    };
    const subtitle: any = {
        document_under_process: 'Mail Documents currently under process',
        mail_document_under_process: 'E-mail Documents currently under process',
        total_exceptions: 'Documents under exception',
        pending_tasks: 'Awaiting Actions',
        unassigned_tasks: 'Needs immediate assignment'
    };

    const iconMap: any = {
        document_under_process: 'pi pi-exclamation-triangle',
        mail_document_under_process: 'pi pi-exclamation-triangle',
        total_exceptions: 'pi pi-hourglass',
        pending_tasks: 'pi pi-clock',
        unassigned_tasks: 'pi pi-ban'
    };
    const linkRouter: any = {
        document_under_process: '/idms/file_processing?from=dashboard',
        mail_document_under_process: '/idms/file_processing_mail?from=dashboard',
        total_exceptions: '/idms/dashboard/detailed_task',

        pending_tasks: '/idms/tasks/all_tasks',
        unassigned_tasks: '/idms/tasks/all_tasks'
    };

    const NotificationRedirect = (id: any) => {
        commonService
            .getServices(`/task/${id}`)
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
                } else {
                    router.push('/idms/tasks/my_tasks');
                }
                // set(false);
            })
            .catch((err) => {
                console.error('Error fetching task details:', err);
                // setisLoading(false);
            });
    };
    const getDivisionList = async () => {
        setLoading(true);

        // const body = {
        //     department: department.id,
        //     folder_type: folderType?.id
        // };

        commonService
            .postServiceWithParams(`/division/list`, {}, { per_page: 100 })
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.division_name,
                        id: item?.id
                    };
                });

                setDivisionlist(result);
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
        // await Promise.all([awaitPromise, delay(500)]);
    };
    const fetchDepartmentwisestatus = async () => {
        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder)

            // search_by: 'name',
            // search: searchValue || ''
        }).toString();
        try {
            const response = await commonService.postServiceWithParams(
                `/dashboard/department-wise-task-status`,
                {
                    filter: {
                        division: selectedDepartment?.id,

                        start_date: tabelstartDate,

                        end_date: tableendDate
                    }
                },
                queryParams
            );
            if (response) {
                setDepartmentstatusdata(response?.data?.results);
                setTotalRecords(response?.data?.pagination?.total);
            }
        } catch (err) {}
    };
    const getCardsData = async () => {
        try {
            const response = await commonService.postService('/dashboard/document-status', {
                start_date: startDate,
                end_date: endDate
            });

            const mergedData = response?.data?.map((item: any) => ({
                ...item,
                icon: iconMap[item.type] || '',
                subtitle: subtitle[item.type] || '',
                linkRoute: linkRouter[item.type] || ''
            }));
            setCardsData(mergedData); // <-- use mergedData instead of raw response
        } catch (error: any) {
            console.error('Error fetching cards data:', error);
        }
    };
    const getChartData = async () => {
        setLoading(true);
        try {
            const response = await commonService.postService('/dashboard/document-stats', {
                start_date: startDate,
                end_date: endDate
            });

            // const mergedData = response?.data?.map((item: any) => ({
            //     ...item,
            //     icon: iconMap[item.type] || '',
            //     subtitle: subtitle[item.type] || '',
            //     linkRoute: linkRouter[item.type] || ''
            // }));
            // setCardsData(mergedData); // <-- use mergedData instead of raw response
            const labels = response?.data?.documentsProcessed.map((item: any) => item.label); // years
            const processedData = response?.data?.documentsProcessed.map((item: any) => parseInt(item.value));
            const uploadedData = response?.data?.documentsUploaded.map((item: any) => parseInt(item.value));
            const mailDocumentsProcessed = response?.data?.mailDocumentsProcessed.map((item: any) => parseInt(item.value));
            const mailDocumentsUploaded = response?.data?.mailDocumentsUploaded.map((item: any) => parseInt(item.value));

            const processingChartData = {
                labels,
                datasets: [
                    {
                        label: 'Mail Documents Processed',
                        data: processedData,
                        fill: false,
                        tension: 0.4,
                        borderColor: '#3F51B5'
                    },
                    {
                        label: 'Mail Documents Uploaded',
                        data: uploadedData,
                        fill: false,
                        tension: 0.4,
                        borderColor: '#9E9E9E'
                    },
                    {
                        label: 'E-Mail Documents Processed',
                        data: mailDocumentsProcessed,
                        fill: false,
                        tension: 0.4,
                        borderColor: '#008B8B'
                    },
                    {
                        label: 'E-Mail Documents Uploaded',
                        data: mailDocumentsUploaded,
                        fill: false,
                        tension: 0.4,
                        borderColor: '#9370DB'
                    }
                ]
            };
            setChartdata(processingChartData);
            setLoading(false);
        } catch (error: any) {
            setLoading(false);

            console.error('Error fetching cards data:', error);
        }
    };

    // const getChartData = async () => {
    //     setLoading(true);
    //     try {
    //         const response = await commonService.postService('/dashboard/document-stats', {
    //             start_date: startDate,
    //             end_date: endDate
    //         });

    //         // const mergedData = response?.data?.map((item: any) => ({
    //         //     ...item,
    //         //     icon: iconMap[item.type] || '',
    //         //     subtitle: subtitle[item.type] || '',
    //         //     linkRoute: linkRouter[item.type] || ''
    //         // }));
    //         // setCardsData(mergedData); // <-- use mergedData instead of raw response
    //         const labels = response?.data?.documentsProcessed.map((item: any) => item.label); // years
    //         const processedData = response?.data?.documentsProcessed.map((item: any) => parseInt(item.value));
    //         const uploadedData = response?.data?.documentsUploaded.map((item: any) => parseInt(item.value));

    //         const processingChartData = {
    //             labels,
    //             datasets: [
    //                 {
    //                     label: 'Documents Processed',
    //                     data: processedData,
    //                     fill: false,
    //                     tension: 0.4,
    //                     borderColor: '#3F51B5'
    //                 },
    //                 {
    //                     label: 'Documents Uploaded',
    //                     data: uploadedData,
    //                     fill: false,
    //                     tension: 0.4,
    //                     borderColor: '#9E9E9E'
    //                 }
    //             ]
    //         };
    //         setChartdata(processingChartData);
    //         setLoading(false);
    //     } catch (error: any) {
    //         setLoading(false);

    //         console.error('Error fetching cards data:', error);
    //     }
    // };

    //     async function exportDashboardPDF(url: any, pdfPath: any) {
    //     const browser = await puppeteer.launch();
    //     const page = await browser.newPage();
    //     await page.goto(url, { waitUntil: 'networkidle0' }); // Waits for all resources

    //     await page.pdf({
    //         path: pdfPath,
    //         format: 'A4',
    //         printBackground: true, // Ensures all backgrounds, shadows, outlines are included
    //         margin: { top: 0, right: 0, bottom: 0, left: 0 }
    //     });

    //     await browser.close();
    // }
    const handleExportDashboardSSAsPDF = async () => {
        // setLoading(true);
        setExporting(true);

        // Try both IDs in order of priority
        const element = document.getElementById('dashboard-content-admin');

        if (!element) {
            console.warn('No dashboard element found to export');
            // setLoading(false);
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
    const getExpectionDetailsFromCards = (cardDetails: any) => {
        if (cardDetails?.type === 'task') {
            NotificationRedirect(cardDetails?.task);
        } else {
            router.push('/idms/file_processing');
        }

        // NotificationRedirect();
    };

    function capitalizeWords(str: any) {
        if (!str) return '';
        return str
            .toLowerCase()
            .split(' ')
            .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
    const isLoading = cardsData?.length === 0; // or a separate loading state

    return (
        <div>
            {loading && <Loader />}
            {exporting && <Loader />}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                {' '}
                {checkPermission('dashboard_admin') && (
                    <Button style={{ marginBottom: '1rem' }} onClick={() => setUserEnable((prev) => !prev)}>
                        Switch to {userEnable ? 'Admin' : 'User'}
                    </Button>
                )}
            </div>
            {!userEnable && checkPermission('dashboard_admin') ? (
                <div id="dashboard-content-admin" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', height: '82vh', overflowY: 'auto' }}>
                    {/** ────────────────────────────────────────────────────────── */}
                    {/** 1) HEADER: Welcome + Main DateRange Picker            */}
                    {/** ────────────────────────────────────────────────────────── */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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

                            <p style={{ margin: '0.25rem 0', color: '#555' }}>Overview of your department document management status.</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {/* <i className="pi pi-calendar" style={{ fontSize: '1.2rem', color: '#555' }} /> */}
                            <Calendar selectionMode="range" value={dateRange} onChange={onDateRangeChange} dateFormat="mm-dd-yy" placeholder="3/1/2024 - 3/10/2024" readOnlyInput style={{ width: '15.5rem' }} maxDate={today} showIcon />
                            {/* <Button label="Export" icon="pi pi-share-alt" className="p-button-outlined p-button-rounded" style={{ borderColor: '#6B7280', color: '#000000', backgroundColor: '#FFFFFF' }} onClick={handleExportDashboardSSAsPDF} /> */}
                            <Button type="button" outlined label="Export as pdf" icon="pi pi-upload" onClick={handleExportDashboardSSAsPDF} />
                        </div>
                    </div>

                    {/** ────────────────────────────────────────────────────────── */}
                    {/** 2) FOUR METRIC CARDS                                 */}
                    {/** ────────────────────────────────────────────────────────── */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        {isLoading
                            ? Array.from({ length: 5 }).map((_, index) => (
                                  <div key={index} style={{ flex: '1 1 calc(20% - 1rem)', minWidth: '12rem' }}>
                                      <Card
                                          style={{
                                              borderRadius: '6px',
                                              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                              height: '100%'
                                          }}
                                      >
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                              <Skeleton width="70%" height="1.5rem" />
                                              <Skeleton shape="circle" size="1.5rem" />
                                          </div>
                                          <div style={{ marginTop: '1rem' }}>
                                              <Skeleton width="100%" height="2rem" />
                                              <Skeleton width="60%" height="1rem" style={{ marginTop: '0.5rem' }} />
                                          </div>
                                      </Card>
                                  </div>
                              ))
                            : cardsData?.map((m: any) => (
                                  <div
                                      key={m.type}
                                      onClick={() => {
                                          if (m?.count === '0') return;
                                          setLoading(true);
                                          router.push(m.linkRoute);
                                          if (m.linkRoute === '/idms/file_processing?from=dashboard') {
                                              dispatch(setIsCompleted(false));
                                              dispatch(setStartDatefilter(formattedStart));
                                              dispatch(setEndDatefilter(formattedEnd));
                                              //   dispatch(startDate())
                                              //   dispatch(setCompletedTrue());
                                              //   dispatch(
                                              //       setFilters({
                                              //           startDate,
                                              //           endDate,
                                              //           type: m.type,
                                              //           source: 'CARD'
                                              //       })
                                              //   );
                                          }
                                          if (m.linkRoute === '/idms/file_processing_mail?from=dashboard') {
                                              dispatch(setIsCompleted(false));
                                              dispatch(setStartDatefilter(formattedStart));
                                              dispatch(setEndDatefilter(formattedEnd));
                                              //   dispatch(setCompletedTrue());
                                              //   dispatch(
                                              //       setFiltersEmail({
                                              //           startDateEmail: startDate,
                                              //           endDateEmail: endDate,
                                              //           type: m.type,
                                              //           source: 'CARD'
                                              //       })
                                              //   );
                                          }
                                          if (m.linkRoute === '/idms/dashboard/detailed_task') {
                                              dispatch(
                                                  setFilters({
                                                      type: m.type,
                                                      source: 'CARD',
                                                      exceptionStartDate: formattedStart,
                                                      exceptionEndDate: formattedEnd
                                                  })
                                              );
                                          }

                                          //   else if (m.subtitle === 'Awaiting Actions') {
                                          //       router.push(`/idms/tasks/all_tasks?tab=${encodeURIComponent(1)}`);
                                          //   }
                                      }}
                                      style={{ flex: '1 1 calc(20% - 1rem)', minWidth: '12rem', cursor: 'pointer' }}
                                  >
                                      <Card
                                          title={
                                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '48px' }}>
                                                  <span style={{ fontWeight: 600 }}>
                                                      {m.type
                                                          .split('_')
                                                          .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
                                                          .join(' ')}
                                                  </span>
                                                  <i className={m.icon} style={{ fontSize: '1rem', color: '#555' }} />
                                              </div>
                                          }
                                          style={{
                                              borderRadius: '6px',
                                              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                              height: '100%',
                                              border: '1px solid #c6c6cbff',
                                              cursor: m?.count === '0' ? 'default' : 'pointer'

                                              // boxSizing: 'border-box',
                                          }}
                                      >
                                          <div>
                                              <div style={{ fontSize: '2rem', fontWeight: 700 }}>{m.count}</div>
                                              <div style={{ color: '#666', marginTop: '0.5rem' }}>{m.subtitle}</div>
                                          </div>
                                      </Card>
                                  </div>
                              ))}
                    </div>

                    {/** 4) BOTTOM ROW: LEFT = CHART, RIGHT = EXCEPTION REPORT    */}
                    {/** ────────────────────────────────────────────────────────── */}
                    {/* 1. Document Processing Activity (full width) */}
                    <div style={{ marginBottom: '1rem' }}>
                        <Card title="Document Processing Activity" style={{ borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', width: '100%' }}>
                            {!chartdata ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    <Skeleton width="100%" height="250px"></Skeleton>
                                    <Skeleton width="100%" height="2rem"></Skeleton>
                                </div>
                            ) : (
                                <div style={{ position: 'relative', width: '100%', height: '300px' }}>
                                    <Chart type="line" data={chartdata} options={processingChartOptions} style={{ width: '100%', height: '100%' }} />
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* 2. Exception Report (3 cards per row, 2 rows) */}
                    <div>
                        <Card
                            title="Exception Report"
                            style={{
                                borderRadius: '6px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                width: '100%'
                            }}
                        >
                            {/* {(exceptionReport || []).length === 0 ? (
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: '1rem',
                                        justifyContent: 'center',
                                        padding: '2rem'
                                    }}
                                >
                                    <Skeleton width="100px" height="100px" borderRadius="8px" />
                                    <Skeleton width="100px" height="100px" borderRadius="8px" />
                                    <Skeleton width="100px" height="100px" borderRadius="8px" />
                                </div> */}
                            {loading ? (
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: '1rem',
                                        justifyContent: 'center',
                                        padding: '2rem'
                                    }}
                                >
                                    <Skeleton width="300px" height="130px" borderRadius="8px" />
                                    <Skeleton width="300px" height="130px" borderRadius="8px" />
                                    <Skeleton width="300px" height="130px" borderRadius="8px" />
                                    <Skeleton width="300px" height="130px" borderRadius="8px" />
                                </div>
                            ) : exceptionReport?.length === 0 ? (
                                <div className="flex flex-column align-items-center justify-content-center text-center flex-grow-1 my-75" style={{ marginTop: '25px' }}>
                                    <h5 className="text-900 mb-2">No Records Found</h5>
                                </div>
                            ) : (
                                <>
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '1rem',
                                            marginTop: '1rem'
                                        }}
                                    >
                                        {(exceptionReport || []).slice(0, 8).map((ex: any, idx: number) => (
                                            <div
                                                key={idx}
                                                style={{
                                                    flex: '1 1 calc(33.333% - 1rem)',
                                                    minWidth: '250px',
                                                    maxWidth: '330px',
                                                    display: 'flex',
                                                    paddingLeft: '5px'
                                                }}
                                            >
                                                <Card
                                                    style={{
                                                        cursor: 'pointer',
                                                        border: '1px solid #CFD8DC',
                                                        borderRadius: '6px',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                        width: '100%'
                                                    }}
                                                    onClick={() => getExpectionDetailsFromCards(ex)}
                                                >
                                                    {/* Header - Title and Status */}
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'start',
                                                            gap: '0.5rem',
                                                            flexWrap: 'wrap'
                                                        }}
                                                    >
                                                        <span
                                                            title={ex?.type === 'task' ? `${ex?.task_name || 'N/A'}: ${ex?.document_name}` : ex?.document_name}
                                                            style={{
                                                                fontWeight: 600,
                                                                overflow: 'hidden',
                                                                whiteSpace: 'nowrap',
                                                                textOverflow: 'ellipsis',
                                                                flex: 1,
                                                                minWidth: 0
                                                            }}
                                                        >
                                                            {ex?.type === 'task' ? `${ex?.task_name ? ex?.task_name : 'N/A'}: ${ex?.document_name}` : ex?.document_name}
                                                        </span>
                                                        {statusTag(ex.issue_type)}
                                                    </div>

                                                    {/* Description */}
                                                    <div
                                                        title={ex?.description?.replace(/<[^>]+>/g, '')}
                                                        style={{
                                                            margin: '0.25rem 0',
                                                            marginTop: '0.75rem',
                                                            color: '#555',
                                                            fontSize: '0.9rem',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                        dangerouslySetInnerHTML={{ __html: ex?.description }}
                                                    />

                                                    {/* Footer - Assigned and Date */}
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            color: '#777',
                                                            fontSize: '0.85rem'
                                                        }}
                                                    >
                                                        <i className="pi pi-user" style={{ fontSize: '1rem', marginRight: '0.25rem' }} />
                                                        <span style={{ marginRight: '0.5rem' }}>{ex?.assigned_to || '-'}</span>•
                                                        <span style={{ marginLeft: '0.5rem' }}>
                                                            {ex.created_at
                                                                ? new Date(ex.created_at)
                                                                      .toLocaleDateString('en-US', {
                                                                          month: '2-digit',
                                                                          day: '2-digit',
                                                                          year: 'numeric'
                                                                      })
                                                                      .replace(/\//g, '-')
                                                                : '-'}
                                                        </span>
                                                    </div>
                                                </Card>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}

                            {(exceptionReport || []).length !== 0 && (
                                <>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'flex-end',
                                            alignItems: 'center',
                                            marginTop: '1rem',
                                            fontSize: '0.9rem',
                                            color: '#555'
                                        }}
                                    >
                                        <Link href="/idms/dashboard/detailed_task">
                                            <div style={{ cursor: 'pointer', color: '#3F51B5', fontWeight: 600, display: 'flex', gap: 4, alignItems: 'center' }}>
                                                <div> View Detailed Report</div>
                                                <div>
                                                    <i className="pi pi-arrow-right"></i>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                </>
                            )}
                        </Card>
                    </div>

                    {/** ────────────────────────────────────────────────────────── */}
                    {/** 3) DEPARTMENT‐WISE TASK STATUS SECTION                */}
                    {/** ────────────────────────────────────────────────────────── */}
                    <Card style={{ borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                            {/* Heading */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ margin: '0 0 1rem 0', fontWeight: 600 }}>Department‐wise Task Status</h2>
                            </div>

                            {/* Filters Row */}
                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                {/* Department Dropdown */}
                                <div style={{ margin: '1rem' }}>
                                    <Dropdown value={selectedDepartment} options={divisionlist} onChange={onDepartmentChange} optionLabel="name" placeholder="Department" filter style={{ width: '16rem' }} />
                                </div>

                                {/* Date Range Calendar */}
                                <div style={{ margin: '1rem' }}>
                                    <Calendar
                                        ref={calendarRef}
                                        selectionMode="range"
                                        value={tabledateRange}
                                        onChange={onDateRangeChangeDepartmentstatus}
                                        dateFormat="mm-dd-yy"
                                        placeholder="Select Date range"
                                        readOnlyInput
                                        showIcon
                                        showButtonBar
                                        maxDate={today}
                                        hideOnDateTimeSelect
                                        style={{ width: '16rem' }}
                                    />
                                </div>

                                {/* Reset Button */}

                                <div style={{ margin: '1rem' }}>
                                    <Button
                                        outlined
                                        label="Reset"
                                        onClick={() => {
                                            setTableStartDate(null);
                                            setTableEndDate(null);
                                            setSelectedDepartment(null);
                                            setTableDateRange(null);
                                        }}
                                        disabled={(tabelstartDate && tableendDate === '1970-01-01') || !selectedDepartment}
                                    />
                                </div>

                                {/* Optional Status Button (Uncomment if needed) */}
                                {/*
        <div style={{ margin: '1rem' }}>
            <Button
                label="Status"
                icon="pi pi-filter"
                className="p-button-outlined"
                style={{ width: '8rem' }}
            />
        </div>
        */}
                            </div>
                        </div>

                        {/** ← Note: No generic on DataTable. TS infers it from departmentTableData. */}

                        <DataTable
                            value={departmentstatusdata} // departmentTableData has type DepartmentRow[]
                            emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No records found</div>}
                            footer={renderFooter1}
                            onSort={sort}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                        >
                            <Column field="division_name" header="Department" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />
                            <Column field="total_tasks" header="Total Tasks" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />
                            <Column field="in_progress_tasks" header="In Progress" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />
                            <Column field="completed_tasks" header="Completed" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />

                            <Column field="overdue_tasks" header="Overdue Tasks" body={overdueBodyTemplate} style={{ textAlign: 'left' }} sortable />
                            {/* <Column field="last_updated" header="Last Updated" body={LastupdatedTemplate} style={{ textAlign: 'left' }} sortable /> */}
                            <Column field="actions" header="Actions" body={actionBodyTemplate} />
                        </DataTable>

                        {/** Footer: “Showing 1 to 7 of 7 entries” + “View All Tasks →” */}
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: '1rem',
                                fontSize: '0.9rem',
                                color: '#555'
                            }}
                        >
                            {/* <span>Showing 1 to 7 of 7 entries</span> */}
                            <span></span>
                            {/* <Link href="/idms/tasks/all_tasks"  onClick={() => {
    // Build filter query
    const query = {
      department: selectedDepartment?.id,
      startDate: tabelstartDate,
      endDate: tableendDate,
    };
    const queryString = Object.entries(query)
      .filter(([_, v]) => v)
      .map(([k, v]) => `${k}=${v}`)
      .join("&");
    router.push(`/idms/tasks/all_tasks?${queryString}`);
}}>
                                <div style={{ cursor: 'pointer', color: '#3F51B5', fontWeight: 600, display: 'flex', gap: 4 }}>
                                    <div> View All Tasks</div>{' '}
                                    <div>
                                        <i className="pi pi-arrow-right"></i>
                                    </div>
                                </div>
                            </Link> */}
                            {(departmentstatusdata || []).length !== 0 && (
                                <>
                                    {' '}
                                    <div
                                        onClick={() => {
                                            handleViewAllTasks();
                                        }}
                                        style={{ cursor: 'pointer', color: '#3F51B5', fontWeight: 600, display: 'flex', gap: 4 }}
                                    >
                                        <div>View All Tasks</div>
                                        <div>
                                            <i className="pi pi-arrow-right"></i>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </Card>
                </div>
            ) : (
                <>
                    <DashboardUser />
                </>
            )}
        </div>
        // <div
        //     className="flex justify-content-center align-items-center"
        //     style={{
        //         height: '80vh'
        //     }}
        // >
        //     {/* <img src="/demo/images/documents/coming-soon_5229336.png" alt="Coming Soon" /> */}
        //     <h2>COMING SOON!</h2>
        // </div>
    );
};

export default Dashboard;
