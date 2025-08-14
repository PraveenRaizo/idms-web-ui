'use client';
import { DataTable, DataTableExpandedRows, DataTableFilterMeta } from 'primereact/datatable';
import React, { useEffect, useRef, useState } from 'react';
import type { Demo } from '@/types';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Column } from 'primereact/column';
import { classNames } from 'primereact/utils';
import { TaskData, TaskHistoryData, TaskHistoryPopupData } from '../../../../../demo/service/TaskService';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { Nullable } from 'primereact/ts-helpers';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox, CheckboxChangeEvent } from 'primereact/checkbox';
import { commonService } from '@/app/helpers/common.service';
import Subtable from './Subtable';
import useForm from '@/app/hooks/useForm';
import { TaskhistoryFilterValidation } from '@/app/hooks/validateRules';
import Loader from '@/app/(main)/utilities/Loader';
import { debounce } from '@/app/helpers/debounce';
import { getCookie } from '@/app/helpers/cookies';
import axios from 'axios';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { useAppSelector } from '@/store/page';

import { useDispatch } from 'react-redux';
import { setDocumentData } from '@/store/slices/task.history.slice';
import { useRouter } from 'next/navigation';

import convertDateFormat, { DateFormatUtc, ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { convertOnlyDateFormat } from '@/app/(main)/utilities/DateConverter';
import { start } from 'repl';
import { set } from 'date-fns';

interface Category {
    name: string;
    id: number;
}

interface City {
    name: string;
    code: string;
}

const TaskHistory = () => {
    const [visible, setVisible] = useState<boolean>(false);
    const [showpopup, setShowPopup] = useState<boolean>(false);
    const dispatch = useDispatch();
    const [columnViewVisible, setColumnViewVisible] = useState<boolean>(false);
    const [searchvalue, setSearchValue] = useState<any>('');

    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [rowdata, setRowdata] = useState<any>();

    const [departmentoptions, setDepartmentOptions] = useState<any>();
    const [globalFilterValue1, setGlobalFilterValue1] = useState<string>('');
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({ global: { value: '', matchMode: 'contains' } });
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [tabledata, setTabledata] = useState<any>();
    const [userlist, setUserlist] = useState<any>();

    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [hideFile, setHideFile] = useState<boolean>(false);
    const [filter, setFilter] = useState<boolean>(false);
    const [filterdata, setFilterData] = useState<any>();
    const [loading, setLoading] = useState<boolean>(false);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [assignBySearch, setAssignBySearch] = useState('');
    const router = useRouter();
    const [dates, setDates] = useState<any>(null);
    const [captureddates, setCapturedDates] = useState<any>(null);
    const [statusList, setStatusList] = useState<any>([]);
    const [status, setStatus] = useState<string>();
    const [aPICallCancel, setAPICallCancel] = useState<boolean>(true);

    const calendarRef = useRef<any>(null);
    const capturedCalendarRef = useRef<any>(null);

    const warningShownRef = useRef(false);

    const checkPermissionhandler = (permission: any) => {
        if (!permission('view_task_history') && !warningShownRef.current) {
            warningShownRef.current = true; // Set flag so it won't trigger again
            showWarning('You do not have permission to view task history. Please contact your administrator');
            router.push('/idms/dashboard');
        }
    };

    // useEffect(() => {
    //     if (checkPagePermission === false) {
    //         showWarning('You do not have permission to view task history. Please contact your administrator');
    //         router.push('/idms/dashboard');
    //     }
    // }, [checkPagePermission]);

    // const categories = [
    //     { id: 1, name: 'Task ID', fieldname: 'task_id', field: 'task.task_id' },
    //     { id: 2, name: 'Task Name', fieldname: 'task_name', field: 'task_master.task_name' },
    //     { id: 3, name: 'Date Initiated', fieldname: 'date_initiated', field: 'date_initiated' },
    //     { id: 4, name: 'Assigned To', fieldname: 'assigned_to', field: 'assigned_to.account_name' },
    //     { id: 5, name: 'Step', fieldname: 'step', field: 'step.step_name' },
    //     { id: 6, name: 'Document Date Captured', fieldname: 'document_date_captured', field: 'document_date_captured' },
    //     { id: 7, name: 'Document Name', fieldname: 'document_name', field: 'document_name' },
    //     { id: 8, name: 'Document Type', fieldname: 'document_type', field: 'document_type' },
    //     { id: 9, name: 'Document Description', fieldname: 'document_description', field: 'folder.folder_properties.document_type' },
    //     { id: 10, name: 'Modified Date', fieldname: 'modified_date', field: 'modified_date' },
    //     { id: 11, name: 'Flow', fieldname: 'department', field: 'department' },
    //     { id: 12, name: 'File Number', fieldname: 'file_number', field: 'file_number' },
    //     { id: 13, name: 'Folder Name', fieldname: 'folder_name', field: 'folder_name' },
    //     { id: 14, name: 'Task Description', fieldname: 'task_description', field: 'task_master.task_description' },
    //     { id: 15, name: 'Folder Type', fieldname: 'folder_type', field: 'folder_type' },
    //     { id: 16, name: 'Folder Description', fieldname: 'folder_description', field: 'folder.parent.folder_properties.folder_description' },
    //     { id: 17, name: 'Created By', fieldname: 'created_by', field: 'created_by.user_name' }
    // ];

    const categories = [
        { id: 1, name: 'Task ID', fieldname: 'task_id', field: 'task.task_id' },
        { id: 2, name: 'Flow', fieldname: 'department', field: 'department' },
        { id: 3, name: 'File Number', fieldname: 'file_number', field: 'file_number' },
        { id: 4, name: 'Task Name', fieldname: 'task_name', field: 'task_master.task_name' },
        { id: 5, name: 'Task Description', fieldname: 'task_description', field: 'task_master.task_description' },
        { id: 6, name: 'Date Initiated', fieldname: 'date_initiated', field: 'date_initiated' },
        { id: 7, name: 'Assigned To', fieldname: 'assigned_to', field: 'assigned_to.account_name' },
        { id: 8, name: 'Step', fieldname: 'step', field: 'step.step_name' },
        { id: 9, name: 'Document Name', fieldname: 'document_name', field: 'document_name' },
        { id: 10, name: 'Document Type', fieldname: 'document_type', field: 'document_type' },
        { id: 11, name: 'Document Description', fieldname: 'document_description', field: 'document_description' },
        { id: 12, name: 'Date Captured', fieldname: 'document_date_captured', field: 'document_date_captured' },
        { id: 13, name: 'Folder Name', fieldname: 'folder_name', field: 'folder_name' },
        { id: 14, name: 'Folder Type', fieldname: 'folder_type', field: 'folder_type' },
        { id: 15, name: 'Folder Description', fieldname: 'folder_description', field: 'folder.parent.folder_properties.folder_description' },
        { id: 16, name: 'Created By', fieldname: 'created_by', field: 'created_by.user_name' },
        { id: 17, name: 'Modified Date', fieldname: 'modified_date', field: 'modified_date' }
    ];
    const [selectedCategories, setSelectedCategories] = useState<any>([]); // temporary (checkboxes in dialog)
    const [selectedcolumns, setSelectedColumns] = useState<any>([]); // applied (used in actual view)
    useEffect(() => {
        setSelectedColumns([...categories]); // all selected initially
        setSelectedCategories([...categories]);
    }, []);
    useEffect(() => {
        if (columnViewVisible) {
            setSelectedCategories([...selectedcolumns]); // Load last applied values into checkbox state
        }
    }, [columnViewVisible]);

    // const [selectedCategories, setSelectedCategories] = useState<any>(categories);
    // const [selectedcolumns, setSelectedColumns] = useState<any>(categories ? categories : selectedCategories);
    const initialValue = {
        file_number: '',
        assigned_to: null,
        date_initiated: null,
        document_name: '',
        flow: null,
        folder_name: '',
        status: null
    };
    const permissions = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };
    useEffect(() => {
        if (permissions) {
            checkPermissionhandler(checkPermission);
        }
    }, [checkPermission]);

    const filterdateformat = (dateString: any) => {
        const date = new Date(dateString);

        const mm = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const dd = String(date.getDate()).padStart(2, '0');
        const yyyy = date.getFullYear();

        const formattedDate = `${yyyy}-${mm}-${dd}`;
        return formattedDate;
    };

    const fetchTaskHistoryList = () => {
        setLoading(true);
        setFilterData(values);
        // console.log('setFilterData', filterdata);
        const queryParams = new URLSearchParams({
            page: String(pageNo),
            per_page: String(dataPerPage),
            sort_by: String(sortBy),
            sort_order: String(sortOrder),
            search: searchvalue?.trim() || ''
        }).toString();

        const openTaskfilter: Record<string, string> = {};
        // Collect all filter fields safely
        if (values?.assigned_to?.id) {
            openTaskfilter.assigned_to = values.assigned_to?.id;
        }

        if (values?.file_number) {
            openTaskfilter.file_number = values.file_number;
        }

        if (values?.due_date) {
            openTaskfilter.due_date = filterdateformat(values.due_date);
        }

        if (values?.flow?.name) {
            openTaskfilter.department = values.flow.name;
        }

        if (values?.folder_name) {
            openTaskfilter.folder_name = values.folder_name;
        }

        if (values?.document_name) {
            openTaskfilter.document_name = values.document_name;
        }
        if (values?.status) {
            openTaskfilter.status = values.status?.id;
        }
        // if (dates?.[0]) {
        //     openTaskfilter.initiated_date_from = filterdateformat(dates[0]);
        // }

        // if (dates?.[1]) {
        //     openTaskfilter.initiated_date_to = filterdateformat(dates[1]);
        // }

        // if (captureddates?.[0]) {
        //     openTaskfilter.captured_date_from = filterdateformat(captureddates[0]);
        // }

        // if (captureddates?.[1]) {
        //     openTaskfilter.captured_date_to = filterdateformat(captureddates[1]);
        // }
        if (dates?.[0]) {
            openTaskfilter.initiated_date_from = filterdateformat(dates[0]);
            openTaskfilter.initiated_date_to = dates?.[1] ? filterdateformat(dates[1]) : filterdateformat(dates[0]);
        }

        if (captureddates?.[0]) {
            openTaskfilter.captured_date_from = filterdateformat(captureddates[0]);
            openTaskfilter.captured_date_to = captureddates?.[1] ? filterdateformat(captureddates[1]) : filterdateformat(captureddates[0]);
        }

        if (!aPICallCancel) {
            const hasValidFilter = Object.keys(openTaskfilter).length > 0 || (searchvalue && searchvalue.trim() !== '');

            // if (!hasValidFilter) {
            //     setLoading(false);
            //     showError('Please select at least one filter or provide a search term to proceed.');
            //     return; // Stop execution, don't make API call
            // }
        }

        // Cancel check

        // const hasValidFilter = Object.keys(openTaskfilter).length > 0 || (searchvalue && searchvalue.trim() !== '');

        // if (!hasValidFilter) {
        //     setLoading(false);
        //     showError('Please select at least one filter or provide a search term to proceed.');
        //     return;
        // }

        // Make the API call

        commonService
            .postServiceWithParams(`/task-history/list`, { filter: openTaskfilter }, queryParams)
            .then((res) => {
                setTabledata(res?.data?.results || []);
                setTotalRecords(res?.data?.pagination?.total || 0);
                // setVisible(false);
                setInitialLoad(false);
                setLoading(false);
            })
            .catch((err) => {
                console.error('API error:', err);
                setTabledata([]);
                setTotalRecords(0);
                setLoading(false);
                showError('Failed to fetch task history. Please try again.');
            });
    };

    const handleDateChange = (e: any) => {
        setDates(e.value);

        // Close when both start and end are selected
        if (e.value && e.value[0] && e.value[1]) {
            calendarRef.current?.hide?.();
        }
    };
    const handleCapturedDateChange = (e: any) => {
        setCapturedDates(e.value);

        // Close when both start and end are selected
        if (e.value && e.value[0] && e.value[1]) {
            capturedCalendarRef.current?.hide?.();
        }
    };
    const isValuesEmpty = (obj: any) => {
        return Object.values(obj).every((val) => val === null || val === '' || val === undefined || (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0));
    };

    useEffect(() => {
        fetchTaskHistoryList();
    }, [filter, dataPerPage, pageNo, sortBy, sortOrder]);
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchTaskHistoryList();
            else {
                setPageNo(1);
                setPageInput('1');
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchvalue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchvalue]);
    useEffect(() => {
        getDrawers();
        fetchUsers();
    }, []);
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };
    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        let _filters1: DataTableFilterMeta = {
            ...filters1,
            global: {
                ...(filters1.global || { matchMode: 'contains' }),
                value: value
            }
        };
        setFilters1(_filters1);
        setGlobalFilterValue1(value);
    };

    const onCategoryChange = (e: CheckboxChangeEvent) => {
        let _selected = [...selectedCategories];

        if (e.checked) {
            _selected.push(e.value);
        } else {
            _selected = _selected.filter((item: any) => item.id !== e.value.id);
        }

        setSelectedCategories(_selected);
    };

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
                setDepartmentOptions(result);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchUsers();
        }, 500); // Adjust delay (in ms) as needed

        return () => {
            clearTimeout(handler); // Cleanup to avoid unnecessary calls
        };
    }, [assignBySearch]);
    const getStatusOptions = () => {
        commonService
            .postService(`/status/list-all`, {})
            .then((res: any) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.name,
                        id: item?.id
                    };
                });
                // console.log('get status', result);
                setStatusList(result);
                setStatus(result[0]?.id);
            })
            .catch((err) => {});
    };
    useEffect(() => {
        getStatusOptions();
    }, []);
    const fetchUsers = () => {
        commonService
            .postServiceWithParams(
                `/accounts/list`,
                { filter: {} },
                {
                    per_page: 200,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: assignBySearch || ''
                }
            )
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.account_name,
                        id: item?.id,
                        value: item
                    };
                });

                setUserlist(result);
            })
            .catch((err) => {});
    };
    const exportTaskSubmit = async (format: any) => {
        setLoading(true);
        const openTaskfilter: any = {
            // status: status
        };
        // console.log('filterdata', filterdata);
        const additionalFields = {
            assigned_to: filterdata?.assigned_to?.id,
            file_number: filterdata?.file_number,
            status: filterdata?.status,
            // step: filterdata?.step?.id,
            // date_initiated: filterdata?.date_initiated && convertDateFormat(filterdata?.date_initiated),
            // due_date: filterdata?.due_date && convertDateFormat(filterdata?.due_date),
            initiated_date_from: dates?.[0] ? filterdateformat(dates[0]) : null,
            initiated_date_to: dates?.[1] ? filterdateformat(dates[1]) : dates?.[0] ? filterdateformat(dates[0]) : null,

            captured_date_from: captureddates?.[0] ? filterdateformat(captureddates[0]) : null,
            captured_date_to: captureddates?.[1] ? filterdateformat(captureddates[1]) : captureddates?.[0] ? filterdateformat(captureddates[0]) : null,

            // priority: filterdata?.priority?.id,
            // task_description: filterdata?.task_description?.id,
            department: filterdata?.flow?.name,
            folder_name: filterdata?.folder_name,
            document_name: filterdata?.document_name
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task-history/export-task-history?search=${searchvalue}&sort_by=${sortBy}&sort_order=${sortOrder}`; // Correct API endpoint
        const headers = selectedCategories?.map((item: any) => {
            return {
                name: item?.name,
                fieldname: item?.field
            };
        });
        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { filter: openTaskfilter, headers: headers, format: format },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${jwtToken}`
                        },
                        responseType: 'blob'
                    }
                )
                // axios.post(apiEndpoint, { ...body, format: 'pdf' }, {
                //     headers: {
                //         'Content-Type': 'application/json',
                //         Authorization: `Bearer ${jwtToken}`
                //     },
                //     responseType: 'blob',

                // }),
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
    useEffect(() => {
        const handleClickOutside = (event: any) => {
            const calendarEl = calendarRef.current?.inputRef?.current?.parentElement?.parentElement;
            const panelEl = document.querySelector('.p-datepicker');
            // Check if the click was outside both input and calendar panel
            if (calendarEl && !calendarEl.contains(event.target) && panelEl && !panelEl.contains(event.target)) {
                event.stopPropagation(); // Prevent closing
            }
        };

        document.addEventListener('mousedown', handleClickOutside, true);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside, true);
        };
    }, []);
    const handlePopup = (rowdata: any) => {
        // setShowPopup(true);
        // setHideFile(true);
        setRowdata(rowdata);
        dispatch(setDocumentData(rowdata));
        router.push('/idms/tasks/task_history/task_history_detail');
    };

    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );

    const columnViewHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Customise Column View</span>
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
    const handleApplyColumnView = () => {
        if (selectedCategories?.length < 2) {
            showError('At least 2 columns should be selected');
            return;
        }

        const sorted = [...selectedCategories].sort((a: any, b: any) => a.id - b.id);
        setSelectedColumns(sorted); // save applied
        setSelectedCategories(sorted); // update checkbox temp to match applied
        setColumnViewVisible(false); // close dialog
    };

    const columnViewFooterContent = (
        <div className="grid">
            {/* <div className="col-6">
                <Button className="w-full" label="Reset" onClick={() => setColumnViewVisible(false)} />
            </div> */}
            <div className="col-12">
                <Button className="w-full" label="Apply" onClick={handleApplyColumnView} />
            </div>
        </div>
    );
    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(pageInput, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            } else {
                setPageInput(`${pageNo}`); // Reset to current page if invalid
            }
        }
    };
    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Show error if input is empty
        // if (value.trim() === '') {
        //     return;
        // }

        // Allow only digits
        if (/^\d*$/.test(value)) {
            setPageInput(value);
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
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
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

    // const rowExpansionTemplate = (data: any) => {
    //     return (
    //         <div className="card p-0 mx-5 my-3" style={{ overflow: 'auto', maxWidth: '97rem' }}>
    //             <DataTable value={data.history_details} responsiveLayout="scroll" scrollable scrollHeight="320px" size="large">
    //                 <Column header="Assigned To" field="assigned_to" style={{ minWidth: '15rem' }} sortable />
    //                 <Column header="Date Available" field="date_available" style={{ minWidth: '15rem' }} sortable />
    //                 <Column header="Document Name" field="document_name" style={{ minWidth: '15rem' }} sortable />
    //                 <Column header="Description" field="description" style={{ minWidth: '15rem' }} sortable />
    //                 <Column header="Document" field="document" style={{ minWidth: '15rem' }} sortable />
    //                 <Column header="File Number" field="file_number" style={{ minWidth: '15rem' }} sortable />
    //                 <Column header="Flow" field="flow" style={{ minWidth: '10rem' }} sortable />
    //                 <Column header="Flow" field="flow" style={{ minWidth: '10rem' }} sortable />

    //                 {/* Add additional columns as needed */}
    //             </DataTable>
    //         </div>
    //     );
    // };

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between align-items-center flex-wrap my-2">
                    <h5>Task History</h5>

                    <div className="flex gap-3 flex-wrap">
                        {filter && (
                            <Button
                                icon="pi pi-filter-slash"
                                tooltip="Clear Filter"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                onClick={() => {
                                    resetForm();
                                    setFilter(false);

                                    setPageNo(1);
                                }}
                            />
                        )}
                        <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText value={searchvalue} onChange={(e) => setSearchValue(e?.target?.value)} placeholder="Search by File Number" className="w-full" />
                        </span>
                        <Button
                            icon="pi pi-file-export"
                            tooltip="Export"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            outlined
                            onClick={exportTaskSubmit}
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
                        <Button
                            type="button"
                            icon="pi pi-table"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            outlined
                            onClick={() => setColumnViewVisible(true)}
                        />
                    </div>
                </div>
            </>
            // <div className="flex justify-content-between">
            //     <h5>Task History</h5>
            //     <div className="flex gap-3">
            //         <Button type="button" icon="pi pi-filter" outlined onClick={() => setVisible(true)} />
            //         <Button type="button" icon="pi pi-table" outlined onClick={() => setColumnViewVisible(true)} />
            //     </div>
            // </div>
        );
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

    const ViewIcon = (rowdata: any) => {
        return <i className="pi pi-eye cursor-pointer text-xl" onClick={() => (checkPermission('view_task_history') ? handlePopup(rowdata) : showWarning("you don't have the required access to view"))}></i>;
    };

    const header1 = renderHeader1();
    const footer1 = renderFooter1();
    const showTableModal = (data: any) => {
        setShowPopup(true);
        // setExpandedRows(data);
    };
    const isISODateString = (value: any): boolean => {
        return typeof value === 'string' && !isNaN(Date.parse(value));
    };

    const RowTemplate = (rowData: any, fieldName: string) => {
        return (
            <>
                {fieldName === 'assigned_to' ? (
                    <span>{rowData?.assigned_to?.account_name || '-'}</span>
                ) : fieldName === 'task_id' ? (
                    <span>{rowData?.task?.task_id || '-'}</span>
                ) : fieldName === 'document_description' ? (
                    <span>{rowData?.folder?.folder_properties?.document_description || '-'}</span>
                ) : fieldName === 'folder_description' ? (
                    <span>{rowData?.folder?.parent?.folder_properties?.folder_description || '-'}</span>
                ) : fieldName === 'task_name' ? (
                    <div style={{ minWidth: '15rem', maxWidth: '15rem' }}>
                        {' '}
                        <div
                            style={{
                                width: '100%',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',

                                display: 'block'
                            }}
                            title={rowData?.task_master.task_name ? rowData?.task_master.task_name : ''} // tooltip on hover
                        >
                            {rowData?.task_master.task_name ? rowData?.task_master.task_name : '-'}
                        </div>
                    </div>
                ) : // (
                //     <span>{rowData?.task_master?.task_name || '-'}</span>
                // )
                fieldName === 'task_description' ? (
                    <div style={{ minWidth: '15rem', maxWidth: '15rem' }}>
                        {' '}
                        <div
                            style={{
                                width: '100%',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: 'block'
                            }}
                            title={rowData?.task_master?.task_description ? rowData?.task_master?.task_description : ''} // tooltip on hover
                        >
                            {rowData?.task_master?.task_description ? rowData?.task_master?.task_description : '-'}
                        </div>
                    </div>
                ) : //  (
                //     <span>{rowData?.task_master.task_description || '-'}</span>
                // )
                fieldName === 'step' ? (
                    <span>{rowData?.step?.step_name || '-'}</span>
                ) : fieldName === 'created_by' ? (
                    <span>{rowData?.created_by?.account_name || '-'}</span>
                ) : fieldName === 'task_description' ? (
                    <div style={{ minWidth: '15rem', maxWidth: '15rem' }}>
                        {' '}
                        <div
                            style={{
                                width: '100%',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: 'block'
                            }}
                            title={rowData?.task?.task_master?.task_description} // tooltip on hover
                        >
                            {rowData?.task?.task_master?.task_description || '-'}
                        </div>
                    </div>
                ) : (
                    <span>{isISODateString(rowData[fieldName]) ? DateFormatUtc(rowData[fieldName]) : rowData[fieldName] || '-'}</span>
                )}
            </>
        );
    };

    const rowClass = (data: any) => {
        return {
            'p-row-lock-last-child': true
        };
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);

        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };
    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, fetchTaskHistoryList, TaskhistoryFilterValidation);
    return (
        <div className="grid">
            {loading && <Loader />}
            <div className="col-12">
                <div className="card p-5 ">
                    <div className="flex justify-content-between align-items-center flex-wrap my-2">
                        <h5>Task History</h5>

                        <div className="flex gap-3 flex-wrap">
                            <Button
                                type="button"
                                outlined
                                label="Export as xlsx"
                                icon="pi pi-upload"
                                onClick={() => (checkPermission('export_task_history') ? exportTaskSubmit('csv') : showWarning("You don't have the required access to export"))}
                                disabled={tabledata?.length < 1}
                            />
                            <Button
                                type="button"
                                outlined
                                label="Export as pdf"
                                icon="pi pi-upload"
                                onClick={() => (checkPermission('export_task_history') ? exportTaskSubmit('pdf') : showWarning("You don't have the required access to export"))}
                                disabled={tabledata?.length < 1}
                            />
                            <span className="p-input-icon-left w-full sm:w-30rem flex-order-1 sm:flex-order-0">
                                <i className="pi pi-search"></i>
                                <InputText
                                    value={searchvalue}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value.trim() === '' && value !== '') {
                                            return;
                                        }
                                        setSearchValue(e?.target?.value);
                                    }}
                                    placeholder="Search by task id, file number, task name, step, task description"
                                    title="Search by task id, file number, task name, step, task description"
                                    className="w-full"
                                    style={{
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                    }}
                                />
                            </span>
                            {/* <Button
                                icon="pi pi-file-export"
                                tooltip="Export"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                outlined
                                onClick={() => (checkPermission('export_task_history') ? exportTaskSubmit() : showWarning("You don't have the required access to export"))}
                            /> */}
                            <Button
                                icon={filter ? 'pi pi-filter-slash' : 'pi pi-filter'}
                                tooltip="Filter"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                outlined={filter ? false : true}
                                onClick={() => setVisible(true)}
                            />
                            <Button
                                type="button"
                                icon="pi pi-table"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                outlined
                                onClick={() => setColumnViewVisible(true)}
                            />
                        </div>
                    </div>
                    <div className="mt-5">
                        <DataTable
                            value={tabledata}
                            rows={5}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                            rowsPerPageOptions={[5, 10, 25]}
                            totalRecords={TaskData.length}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Results Found</div>}
                            responsiveLayout="scroll"
                            // rowExpansionTemplate={rowExpansionTemplate}
                            dataKey="id"
                            // header={header1}
                            footer={footer1}
                            // loading={}
                            scrollable
                            stripedRows
                            rowClassName={rowClass}
                            // showGridlines
                            rowHover
                            onSort={sort}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                        >
                            {selectedcolumns?.map((item: any) => (
                                <Column key={item?.id} header={item?.name} field={item?.field} body={(rowData) => RowTemplate(rowData, item?.fieldname)} style={{ minWidth: '15em' }} className="px-10" sortable />
                            ))}
                            <Column body={ViewIcon} style={{ minWidth: '5em', height: '5rem', textAlign: 'center' }} className="p-0 text-primary" frozen alignFrozen="right" />
                        </DataTable>
                    </div>
                </div>
            </div>
            <Dialog
                draggable={false}
                visible={visible}
                modal
                header={filterHeaderElement}
                // footer={footerContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    resetForm();
                    setDates(null); // reset calendar date range
                    setCapturedDates(null); // reset captured date range
                }}
            >
                <div className="grid py-2">
                    {loading && <Loader />}
                    <div className="col-12">
                        <form>
                            <div className="p-fluid formgrid grid">
                                {/* {!hideFile && ( */}
                                <div className="field col-12">
                                    <label htmlFor="file_number" className="text-900 font-semibold">
                                        File Number
                                    </label>
                                    <InputText id="file_number" type="text" onChange={handleChange} value={values?.file_number} name="file_number" />
                                </div>
                                {/* )} */}
                                <div className="field col-12">
                                    <label htmlFor="assigned_to" className="text-900 font-semibold">
                                        Assigned To
                                    </label>
                                    {/* <InputText id="assigned_to" type="text" onChange={handleChange} value={values?.file_number}/> */}
                                    <Dropdown
                                        value={values?.assigned_to}
                                        name="assigned_to"
                                        onChange={handleChange}
                                        options={userlist}
                                        optionLabel="name"
                                        placeholder=""
                                        className="w-full "
                                        filter
                                        filterBy="name"
                                        onFilter={(event) => {
                                            setAssignBySearch(event?.filter);
                                        }}
                                        showClear
                                    />
                                </div>
                                <div className="field col-12">
                                    <label htmlFor="status" className="text-900 font-semibold">
                                        Status
                                    </label>
                                    {/* <InputText id="assigned_to" type="text" onChange={handleChange} value={values?.file_number}/> */}
                                    <Dropdown
                                        value={values?.status}
                                        name="status"
                                        onChange={handleChange}
                                        options={statusList}
                                        optionLabel="name"
                                        placeholder=""
                                        className="w-full "
                                        filter
                                        filterBy="name"
                                        onFilter={(event) => {
                                            setAssignBySearch(event?.filter);
                                        }}
                                        showClear
                                    />
                                </div>
                                {/* <div className="field col-12">
                                    <label htmlFor="firstname2" className="text-900 font-semibold">
                                        Date Initiated
                                    </label>
                                    <Calendar value={values?.date_initiated} name="date_initiated" onChange={handleChange} showIcon />
                                </div> */}
                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Date Initiated </label>
                                    <Calendar ref={calendarRef} value={dates} onChange={handleDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
                                </div>
                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Date Captured </label>
                                    <Calendar ref={capturedCalendarRef} value={captureddates} onChange={handleCapturedDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
                                </div>
                                {/* <div className="field col-12">
                                    <label htmlFor="document_name" className="text-900 font-semibold">
                                        Document name
                                    </label>
                                    <InputText value={values?.document_name} name="document_name" onChange={handleChange} id="document_name" type="text" />
                                </div> */}
                                <div className="field col-12">
                                    <label htmlFor="department" className="text-900 font-semibold">
                                        Flow
                                    </label>
                                    <Dropdown value={values?.flow} onChange={handleChange} name="flow" options={departmentoptions} optionLabel="name" placeholder="" className="w-full " filter showClear />
                                </div>
                                {/* <div className="field col-12">
                                    <label htmlFor="status" className="text-900 font-semibold">
                                        Status
                                    </label>
                                    <Dropdown value={values?.status ? parseInt(values.status) : null} onChange={handleChange} options={statusList} optionLabel="name" optionValue="id" placeholder="" className="w-full" filter showClear />
                                </div> */}
                                {/* <div className="field col-12">
                                <label htmlFor="folder_desc" className="text-900 font-semibold">
                                    Folder Desc
                                </label>
                                <InputText id="folder_desc" type="text" />
                            </div> */}
                                {/* <div className="field col-12">
                                    <label htmlFor="folder_name" className="text-900 font-semibold">
                                        Folder Name
                                    </label>
                                    <InputText value={values?.folder_name} name="folder_name" onChange={handleChange} id="folder_name" type="text" />
                                </div> */}
                                {/* <div className="field col-12">
                                <label htmlFor="page_desc" className="text-900 font-semibold">
                                    Page Desc
                                </label>
                                <InputText id="page_desc" type="text" />
                            </div> */}
                            </div>
                            <div className="grid">
                                <div className="col-6">
                                    <Button
                                        className="w-full p-button-secondary"
                                        label="Reset"
                                        onClick={(e) => {
                                            e.preventDefault();

                                            resetForm(); // reset form fields

                                            setFilter(false); // reset filter flag (if used to disable apply or something)
                                            setPageNo(1); // reset page
                                            setDates(null); // reset calendar date range
                                            setCapturedDates(null); // reset captured date range
                                            setAssignBySearch('');
                                            setVisible(true); // reset dropdown search filter
                                        }}
                                        // outlined
                                    />
                                </div>
                                <div className="col-6">
                                    <Button
                                        className="w-full"
                                        label="Apply"
                                        type="submit"
                                        onClick={(e) => {
                                            e.preventDefault();

                                            const isEmpty =
                                                (!values?.file_number || values.file_number.trim() === '') &&
                                                !values?.assigned_to &&
                                                (!dates || dates.length === 0) &&
                                                (!captureddates || captureddates.length === 0) &&
                                                !values?.flow &&
                                                !values?.status;

                                            if (isEmpty) {
                                                showError('Please select at least one filter before applying');
                                                return; // Stop here — dialog stays open, no API call
                                            }

                                            fetchTaskHistoryList();
                                            setFilter(true);
                                            setColumnViewVisible(false); // Close the dialog only if validation passed
                                            setVisible(false);
                                        }}
                                    />
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </Dialog>
            <Dialog
                draggable={false}
                visible={columnViewVisible}
                modal
                header={columnViewHeaderElement}
                footer={columnViewFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-7 lg:w-3 h-30rem"
                onHide={() => {
                    setColumnViewVisible(false); // just close, no state changes
                }}
            >
                <div className="grid py-2 px-3">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid flex flex-column gap-3 ">
                            {categories.map((category) => {
                                return (
                                    <div key={category.id} className="flex align-items-center ">
                                        <Checkbox inputId={category?.id.toString()} name="category" value={category} onChange={onCategoryChange} checked={selectedCategories?.some((item: any) => item?.id === category?.id)} />
                                        <label htmlFor={category?.id.toString()} className="ml-2">
                                            {category.name}
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </Dialog>
            {showpopup && <Subtable showpopup={showpopup} setShowPopup={setShowPopup} rowdata={rowdata} />}
        </div>
    );
};

export default TaskHistory;
