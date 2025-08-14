'use client';
import convertDateFormat, { ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showWarning } from '@/app/helpers/toast.helpers';
import useForm from '@/app/hooks/useForm';
import { TaskhistoryFilterValidation } from '@/app/hooks/validateRules';
import { TaskHistoryPopupData } from '@/demo/service/TaskService';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Checkbox, CheckboxChangeEvent } from 'primereact/checkbox';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { classNames } from 'primereact/utils';
import { InputText } from 'primereact/inputtext';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Tooltip } from 'primereact/tooltip';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Ripple } from 'primereact/ripple';
import { useRouter } from 'next/navigation';
import { debounce } from '@/app/helpers/debounce';
import { useAppSelector } from '@/store/page';
import { getCookie } from '@/app/helpers/cookies';
import axios from 'axios';

const Subtable = (props: any) => {
    // const subcategories = [
    //     { id: 1, name: 'Assigned To', fieldname: 'assigned_to', field: 'assigned_to.account_name' },
    //     { id: 2, name: 'Date Available', fieldname: 'date_initiated', field: 'task.created_at' },
    //     { id: 3, name: 'Date Captured', fieldname: 'document_date_captured', field: 'document_date_captured' },
    //     { id: 4, name: 'Document Description', fieldname: 'document_description', field: 'folder.folder_properties.document_type' },
    //     { id: 5, name: 'Document Name', fieldname: 'document_name', field: 'document_name' },
    //     { id: 6, name: 'Document Type', fieldname: 'document_type', field: 'document_type' },
    //     { id: 7, name: 'Modified Date', fieldname: 'modified_date', field: 'modified_date' },
    //     { id: 8, name: 'File Name', fieldname: 'file_name', field: 'file_name' },
    //     { id: 9, name: 'File Number', fieldname: 'file_number', field: 'file_number' },
    //     { id: 10, name: 'File Type', fieldname: 'file_type', field: 'file_type' },
    //     { id: 11, name: 'Folder Description', fieldname: 'folder_description', field: 'folder.parent.folder_properties.folder_description' },
    //     { id: 12, name: 'Folder Name', fieldname: 'folder_name', field: 'folder_name' },
    //     // { id: 13, name: 'intiated', fieldname: 'date_initiated', field: 'date_initiated' },
    //     { id: 14, name: 'Location Name', fieldname: 'department', field: 'department.department_name' },
    //     { id: 15, name: 'Operation', fieldname: 'operation', field: 'operation' },
    //     { id: 16, name: 'Operation By User', fieldname: 'operation_by', field: 'created_by.account_name' },
    //     { id: 17, name: 'Operation Time', fieldname: 'created_at', field: 'created_at' },
    //     { id: 18, name: 'Priority', fieldname: 'priority', field: 'priority' },
    //     { id: 19, name: 'Start Time', fieldname: 'created_at', field: 'created_at' },
    //     { id: 20, name: 'Status', fieldname: 'status', field: 'status.name' },
    //     { id: 21, name: 'Step', fieldname: 'step', field: 'step.step_name' },
    //     { id: 22, name: 'Task Id', fieldname: 'task_id', field: 'task.task_id' },
    //     { id: 23, name: 'Folder Type', fieldname: 'folder_type', field: 'folder.parent.folder_properties.folder_type' },
    //     { id: 24, name: 'End Time', fieldname: 'due_date', field: 'due_date' },
    //     { id: 25, name: 'Task Description', fieldname: 'task_description', field: 'task_master.task_description' },
    //     { id: 26, name: 'Flow', fieldname: 'department', field: 'department' },
    //     { id: 27, name: 'Deadline', fieldname: 'due_date', field: 'due_date' }
    //     // { id: 39, name: 'Task Description' },

    //     // // { id: 3, name: 'Debug Status' },
    //     // // { id: 9, name: 'Attributes' },
    //     // { id: 41, name: 'Folder Type' }
    // ];

    const subcategories = [
        { id: 1, name: 'Task Id', fieldname: 'task_id', field: 'task.task_id' },
        { id: 2, name: 'Task Name', fieldname: 'task_name', field: 'task_master.task_name' },
        { id: 3, name: 'Task Description', fieldname: 'task_description', field: 'task_master.task_description' },
        { id: 4, name: 'Flow', fieldname: 'department', field: 'department.department_name' },
        { id: 5, name: 'File Number', fieldname: 'file_number', field: 'file_number' },
        { id: 6, name: 'File Name', fieldname: 'file_name', field: 'file_name' },
        { id: 7, name: 'File Type', fieldname: 'file_type', field: 'file_type' },
        { id: 8, name: 'Assigned To', fieldname: 'assigned_to', field: 'assigned_to.account_name' },
        { id: 9, name: 'Date Initiated', fieldname: 'date_initiated', field: 'task.created_at' },
        { id: 10, name: 'Start Time', fieldname: 'start_time', field: 'start_time' },
        { id: 11, name: 'End Time', fieldname: 'end_time', field: 'end_time' },
        { id: 12, name: 'Document Name', fieldname: 'document_name', field: 'document_name' },
        { id: 13, name: 'Document Type', fieldname: 'document_type', field: 'document_type' },
        { id: 14, name: 'Document Description', fieldname: 'document_description', field: 'document_description' },
        { id: 15, name: 'Date Captured', fieldname: 'document_date_captured', field: 'document_date_captured' },
        { id: 16, name: 'Modified Date', fieldname: 'modified_date', field: 'modified_date' },
        { id: 17, name: 'Folder Name', fieldname: 'folder_name', field: 'folder_name' },
        { id: 18, name: 'Folder Type', fieldname: 'folder_type', field: 'folder.parent.folder_properties.folder_type' },
        { id: 19, name: 'Folder Description', fieldname: 'folder_description', field: 'folder.parent.folder_properties.folder_description' },
        { id: 20, name: 'Operation', fieldname: 'operation', field: 'operation' },
        { id: 21, name: 'Operation By User', fieldname: 'operation_by', field: 'created_by.account_name' },
        { id: 22, name: 'Operation Time', fieldname: 'created_at', field: 'created_at' },
        { id: 23, name: 'Priority', fieldname: 'priority', field: 'priority' },
        { id: 24, name: 'Status', fieldname: 'status', field: 'status.name' },
        { id: 25, name: 'Step', fieldname: 'step', field: 'step.step_name' },
        { id: 26, name: 'Due Date', fieldname: 'due_date', field: 'due_date' }
    ];
    const [selectedsubcategories, setSelectedSubCategories] = useState<any>([]); // Temp state (changes in dialog)
    const [selectedsubColumns, setSelectedSubColumns] = useState<any>([]); // Final applied state (used outside)
    const [subcolumnViewVisible, setSubColumnViewvisible] = useState(false); // Modal visibility

    // const [selectedsubcategories, setSelectedSubCategories] = useState<any>(subcategories);
    // const [selectedsubColumns, setSelectedSubColumns] = useState<any>(subcategories ? subcategories : selectedsubcategories);
    // const [subcolumnViewVisible, setSubColumnViewvisible] = useState<boolean>(false);
    const [departmentoptions, setDepartmentOptions] = useState<any>();
    const [tabledata, setTabledata] = useState<any>();
    const [visible, setVisible] = useState<boolean>(false);
    const [userlist, setUserlist] = useState<any>();
    const [filter, setFilter] = useState<boolean>(false);
    const [loading, setLoading] = useState<any>(false);
    const taskHistoryDetail = useSelector((state: any) => state);
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [searchvalue, setSearchValue] = useState<any>('');
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [dates, setDates] = useState<any>(null);
    const [captureddates, setCapturedDates] = useState<any>(null);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [sortOrder, setSort] = useState<string>('desc');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState<any>('1');
    const [assignBySearch, setAssignBySearch] = useState<string>('');
    const [filterdata, setFilterData] = useState<any>();
    const [statusList, setStatusList] = useState<any>([]);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [status, setStatus] = useState<string>();

    const calendarRef = useRef<any>(null);
    const capturedCalendarRef = useRef<any>(null);
    const taskdetail = useAppSelector((state) => state.taskHistory.documentData);
    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    useEffect(() => {
        if (subcolumnViewVisible) {
            // Load last applied config into temp state
            setSelectedSubCategories([...selectedsubColumns]);
        }
    }, [subcolumnViewVisible]);

    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };
    useEffect(() => {
        getDrawers();
        fetchUsers();
        fetchSubtaskhistory();
    }, [props]);
    useEffect(() => {
        fetchSubtaskhistory();
    }, [filter]);
    useEffect(() => {
        if (currentPage.trim() === '') {
            return; // Do not update pageNo if input is empty
        } else {
            setPageNo(Number(currentPage));
        }
    }, [currentPage]);
    // useEffect(()=>{
    // setPageNo(currentPage);
    // }, [currentPage]);

    useEffect(() => {
        if (taskHistoryDetail?.taskHistory?.documentData?.task?.id) fetchSubtaskhistory();
    }, [taskHistoryDetail?.taskHistory?.documentData?.task?.id]);
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };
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
                setStatusList(result);
                setStatus(result[0]?.id);
            })
            .catch((err) => {});
    };
    useEffect(() => {
        getStatusOptions();
    }, []);
    useEffect(() => {
        fetchSubtaskhistory();
    }, [pageNo, dataPerPage, sortOrder, sortBy]);
    const filterdateformat = (dateString: any) => {
        const date = new Date(dateString);

        const mm = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const dd = String(date.getDate()).padStart(2, '0');
        const yyyy = date.getFullYear();

        const formattedDate = `${yyyy}-${mm}-${dd}`;
        return formattedDate;
    };
    const fetchSubtaskhistory = () => {
        setFilterData(values);
        const openTaskfilter: any = {
            // status: status
            task: taskHistoryDetail?.taskHistory?.documentData?.task?.id
        };

        const additionalFields = {
            assigned_to: values?.assigned_to?.id,
            status: values?.status?.id,
            // file_number: values?.file_number,
            // step: values?.step?.id,
            // date_initiated: values?.date_initiated && convertDateFormat(values?.date_initiated),
            // due_date: values?.due_date && convertDateFormat(values?.due_date),
            initiated_date_from: dates?.[0] ? filterdateformat(dates[0]) : null,
            initiated_date_to: dates?.[1] ? filterdateformat(dates[1]) : null,
            captured_date_from: captureddates?.[0] ? filterdateformat(captureddates[0]) : null,
            captured_date_to: captureddates?.[1] ? filterdateformat(captureddates[1]) : null,
            department: values?.flow?.name
            // priority: values?.priority?.id,
            // task_description: values?.task_description?.id,
            // department: values?.flow?.name,
            // folder_name: values?.folder_name,
            // document_name: values?.document_name
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });

        const queryWithParams = {
            page: pageNo,
            per_page: dataPerPage,
            sort_by: sortBy,
            sort_order: sortOrder,
            search: searchvalue || ''
        };

        commonService
            .postServiceWithParams(`/task-history/task`, { filter: openTaskfilter }, queryWithParams)
            .then((res) => {
                setTabledata(res?.data?.results);
                setLoading(false);

                setTotalRecords(res?.data?.pagination?.total || 0);
                setInitialLoad(false);
            })
            .catch((err) => {
                setLoading(false);
            });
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
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchSubtaskhistory();
            else {
                setPageNo(1);
                // setPageInput('1');
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchvalue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchvalue]);
    // const fetchUsers = () => {
    //     commonService
    //         .postServiceWithParams(
    //             `/team/division`,
    //             { filter: {} },
    //             {
    //                 per_page: 200,
    //                 page: 1,
    //                 sort_by: '',
    //                 sort_order: '',
    //                 search: assignBySearch || ''
    //             }
    //         )
    //         .then((res) => {
    //             const result = Array.from(
    //                 new Map(
    //                     res?.data?.results?.map((item: any) => {
    //                         return [
    //                             item?.account?.id,
    //                             {
    //                                 name: item?.account?.account_name,
    //                                 id: item?.account?.id,
    //                                 value: item
    //                             }
    //                         ];
    //                     })
    //                 ).values()
    //             );
    //             setUserlist(result);
    //         })
    //         .catch((err) => {});
    // };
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
    const isISODateString = (value: any): boolean => {
        return typeof value === 'string' && !isNaN(Date.parse(value));
    };

    const onSubCategoryChange = (e: CheckboxChangeEvent) => {
        let _selected = [...selectedsubcategories];

        if (e.checked) {
            _selected.push(e.value);
        } else {
            _selected = _selected.filter((cat) => cat.id !== e.value.id);
        }

        setSelectedSubCategories(_selected);
    };
    useEffect(() => {
        setSelectedSubColumns([...subcategories]); // Initial apply
        setSelectedSubCategories([...subcategories]); // Initial dialog state
    }, []);

    const initialValue = {
        file_number: '',
        assigned_to: null,
        date_initiated: null,
        document_name: '',
        flow: null,
        folder_name: ''
    };
    const columnViewHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Customise Column View</span>
        </div>
    );
    const handleApplyColumnView = () => {
        if (selectedsubcategories?.length < 2) {
            showError('At least 2 columns should be selected');
            return;
        }

        const sorted = [...selectedsubcategories].sort((a: any, b: any) => a.id - b.id);

        setSelectedSubColumns(sorted); // Save final config
        setSelectedSubCategories(sorted); // Also update temp state to match applied
        setSubColumnViewvisible(false); // Close dialog
    };

    const SubcolumnViewFooterContent = (
        <div className="grid">
            {/* <div className="col-6">
                <Button className="w-full" label="Reset" onClick={() => setSubColumnViewvisible(false)} />
            </div> */}
            <div className="col-12">
                <Button className="w-full" label="Apply" onClick={handleApplyColumnView} />
            </div>
        </div>
    );

    const tableModelHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Task History</span>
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
    // const   onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const value: any = e.target.value;
    //     // Allow only digits
    //     if (/^\d*$/.test(value)) {
    //         setCurrentPage(value);
    //     }
    // };

    const exportTaskSubmit = async (format: any) => {
        setLoading(true);
        const openTaskfilter: any = {
            // status: status
        };
        const additionalFields = {
            assigned_to: filterdata?.assigned_to?.id,
            task: taskdetail?.task?.id,
            initiated_date_from: dates?.[0] ? filterdateformat(dates[0]) : null,
            initiated_date_to: dates?.[1] ? filterdateformat(dates[1]) : null,
            captured_date_from: captureddates?.[0] ? filterdateformat(captureddates[0]) : null,
            captured_date_to: captureddates?.[1] ? filterdateformat(captureddates[1]) : null,
            department: values?.flow?.name,
            status: values?.status
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task-history/export-task-history?search=${searchvalue}&sort_by=${sortBy}&sort_order=${sortOrder}`; // Correct API endpoint
        const headers = selectedsubcategories?.map((item: any) => {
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
    const rederHeaderPopup = () => {
        return (
            <div className="flex justify-content-between align-items-center">
                <h5 className="m-0">{taskdetail?.task?.task_id}</h5>
                <div className="flex gap-3">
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
                                setSearchValue(value);
                            }}
                            placeholder="Search by Step, Task Description, Assigned To, Operation By User"
                            title="Search by Step, Task Description, Assigned To, Operation By User"
                            className="w-full"
                        />
                    </span>
                    <Button
                        icon={filter ? 'pi pi-filter-slash' : 'pi pi-filter'}
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined={filter ? false : true}
                        onClick={() => setVisible(true)}
                    />

                    <Button type="button" icon="pi pi-table" outlined onClick={() => setSubColumnViewvisible(true)} />
                </div>
            </div>
        );
    };
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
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
    const headerPopup = rederHeaderPopup();
    const SubRowTemplate = (rowData: any, fieldName: string) => {
        // return <> {fieldName === 'assigned_to' ? <span>{rowData?.assigned_to?.account_name} </span> : <span>{isISODateString(rowData?.history[fieldName]) ? convertDateFormat(rowData?.history[fieldName]) : rowData?.history[fieldName]}</span>}</>;
        return (
            <>
                {fieldName === 'assigned_to' ? (
                    <span>{rowData?.assigned_to?.account_name || '-'} </span>
                ) : fieldName === 'task_id' ? (
                    <span>{rowData?.task?.task_id || '-'}</span>
                ) : fieldName === 'document_description' ? (
                    <span>{rowData?.folder?.folder_properties?.document_description || '-'}</span>
                ) : fieldName === 'document_type' ? (
                    <span>{rowData?.document_type || '-'}</span>
                ) : fieldName === 'folder_description' ? (
                    <span>{rowData?.folder?.parent?.folder_properties?.folder_description || '-'}</span>
                ) : fieldName === 'operation_by' ? (
                    <span>{rowData?.created_by?.account_name || '-'}</span>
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
                ) : fieldName === 'step' ? (
                    <span>{rowData?.step?.step_name || '-'}</span>
                ) : fieldName === 'end_time' ? (
                    <span>{isISODateString(rowData.end_time) ? convertDateFormat(rowData?.end_time) : rowData.end_time || '-'}</span>
                ) : fieldName === 'document_date_captured' ? (
                    <span>{isISODateString(rowData.document_date_captured) ? convertDateFormat(rowData?.document_date_captured) : rowData.document_date_captured || '-'}</span>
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
                            title={rowData?.task_master?.task_description ? rowData?.task_master?.task_description : ''} // tooltip on hover
                        >
                            {rowData?.task_master?.task_description ? rowData?.task_master?.task_description : '-'}
                        </div>
                    </div>
                ) : fieldName === 'status' ? (
                    <span>{rowData?.status?.name || '-'}</span>
                ) : (
                    <span>{isISODateString(rowData[fieldName]) ? convertDateFormat(rowData[fieldName]) : rowData[fieldName] || '-'}</span>
                )}
            </>
        );
        // return <p></p>;
    };
    const onGlobalFilterChange = (e: any) => {
        setGlobalFilterValue(e.target.value);
    };
    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Reset"
                onClick={() => {
                    setSelectedUser(null);
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!selectedUser) {
                        showError('Please select Created By field');
                        return;
                    }
                    setVisible(false);
                }}
            ></Button>
        </div>
    );
    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between align-items-center">
                <h5>
                    Teams{' '}
                    <Tooltip
                        target=".header const getFileType = (page?: any, searchTerm?: string) => {
    //         loadedPages.current.add(page);
    //         const params = {
    //             per_page: 100,
    //             page,
    //             sort_order: 'desc',
    //             sort_by: 'created_at',
    //             search: searchTerm || ''
    //         };
    

    
    //         commonService
    //             .postServiceWithParams(`/folder-type/list`, { filter: { department: values?.department?.id } }, params)
    //             .then((res: any) => {
    //                 const result = res?.data?.results;
    //                 const total = res?.data?.pagination?.total;
    
    //                 setFileTypeOptions(result);
    //                 setTotalFileTypes(total);
    //                 fileMarkPageRef.current = page;
    //             })
    //             .catch((err: any) => {
    //                 console.error('Error fetching file types:', err);
    //             })
    //             .finally(() => {
              
    //             });
    //     }-title"
                        content={`Organize users into teams for better collaboration and task assignment. 
                            Teams can have specific permissions and workflows.
                            `}
                        position="right"
                    />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Search" className="w-full" />
                    </span>
                    <Button
                        type="button"
                        icon="pi pi-filter"
                        outlined={selectedUser ? false : true}
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        onClick={() => setVisible(true)}
                    />

                    <Dialog
                        draggable={false}
                        visible={visible}
                        modal
                        header={headerElement}
                        footer={footerContent}
                        style={{ width: '35rem', maxHeight: '80vh' }}
                        onHide={() => {
                            if (!visible) return;
                            setVisible(false);
                            setSelectedUser(null);
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="priority">Created By</label>
                                        <Dropdown value={selectedUser} onChange={(e: any) => setSelectedUser(e.value)} options={userlist} optionLabel="name" placeholder="" className="w-full " />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog>
                </div>
            </div>
        );
    };
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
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
    const footer1 = renderFooter1();
    const router = useRouter();
    const settings = () => {
        router.push('/idms/tasks/task_history');
    };

    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, fetchSubtaskhistory, TaskhistoryFilterValidation);
    const isValuesEmpty = (obj: any) => {
        return Object.values(obj).every((val) => val === null || val === '' || val === undefined || (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0));
    };

    return (
        <div>
            <Button label="Back to Task History" link icon="pi pi-arrow-left" onClick={settings} />
            <Dialog
                draggable={false}
                visible={subcolumnViewVisible}
                modal
                header={columnViewHeaderElement}
                footer={SubcolumnViewFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-7 lg:w-3 h-30rem"
                onHide={() => {
                    setSubColumnViewvisible(false); // Just close, don't save
                }}
            >
                <div className="grid py-2 px-3">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid flex flex-column gap-3 ">
                            {subcategories.map((category) => {
                                return (
                                    <div key={category.id} className="flex align-items-center ">
                                        <Checkbox inputId={category?.id.toString()} name="category" value={category} onChange={onSubCategoryChange} checked={selectedsubcategories?.some((item: any) => item?.id === category?.id)} />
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
            {/* Table Modal */}

            {loading && <Loader />}
            <div className="card p-0">
                <DataTable
                    value={tabledata}
                    // expandedRows={expandedRows}
                    // onRowToggle={(e) => showTableModal(e.data)}
                    // paginator
                    rows={5}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                    rowsPerPageOptions={[5, 10, 25]}
                    // totalRecords={TaskData.length}
                    responsiveLayout="scroll"
                    // rowExpansionTemplate={rowExpansionTemplate}
                    emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No result found</div>}
                    dataKey="id"
                    header={headerPopup}
                    stripedRows
                    rowHover
                    footer={footer1}
                    // loading={}
                    scrollable
                    sortField={sortBy}
                    sortOrder={sortOrder === 'asc' ? 1 : -1}
                    onSort={sort}
                >
                    {/* <Column header="Assigned To" field="assigned_to" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Date Available" field="date_available" dataType="date" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Document Name" field="document_name" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Description" field="description" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Document" field="document" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Flow" field="flow" style={{ minWidth: '10rem', height: '4rem' }} className="font-bold" sortable /> */}
                    {selectedsubColumns?.map((item: any) => (
                        <Column key={item?.id} header={item?.name} field={item?.fieldname} body={(rowData) => SubRowTemplate(rowData, item?.fieldname)} style={{ minWidth: '13em' }} />
                    ))}
                </DataTable>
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
                        setDates(null);
                        setCapturedDates(null);
                    }}
                >
                    {loading && <Loader />}

                    <div className="grid py-2">
                        <div className="col-12">
                            <form onSubmit={handleSubmit}>
                                <div className="p-fluid formgrid grid">
                                    {/* {!hideFile && ( */}
                                    {/* <div className="field col-12">
                                        <label htmlFor="file_number" className="text-900 font-semibold">
                                            File Number
                                        </label>
                                        <InputText id="file_number" type="text" onChange={handleChange} value={values?.file_number} name="file_number" />
                                    </div> */}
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
                                    <div className="field col-12">
                                        <label className="text-900 font-semibold">Date Initiated </label>
                                        <Calendar ref={calendarRef} value={dates} onChange={handleDateChange} selectionMode="range" placeholder="Select a range" readOnlyInput showButtonBar showIcon />
                                    </div>
                                    <div className="field col-12">
                                        <label className="text-900 font-semibold">Date Captured </label>
                                        <Calendar ref={capturedCalendarRef} value={captureddates} onChange={handleCapturedDateChange} selectionMode="range" placeholder="Select a range" readOnlyInput showButtonBar showIcon />
                                    </div>

                                    <div className="field col-12">
                                        <label htmlFor="department" className="text-900 font-semibold">
                                            Flow
                                        </label>
                                        <Dropdown value={values?.flow} onChange={handleChange} name="flow" options={departmentoptions} optionLabel="name" placeholder="" className="w-full " showClear filter />
                                    </div>
                                </div>
                                <div className="grid">
                                    <div className="col-6">
                                        <Button
                                            className="w-full p-button-secondary"
                                            label="Reset"
                                            // outlined
                                            onClick={() => {
                                                resetForm();
                                                setFilter(false);
                                                setVisible(true);
                                                setDates(null);
                                                setCapturedDates(null);
                                            }}
                                            // disabled={filter ? false : true}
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
                                                fetchSubtaskhistory();
                                                // fetchTaskHistoryList();
                                                setFilter(true);
                                                // setSubColumnViewvisible(false); // Close the dialog only if validation passed
                                                setVisible(false);
                                            }}
                                            // disabled={isValuesEmpty(values) && (!captureddates || !captureddates[0] || !captureddates[1]) && (!dates || !dates[0] || !dates[1])}
                                        />
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </Dialog>
            </div>
        </div>
    );
};

export default Subtable;
