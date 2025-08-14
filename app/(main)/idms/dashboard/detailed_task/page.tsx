'use client';

import convertDateFormat, { ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { commonService } from '@/app/helpers/common.service';
import { getCookie } from '@/app/helpers/cookies';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { useAppDispatch, useAppSelector } from '@/store/page';
import { setTaskDetails } from '@/store/slices/user.slice';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { MultiSelect } from 'primereact/multiselect';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Skeleton } from 'primereact/skeleton';
import { Tag } from 'primereact/tag';
import { Tooltip } from 'primereact/tooltip';
import { classNames } from 'primereact/utils';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { exportExceptionSubmitThunk } from '@/store/slices/exceptionExportSlice';
import { clearFilters } from '@/store/slices/filtersSlice';

interface ExceptionLog {
    taskId: string;
    documentName: string;
    assignedTo: string;
    issue_type: string;
    is_deadline_missed: any;
    status: string;
    timeDelayed: string;
}

const DetailedExceptionLog = () => {
    const [globalFilter, setGlobalFilter] = useState<string>('');
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [exceptionLogData, setexceptionlogdata] = useState<any>([]);
    const [exceptionDateRange, setExceptionDateRange] = useState<any>(null);
    const [visible, setVisible] = useState<boolean>(false);
    const [filter, setFilter] = useState<boolean>(false);
    const [selectedissuetype, setSelectedIssueType] = useState<any>();
    const [isLoading, setIsLoading] = useState<any>();
    const [users, setUsers] = useState<any>();
    const [selecteduser, setSelectedUser] = useState<any>();
    const [startdate, setStartdate] = useState<any>();
    const [enddate, setEnddate] = useState<any>();
    const [isAssigneeTo, setIsAssigneeTo] = useState<boolean>(false);
    const calendarRef = useRef<any>();

    const today = new Date();
    // const dispatch = useDispatch();
    const dispatch = useAppDispatch();
    const router = useRouter();
    const permissions = useAppSelector((state) => state.user.permissions);
    const [backgroundExports, setBackgroundExports] = useState<string[]>([]);
    const reduxExceptionStart = useAppSelector((state) => state.filters.exceptionStartDate);
    const reduxExceptionEnd = useAppSelector((state) => state.filters.exceptionEndDate);
    const reduxType = useAppSelector((state) => state.filters.type);
    const isCompleted = useAppSelector((state) => state.filters.source);

    const checkPermission = (name: string) => {
        return permissions?.some((perm: any) => perm.permission_name === name);
    };
    const userDetails = useAppSelector((state) => state?.user?.userdata);
    const { exceptionStartDate, exceptionEndDate, type } = useSelector((state: any) => state.filters || {});
    useEffect(() => {
        return () => {
            dispatch(clearFilters());
        };
    }, []);
    useEffect(() => {
        if (reduxExceptionStart && reduxExceptionEnd) {
            const start = new Date(reduxExceptionStart);
            const end = new Date(reduxExceptionEnd);
            setExceptionDateRange([start, end]);
        }
    }, [reduxExceptionStart, reduxExceptionEnd]);
    useEffect(() => {
        if (reduxExceptionStart && reduxExceptionEnd) {
            const filter = {
                exception_start_date: reduxExceptionStart,
                exception_end_date: reduxExceptionEnd
            };
            setFilter(true); // apply filter on load
        }
    }, [reduxExceptionStart, reduxExceptionEnd, reduxType, isCompleted]);

    const [searchvalue, setSearchValue] = useState<any>('');
    // const exceptionLogData: ExceptionLog[] = [
    //     { taskId: '#DOC-9876', documentName: 'MV104.pdf', assignedTo: 'Bob Smith', issueType: 'Delayed', deadlineMissed: true, currentStatus: 'To Do', timeDelayed: '5 days' },
    //     { taskId: '#DOC-9875', documentName: 'Form5.pdf', assignedTo: 'Alice Johnson', issueType: 'Upload Error', deadlineMissed: true, currentStatus: 'In Review', timeDelayed: '12 hours' },
    //     { taskId: '#DOC-9874', documentName: 'W9.pdf', assignedTo: 'Charlie Brown', issueType: 'Missing File Number', deadlineMissed: true, currentStatus: 'Unassigned', timeDelayed: '2 days' },
    //     { taskId: '#DOC-9873', documentName: 'Police Report.pdf', assignedTo: 'Diana Prince', issueType: 'Validation Pending', deadlineMissed: false, currentStatus: 'In Review', timeDelayed: '-' },
    //     { taskId: '#DOC-9872', documentName: 'Deposition Report.pdf', assignedTo: 'Eve Adams', issueType: 'Delayed', deadlineMissed: true, currentStatus: 'Completed', timeDelayed: '4 days' },
    //     { taskId: '#DOC-9871', documentName: 'BI Estimate.pdf', assignedTo: 'Alice Johnson', issueType: 'Upload Error', deadlineMissed: true, currentStatus: 'To Do', timeDelayed: '1 day' },
    //     { taskId: '#DOC-9870', documentName: 'EUO.pdf', assignedTo: 'Bob Smith', issueType: 'Missing File Number', deadlineMissed: false, currentStatus: 'In Review', timeDelayed: '-' },
    //     { taskId: '#DOC-9869', documentName: 'Medical Bill - BR187264.pdf', assignedTo: 'Charlie Brown', issueType: 'Overdue', deadlineMissed: true, currentStatus: 'Unassigned', timeDelayed: '3 days' },
    //     { taskId: '#DOC-9868', documentName: 'Legal Compliance Audit.pdf', assignedTo: 'Diana Prince', issueType: 'Delayed', deadlineMissed: false, currentStatus: 'Completed', timeDelayed: '-' },
    //     { taskId: '#DOC-9867', documentName: 'Affidavit.pdf', assignedTo: 'Eve Adams', issueType: 'Content Error', deadlineMissed: true, currentStatus: 'Pending Review', timeDelayed: '18 hours' }
    // ];

    useEffect(() => {
        const ids = selectedissuetype?.map((item: any) => item?.id);
        const hasAny = ['processing_error', 'missing_file_number', 'corrupted_file'].some((errorType) => ids?.includes(errorType));
        if (typeof selectedissuetype === 'undefined') {
            setIsAssigneeTo(true);
        } else {
            setIsAssigneeTo(hasAny);
        }
        // setIsAssigneeTo(hasAny);
    }, [selectedissuetype]);

    const issueTypeBody = (rowData: ExceptionLog) => {
        let severity: any = undefined;
        let customStyle: React.CSSProperties = {
            minWidth: '8rem',
            textAlign: 'center',
            color: '#ffffff'
        };

        switch (rowData.issue_type) {
            case 'delayed':
                severity = 'info';
                break;
            case 'over_due':
            case 'corrupted_file':
                severity = 'danger';
                break;
            case 'processing_error':
                severity = undefined; // We'll use a custom style instead
                customStyle.backgroundColor = '#b01818';
                break;
            case 'missing_file_number':
                severity = 'warning';
                break;
            default:
                severity = 'secondary';
                break;
        }

        return <>{isLoading ? <Skeleton /> : <Tag value={rowData.issue_type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} severity={severity} style={customStyle} />}</>;
    };

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow only digits
        if (/^\d*$/.test(value)) {
            setPageInput(value);
        }
    };
    const onExceptionDateRangeChange = (e: any) => {
        setExceptionDateRange(e.value as Date[] | null);
        const dates: any = e.value;

        if (Array.isArray(dates) && dates.length === 2) {
            const startDateObj = new Date(dates[0]);
            const endDateObj = new Date(dates[1]);
            const formattedStart = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
            setStartdate(formattedStart);
            const formattedEnd = endDateObj.toLocaleDateString('en-CA');
            setEnddate(formattedEnd);
            if (e.value && e.value[0] && e.value[1]) {
                calendarRef.current?.hide?.();
            }
        } else {
            setStartdate(null);
            setEnddate(null);
        }
    };
    const IssueTypeoptions: any = [
        { name: 'Delayed', id: 'delayed' },
        { name: 'Processing Error', id: 'processing_error' },
        { name: 'Missing File Number', id: 'missing_file_number' },
        { name: 'Over Due', id: 'over_due' },
        { name: 'Corrupted File', id: 'corrupted_file' }
    ];
    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchValue(e.target.value);

        // getStatusOptions();
    };
    const fetchExceptionLog = async () => {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder),

            // search_by: 'name',
            search: searchvalue || ''
        }).toString();
        const openExceptionfilter: any = {};
        const additionalFields = {
            start_date: startdate || exceptionStartDate,
            end_date: enddate || exceptionEndDate,
            issue_type: selectedissuetype?.length && selectedissuetype?.map((item: any) => item?.id),

            assigned_to: selecteduser?.id
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openExceptionfilter[key] = value;
            }
        });
        try {
            const response = await commonService?.postServiceWithParams(
                `/dashboard/exception-list`,
                {
                    filter: openExceptionfilter
                },
                queryParams
            );
            if (response?.data) {
                setexceptionlogdata(response?.data?.results);
                setTotalRecords(response?.data?.pagination?.total);
                setVisible(false);
            }
            setIsLoading(false);
        } catch (err) {
            setIsLoading(false);
            setVisible(false);
        }
    };
    useEffect(() => {
        const handler = setTimeout(() => {
            fetchExceptionLog();
        }, 500); // Adjust delay (in ms) as needed

        return () => {
            clearTimeout(handler); // Cleanup to avoid unnecessary calls
        };
    }, [searchvalue]);
    useEffect(() => {
        fetchExceptionLog();
        fetchAccounts();
    }, [filter, dataPerPage, pageNo, sortBy, sortOrder]);
    const exportExceptionSubmit = async (format: any) => {
        // setIsLoading(true);
        setBackgroundExports((prev) => [...prev, format]);
        const openExceptionfilter: any = {};

        const additionalFields = {
            start_date: startdate,
            end_date: enddate,
            issue_type: selectedissuetype?.length && selectedissuetype?.map((item: any) => item?.id),
            assigned_to: selecteduser?.id
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openExceptionfilter[key] = value;
            }
        });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/dashboard/exception-report`; // Correct API endpoint

        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { filter: openExceptionfilter, format: format },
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
            const formattedDate = ExportFilesDateLocale();
            downloadFile(csvResponse.data, `Export Exception Log_${formattedDate}.${format === 'csv' ? `xlsx` : `pdf`}`, format === 'csv' ? 'text/csv' : 'application/pdf');

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');
            // showSuccess(`Exported ${format.toUpperCase()} file successfully`);
            // showSuccess('CSV  downloaded successfully!');
        } catch (err: any) {
            showError('Failed to download files');
        } finally {
            setBackgroundExports((prev) => prev.filter((f) => f !== format));
        }
        // finally {
        //     setIsLoading(false);
        // }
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
    const currentStatusBody = (rowData: ExceptionLog) => {
        let severityColor: any;
        let customStyle: React.CSSProperties = {
            minWidth: '8rem',
            textAlign: 'center',
            color: '#ffffff'
        };
        switch (rowData.status) {
            case 'Todo': //grey
                severityColor = 'secondary';
                break;
            case 'Inprogress': //yellow
                severityColor = 'warning';
                break;
            case 'In Review':
                severityColor = 'info';
                break;
            case 'Unassigned':
                severityColor = undefined; // We'll use a custom style instead
                customStyle.backgroundColor = '#b01818';
                break;
            case 'Completed':
                severityColor = 'success';
                break;
            default:
                severityColor = 'secondary';
        }
        return <> {isLoading ? <Skeleton /> : <Tag value={rowData.status} severity={severityColor as any} style={customStyle} />} </>;
    };

    const deadlineMissedBody = (rowData: ExceptionLog) => {
        return (
            <>
                {isLoading ? (
                    <Skeleton />
                ) : (
                    <>
                        {rowData.is_deadline_missed === 0 ? (
                            <Tag value="No" style={{ minWidth: '3rem', textAlign: 'center', color: '#ffffff', background: '#b01818' }} />
                        ) : (
                            <Tag value="Yes" severity="success" style={{ minWidth: '3rem', textAlign: 'center', color: '#ffffff' }} />
                        )}
                    </>
                )}
            </>
        );
    };
    const actionsBody = (rowData: ExceptionLog) => {
        return <Button icon="pi pi-arrow-right" className="p-button-rounded p-button-text p-button-sm" onClick={() => getExpectionDetailsFromTable(rowData)} />;
    };
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };
    const Exceptiontemplate = (rowData: any) => {
        return <>{isLoading ? <Skeleton /> : rowData?.type === 'document' ? <span>{rowData?.doc_id ? rowData?.doc_id : '-'}</span> : <span>{rowData?.task_id ? rowData?.task_id : '-'}</span>}</>;
    };

    const assignedToTemplate = (rowData: any) => {
        return <>{isLoading ? <Skeleton /> : rowData?.assigned_to || '-'}</>;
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
            const totalPages = Math.ceil(options.totalRecords / options.rows);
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
    const renderFooter1 = () => {
        return (
            <div className="flex align-items-center justify-content-between flex-wrap">
                <Paginator template={template1} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template2} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template3} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            </div>
        );
    };
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
    const footer1 = renderFooter1();
    const sort = (e: any) => {
        setSortBy(e.sortField);

        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
        setPageNo(1);
    };
    const fetchAccounts = async () => {
        setIsLoading(true);
        const params = { per_page: 100 };

        const apiCallPromise = await commonService
            .postServiceWithParams(`/accounts/list`, {}, params)
            .then((res) => {
                const mappedUsers =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        name: item.user_name
                        // account_name: item.account_name
                    })) || [];
                setUsers(mappedUsers);
                setIsLoading(false);
            })
            .catch((error) => {
                // showError(error.message);
                setIsLoading(false);
            });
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
    const RedirectToFileProgress = (id: any) => {
        dispatch(setTaskDetails(id));
        router.push('/idms/file_processing');
        // commonService
        //     .getServices(`/task/${id}`)
        //     .then((res: any) => {
        //         const taskData = res?.data;
        //         dispatch(setTaskDetails(res?.data));
        //         // if (taskData?.assigned_to?.id !== userDetails?.id) {
        //         //     // If the task is not assigned to the current user, redirect to the task list
        //         //     if (checkPermission('view_all_task')) {
        //         //         router.push('/idms/tasks/all_tasks');
        //         //     } else {
        //         //         showError('You do not have permission to view this task.');
        //         //     }
        //         // } else {
        //         //     router.push('/idms/tasks/my_tasks');
        //         // }
        //         router.push('/idms/file_processing');
        //         // set(false);
        //     })
        //     .catch((err) => {
        //         console.error('Error fetching task details:', err);
        //         // setisLoading(false);
        //     });
    };
    const getExpectionDetailsFromTable = (data: any) => {
        if (data?.type === 'task') {
            NotificationRedirect(data?.task);
        } else {
            // router.push('/idms/file_processing');
            RedirectToFileProgress(data?.doc_id);
        }

        // NotificationRedirect();
    };
    return (
        <>
            {/* ----------------------------
                        Third Row: Detailed Exception Log Table
                    ---------------------------- */}
            <div style={{ marginBottom: '10px' }}>
                {' '}
                <Button
                    label="Back to Dashboard"
                    link
                    icon="pi pi-arrow-left"
                    onClick={() => {
                        router.push('/idms/dashboard');
                    }}
                />
            </div>

            <div className="p-mt-5">
                <Card
                    className="p-p-4"
                    style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D1D5DB',
                        boxShadow: 'none'
                    }}
                >
                    <div className="p-d-flex p-jc-between p-ai-center p-mb-3">
                        <h4 style={{ color: '#000000' }}>Detailed Exception Log</h4>
                        <span className="p-input-icon-left">
                            {/* <i className="pi pi-search" style={{ color: '#4B5563' }} />
                            <InputText
                                placeholder="Global Search"
                                value={globalFilter}
                                onChange={(e) => setGlobalFilter(e.currentTarget.value)}
                                style={{
                                    width: '200px',
                                    backgroundColor: '#FFFFFF',
                                    border: '1px solid #D1D5DB',
                                    color: '#000000'
                                }}
                            /> */}
                        </span>
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '0.5rem',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                                marginBottom: '1rem'
                            }}
                        >
                            {/* <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Calendar
                                    selectionMode="range"
                                    value={exceptionDateRange}
                                    onChange={onExceptionDateRangeChange}
                                    dateFormat="m/d/yy"
                                    placeholder="3/1/2024 - 3/10/2024"
                                    readOnlyInput
                                    showIcon
                                    style={{ width: '10rem' }}
                                    maxDate={today}
                                    hideOnDateTimeSelect
                                />
                            </div> */}
                            <span className="p-input-icon-left w-full sm:w-27rem flex-order-1 sm:flex-order-0">
                                <i className="pi pi-search"></i>
                                <InputText value={searchvalue} onChange={onGlobalFilterChange1} placeholder="Search by Exception Id, Document Name, Issue Type" className="w-full max-w-md" />
                            </span>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <Button
                                    label="Export as xlsx"
                                    icon="pi pi-file-excel"
                                    outlined
                                    onClick={() =>
                                        dispatch(
                                            exportExceptionSubmitThunk({
                                                format: 'csv',
                                                startDate: startdate,
                                                endDate: enddate,
                                                selectedIssueType: selectedissuetype,
                                                selectedUser: selecteduser
                                            })
                                        )
                                    }
                                    disabled={isLoading || exceptionLogData?.length < 1}
                                />
                                <Button
                                    label="Export as PDF"
                                    icon="pi pi-file-pdf"
                                    outlined
                                    onClick={() =>
                                        dispatch(
                                            exportExceptionSubmitThunk({
                                                format: 'pdf',
                                                startDate: startdate,
                                                endDate: enddate,
                                                selectedIssueType: selectedissuetype,
                                                selectedUser: selecteduser
                                            })
                                        )
                                    }
                                    disabled={isLoading || exceptionLogData?.length < 1}
                                />

                                {/* <Button label="Export as PDF" icon="pi pi-file-pdf" className="p-button-outlined" onClick={() => exportExceptionSubmit('pdf')} />
                                <Button label="Export as Excel" icon="pi pi-file-excel" className="p-button-outlined" onClick={() => exportExceptionSubmit('csv')} /> */}

                                {/*  <Button label="Export as PDF" icon="pi pi-file-pdf" className="p-button-outlined" onClick={() => exportExceptionSubmit('pdf')} disabled={isLoading || exceptionLogData?.length < 1} />
                                <Button label="Export as Excel" icon="pi pi-file-excel" className="p-button-outlined" onClick={() => exportExceptionSubmit('csv')} disabled={isLoading || exceptionLogData?.length < 1} />*/}
                            </div>
                            {backgroundExports.length > 0 && (
                                <small className="flex align-items-center gap-2 text-primary mt-2">
                                    <i className="pi pi-spin pi-spinner text-sm" /> Exporting: {backgroundExports.join(', ').toUpperCase()}
                                </small>
                            )}
                            <Button
                                icon={filter ? 'pi pi-filter-slash' : 'pi pi-filter'}
                                tooltip="Filter"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                outlined={filter ? false : true}
                                onClick={() => setVisible(true)}
                            />
                        </div>
                    </div>
                    <DataTable
                        value={exceptionLogData}
                        scrollable
                        // paginator
                        rows={5}
                        dataKey="id"
                        rowsPerPageOptions={[5, 10]}
                        tableStyle={{ minWidth: '100%' }}
                        // className="p-datatable-sm p-datatable-responsive p-datatable-gridlines"
                        globalFilter={globalFilter}
                        footer={footer1}
                        // rowHover
                        stripedRows
                        emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No records found</div>}
                        //  selection={props?.selectedProducts}
                        //     onSelectionChange={(e: any) => {
                        //         props.setSelectedProducts(e.value);
                        //     }}
                        onSort={sort}
                        sortField={sortBy}
                        sortOrder={sortOrder === 'ASC' ? 1 : -1}
                    >
                        <Column field="task_id" header="Exception Id" style={{ color: '#4B5563', width: '10%' }} bodyStyle={{ color: '#000000' }} body={Exceptiontemplate} sortable />
                        <Column field="document_name" header="Document Name" style={{ color: '#4B5563', width: '20%' }} bodyStyle={{ color: '#000000' }} body={isLoading && <Skeleton />} sortable />
                        <Column field="assigned_to" header="Assigned To" style={{ color: '#4B5563', width: '10%' }} bodyStyle={{ color: '#000000' }} body={assignedToTemplate} sortable />
                        <Column field="issue_type" header="Issue Type" body={issueTypeBody} style={{ color: '#4B5563', width: '15%' }} bodyStyle={{ color: '#000000' }} sortable />
                        <Column field="is_deadline_missed" header="Deadline Missed" body={deadlineMissedBody} bodyStyle={{ color: '#000000' }} style={{ color: '#4B5563', width: '15%' }} sortable />
                        <Column field="status" header="Current Status" body={currentStatusBody} style={{ color: '#4B5563', width: '15%' }} bodyStyle={{ color: '#000000' }} sortable />
                        <Column field="duration" header="Time Delayed" style={{ color: '#4B5563', width: '15%' }} bodyStyle={{ color: '#000000' }} body={isLoading && <Skeleton />} sortable />
                        <Column header="Actions" body={actionsBody} style={{ width: '5%', textAlign: 'center', color: '#4B5563' }} />
                    </DataTable>
                </Card>
                <Dialog
                    visible={visible}
                    draggable={false}
                    modal
                    header={filterHeaderElement}
                    // footer={footerContent}
                    closeOnEscape={false}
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
                                    <label className="text-900 font-semibold">Exception Date Range </label>

                                    <Calendar
                                        ref={calendarRef}
                                        selectionMode="range"
                                        value={exceptionDateRange}
                                        onChange={onExceptionDateRangeChange}
                                        dateFormat="mm-dd-yy"
                                        placeholder="Enter date range"
                                        readOnlyInput
                                        showIcon
                                        maxDate={today}
                                        hideOnDateTimeSelect
                                        showButtonBar
                                    />
                                </div>

                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Exception Type </label>
                                    <Tooltip target=".header-title" content={`The 'Assigned To' field can be enabled if either 'Delayed', 'Over Due', or both are selected.`} position="right" />
                                    {/* <i className="pi pi-exclamation-circle "></i> */}
                                    <i className="pi pi-info-circle header-title ml-2"></i>
                                    <MultiSelect
                                        value={selectedissuetype}
                                        onChange={(e) => setSelectedIssueType(e.value)}
                                        options={IssueTypeoptions}
                                        optionLabel="name"
                                        placeholder="Select Exception Type"
                                        maxSelectedLabels={1}
                                        className="w-full "
                                        filter
                                    />
                                </div>
                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Assigned to </label>

                                    <Dropdown value={selecteduser} name="department" onChange={(e) => setSelectedUser(e?.value)} options={users} optionLabel="name" placeholder="Select User" className="w-full " showClear disabled={isAssigneeTo} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="grid">
                        <div className="col-6">
                            <Button
                                className="w-full p-button-secondary"
                                label="Reset"
                                onClick={() => {
                                    // resetForm();
                                    setFilter(false);
                                    setPageNo(1);
                                    setStartdate(null);
                                    setEnddate(null);
                                    setExceptionDateRange(null);
                                    setSelectedIssueType(null);
                                    setSelectedUser(null);
                                    dispatch(clearFilters());
                                    // setDates(null);
                                    // setCapturedDates(null);
                                }}
                            />
                        </div>

                        <div className="col-6">
                            <Button
                                type="submit"
                                className="w-full"
                                label="Apply"
                                onClick={() => {
                                    setFilter(true);
                                    fetchExceptionLog();
                                }}
                                // disabled={!exceptionDateRange && !selectedissuetype?.length && !selecteduser}
                                // disabled={isValuesEmpty(values) && !dates && !captureddates}
                            />
                        </div>
                    </div>
                </Dialog>
            </div>
        </>
    );
};

export default DetailedExceptionLog;
