'use client';
import { Button } from 'primereact/button';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Page } from '@/types';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import MyTaskListIDMS from '@/app/(main)/idms/tasks/tasklist/MyTaskListIDMS';
import { Editor } from 'primereact/editor';
import { TabPanel, TabPanelHeaderTemplateOptions, TabView } from 'primereact/tabview';
import { Badge } from 'primereact/badge';
import { useRouter } from 'next/navigation';
import BulkEdit from '../BulkEdit';
import { commonService } from '@/app/helpers/common.service';
import { useAppSelector } from '@/store/page';
import Loader from '@/app/(main)/utilities/Loader';
import { debounce } from '@/app/helpers/debounce';
import { useDispatch } from 'react-redux';
import { setFolderDetails, setSelectedTasks, setSelectedFoldersDetails, setTaskDetails } from '@/store/slices/user.slice';
import useForm from '@/app/hooks/useForm';
import { TaskFilterSchema, TaskFilterValidation } from '@/app/hooks/validateRules';
import { getCookie } from '@/app/helpers/cookies';
import axios from 'axios';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import convertDateFormat, { convertOnlyDateFormat, ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { stat } from 'fs';
import { MultiSelect } from 'primereact/multiselect';
import { setViewTaskID } from '@/store/slices/view.TaskId.slice';
import { createMyTask } from '@/store/slices/task.route.slice';

interface CreateTaskNoteProps {
    taskId: string;
    setShowTask: React.Dispatch<React.SetStateAction<boolean>>;
    createdTaskId: string;
}

const MyTaskList: Page = () => {
    const [createdTaskId, setcreatedTaskId] = useState<string>('');
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [status, setStatus] = useState<any>();
    const [selectedstatus, setSelectedStatus] = useState<any>();

    const [tabledata, setTabledata] = useState<any>([]);
    const [department, setDepartment] = useState<any>([]);
    const [visible, setVisible] = useState<boolean>(false);
    const [count, setCount] = useState<any>();
    const [selectedProducts, setSelectedProducts] = useState<any>(null);
    const [popUp, setPopUp] = useState<boolean>(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [firstLoad, setFirstLoad] = useState(true);
    const [fetchtask, setFetchTask] = useState<boolean>(false);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [watcherSearch, setWatcherSearch] = useState<string>('');
    const [stepSearch, setStepSearch] = useState<string>('');
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const userDetail = useAppSelector((state) => state?.user);
    const [loading, setLoading] = useState<boolean>(false);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [fields, setFields] = useState<any>();
    const [userlist, setUserlist] = useState<any>();
    // const [taskoptions, setTaskoptions] = useState<any>();
    const [steps, setSteps] = useState<any>();
    const [filter, setFilter] = useState<boolean>(false);
    const [filterdata, setFilterData] = useState<any>();
    const [statusList, setStatusList] = useState<any>([]);
    const [statusid, setStatusId] = useState<any>(null);
    const [showTask, setShowTask] = useState<boolean>(false);
    const [dates, setDates] = useState<any>(null);
    const [captureddates, setCapturedDates] = useState<any>(null);
    const [departmentoptions, setDepartmentoptions] = useState<any>();
    const [fileTypeOptions, setFileTypeOptions] = useState<any>([]);
    const [selectedStatusName, setSelectedStatusName] = useState<any>('');
    const router = useRouter();
    const dispatch = useDispatch();
    const docDetails = useAppSelector((state) => state?.user?.currentfolder);
    const initialValue = {
        file_number: '',
        step: null,
        created_at: null,
        due_date: null,
        priority: null,
        assigned_to: null,
        task_description: null,
        department: {
            name: 'ATIC',
            id: '344debed-15fc-43a4-bbd6-27e0cbbfcdd7'
        },

        division: null,
        watchers: null,
        fileType: null
    };
    const calendarRef = useRef<any>(null);
    const capturedCalendarRef = useRef<any>(null);
    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const [searchvalue, setSearchValue] = useState<any>();
    let userId: any = null;
    const initialData: any = getCookie('initial_data');
    const viewTaskStatus = useAppSelector((state: any) => state?.viewtask?.clickedTask?.status);
    const pageNumber = useAppSelector((state: any) => state?.viewtask?.clickedTask?.pageNo);

    if (initialData) {
        // const parsedData = JSON.parse(initialData);
        userId = initialData?.id;
    }

    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            getWatchersList();
        }, 1000);

        return () => clearTimeout(timer);
    }, [watcherSearch]);
    // useEffect(() => {
    //     getStatusOptions();
    //     if (viewTaskStatus) {
    //         const selectedindex = statusList?.findIndex((item: any, index: any) => item.id === viewTaskStatus?.id);
    //         setActiveIndex(selectedindex);
    //         setStatus(viewTaskStatus?.id);
    //         setStatusId(viewTaskStatus?.id);
    //     }
    // }, [viewTaskStatus]);
    useEffect(() => {
        if (statusList?.length && viewTaskStatus) {
            const selectedindex = statusList?.findIndex((item: any) => item.id === viewTaskStatus.id);
            if (selectedindex !== -1) {
                setActiveIndex(selectedindex);
                setSelectedStatus(statusList[selectedindex]);
                setStatus(viewTaskStatus.id);
                setStatusId(viewTaskStatus.id);
                setPageNo(pageNumber);
            }
        }
    }, [statusList, viewTaskStatus]);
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
                setWatcherOptions(result);
            })
            .catch((err) => {
                showError(err.message);
            });
    }, [watcherSearch]);

    const getStatusOptions = () => {
        commonService
            .postService(`/status/list-all`, {})
            .then((res: any) => {
                const filteredarray = res?.data?.filter((item: any) => {
                    return item?.name !== 'Unassigned';
                });

                const result = filteredarray?.map((item: any) => {
                    return {
                        name: item?.name,
                        id: item?.id
                    };
                });
                setStatusList(result);
                setStatusId(result[0]?.id);
                setStatus(result[0]?.id);
            })
            .catch((err) => {});
    };

    const filterdateformat = (dateString: any) => {
        const date = new Date(dateString);

        const mm = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const dd = String(date.getDate()).padStart(2, '0');
        const yyyy = date.getFullYear();

        const formattedDate = `${yyyy}-${mm}-${dd}`;
        return formattedDate;
    };
    const fetchMYTasks = () => {
        setLoading(true);
        setFilterData(values);
        const watchersIds = values?.watchers?.map((item: any) => item.id);
        if (statusid) {
            const queryParams = new URLSearchParams({
                page: pageNo?.toString(),
                per_page: dataPerPage.toString(),
                sort_by: String(sortBy),
                sort_order: String(sortOrder),
                search: searchvalue || ''
            }).toString();

            const openTaskfilter: any = {
                assigned_to: values?.assigned_to?.id || userDetail?.userdata?.id || '',
                status: statusid,
                watchers: watchersIds?.length ? watchersIds : null
            };

            const additionalFields = {
                file_number: values?.file_number,
                step: values?.step?.id,
                // created_at: values?.created_at && convertDateFormat(values?.created_at),
                // due_date: values?.due_date && convertDateFormat(values?.due_date),
                start_date: dates && dates[0] ? filterdateformat(dates[0]) : null,
                end_date: dates && dates[1] ? filterdateformat(dates[1]) : dates && dates[0] ? filterdateformat(dates[0]) : null,
                due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
                due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,

                priority: values?.priority?.id,
                task_description: values?.task_description?.id,
                department: values?.department?.id,
                division: values?.department?.id && values?.division?.id ? values?.division?.id : null,
                file_type: values?.fileType?.id
            };

            Object.entries(additionalFields).forEach(([key, value]) => {
                if (value) openTaskfilter[key] = value;
            });

            if (docDetails) {
                openTaskfilter.folder = docDetails?.id ? docDetails?.id : docDetails?.key;
                if (firstLoad) {
                    delete openTaskfilter.status;
                }
            }
            fetchCount();

            commonService
                .postServiceWithParams(`/task/my-task`, { filter: openTaskfilter }, queryParams)
                .then((res) => {
                    const results = res?.data?.results || [];

                    const groupedByStatus = results.reduce((acc: any, task: any) => {
                        const { status } = task;
                        if (!acc[status]) acc[status] = [];
                        acc[status].push(task);
                        return acc;
                    }, {});

                    // if (docDetails && firstLoad) {
                    //     // Only update tab if user ID is present
                    //     let defaultTab = 0; // Default to 'To Do'

                    //     if (groupedByStatus['todo']) {
                    //         setTabledata(groupedByStatus['todo']);
                    //         defaultTab = 0;
                    //     } else if (groupedByStatus['in_progress']) {
                    //         defaultTab = 1;
                    //         setTabledata(groupedByStatus['in_progress']);
                    //     } else if (groupedByStatus['in_review']) {
                    //         defaultTab = 2;
                    //         setTabledata(groupedByStatus['in_review']);
                    //     } else if (groupedByStatus['completed']) {
                    //         defaultTab = 3;
                    //         setTabledata(groupedByStatus['completed']);
                    //     }

                    //     setActiveIndex(defaultTab);
                    //     setStatus(['todo', 'in_progress', 'in_review', 'completed'][defaultTab]);
                    //     // setTabledata(groupedByStatus[['todo', 'in_progress', 'in_review', 'completed'][defaultTab]] || []);
                    //     setFirstLoad(false);
                    // } else {
                    //     setTabledata(results); // Keep existing tab active
                    // }

                    setTabledata(results);

                    setTotalRecords(res?.data?.pagination?.total);
                    setInitialLoad(false);
                    // setVisible(false);
                    setLoading(false);
                })
                .catch((err) => {
                    setTotalRecords(0);
                    setTabledata([]);
                    setLoading(false);
                    setVisible(false);
                });
        }
    };
    // useEffect(() => {
    //     if (pageInput.trim() === '') {
    //         return; // Do not update pageNo if input is empty
    //     } else {
    //         setPageNo(Number(pageInput));
    //     }
    // }, [pageInput]);

    useEffect(() => {
        // if (statusid !== null) {
        if (userDetail?.userdata?.id) {
            fetchMYTasks();
        }
        // }
    }, [filter, docDetails, status, dataPerPage, pageNo, sortBy, sortOrder, fetchtask, popUp, statusid, userDetail]);

    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchMYTasks();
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
    const getFileType = (id?: any) => {
        // loadedPages.current.add(page);
        const params = {
            per_page: 50
            // page: page,
            // sort_order: 'desc',
            // sort_by: 'created_at',
            // search: searchTerm ? searchTerm : ''
        };

        commonService
            .postServiceWithParams(
                `/folder-type/list`,
                {
                    filter: { department: id }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results;
                const total = res?.data?.pagination?.total;

                setFileTypeOptions(result);
                // setTotalFileTypes(total);
                // fileMarkPageRef.current = page;
            })
            .catch((err) => {
                console.error(err);
            })
            .finally(() => {});
    };
    const fetchCount = () => {
        const openTaskfilter: any = {
            assigned_to: values?.assigned_to?.id || userDetail?.userdata?.id || '',
            // status: statusid,
            watchers: values?.watchers?.length ? values?.watchers?.map((item: any) => item.id) : null
        };
        const additionalFields = {
            // assigned_to: values?.assigned_to?.id,
            file_number: values?.file_number,
            step: values?.step?.id,
            // created_at: values?.created_at && convertDateFormat(values?.created_at),
            // due_date: values?.due_date && convertDateFormat(values?.due_date),
            start_date: dates && dates[0] ? filterdateformat(dates[0]) : null,
            end_date: dates && dates[1] ? filterdateformat(dates[1]) : dates && dates[0] ? filterdateformat(dates[0]) : null,
            due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,

            priority: values?.priority?.id,
            task_name: values.task_name,
            task_description: values?.task_description?.id,
            department: values?.department?.id,
            division: values?.division?.id,
            file_type: values?.fileType?.id
        };
        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        const queryParams = new URLSearchParams({
            // search_by: 'name',
            search: searchvalue || ''
        }).toString();
        commonService
            .postServiceWithParams(`/task/count`, { filter: openTaskfilter }, queryParams)
            .then((res) => {
                setCount(res?.data);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        // fetchTasks();
        fetchUsers();
        getDrawers();

        getStatusOptions();
    }, []);
    useEffect(() => {
        const timer = setTimeout(() => {
            getSteps();
        }, 1000);

        return () => clearTimeout(timer);
    }, [stepSearch]);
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
            per_page: '100',
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: stepSearch || ''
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
    const taskHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Create Task</span>
        </div>
    );

    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );

    const PriorityOptions = [
        { name: '1', id: 1 },
        { name: '2', id: 2 },
        { name: '3', id: 3 },
        { name: '4', id: 4 },
        { name: '5', id: 5 }
    ];

    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.trim() === '' && value !== '') {
            return;
        }
        setSearchValue(e.target.value);
        dispatch(setTaskDetails(null));
        // getStatusOptions();
    };
    const tab1HeaderTemplate = (options: TabPanelHeaderTemplateOptions) => {
        return (
            <div
                className={`flex align-items-center gap-2 p-3`}
                style={{
                    cursor: 'pointer',
                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                    color: options.selected ? 'var(--primary-color)' : ''
                }}
                onClick={options.onClick}
            >
                <span className="font-bold white-space-nowrap">To Do</span>
                <Badge value={count?.todo ? count?.todo : 0} severity="info"></Badge>
            </div>
        );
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
    // const tab1HeaderTemplate2 = (options: TabPanelHeaderTemplateOptions) => {
    //     return (
    //         <div
    //             className={`flex align-items-center gap-2 p-3`}
    //             style={{
    //                 cursor: 'pointer',
    //                 borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
    //                 color: options.selected ? 'var(--primary-color)' : ''
    //             }}
    //             onClick={options.onClick}
    //         >
    //             <span className="font-bold white-space-nowrap">In Progress</span>
    //             <Badge value={count?.in_progress ? count?.in_progress : 0} severity="info"></Badge>
    //         </div>
    //     );
    // };

    // const tab1HeaderTemplate3 = (options: TabPanelHeaderTemplateOptions) => {
    //     return (
    //         <div
    //             className={`flex align-items-center gap-2 p-3`}
    //             style={{
    //                 cursor: 'pointer',
    //                 borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
    //                 color: options.selected ? 'var(--primary-color)' : ''
    //             }}
    //             onClick={options.onClick}
    //         >
    //             <span className="font-bold white-space-nowrap">In Review</span>
    //             <Badge value={count?.in_review ? count?.in_review : 0} severity="info"></Badge>
    //         </div>
    //     );
    // };

    // const tab1HeaderTemplate4 = (options: TabPanelHeaderTemplateOptions) => {
    //     return (
    //         <div
    //             className={`flex align-items-center gap-2 p-3`}
    //             style={{
    //                 cursor: 'pointer',
    //                 borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
    //                 color: options.selected ? 'var(--primary-color)' : ''
    //             }}
    //             onClick={options.onClick}
    //         >
    //             <span className="font-bold white-space-nowrap">Completed</span>
    //             <Badge value={count?.completed ? count?.completed : 0} severity="info"></Badge>
    //         </div>
    //     );
    // };
    const BulkEditHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Bulk Edit</span>
        </div>
    );
    const statusConfig = [
        { key: 'todo', name: 'Todo' },
        { key: 'inprogress', name: 'Inprogress' },
        { key: 'inreview', name: 'Inreview' },
        { key: 'completed', name: 'Completed' }
        // Add more statuses here if needed
    ];
    // useEffect(() => {
    //     if (activeIndex === 0) {
    //         setStatus('todo');
    //         const selectedID = statusList?.find((item: any) => item.name === "Todo")?.id;
    //         setStatusId()
    //         setSelectedProducts(null);
    //     } else if (activeIndex === 1) {
    //         setStatus('in_progress');
    //         setSelectedProducts(null);
    //     } else if (activeIndex === 2) {
    //         setStatus('in_review');
    //         setSelectedProducts(null);
    //     } else {
    //         setStatus('completed');
    //         setSelectedProducts(null);
    //     }
    // }, [activeIndex]);
    // useEffect(() => {
    //     const statusItem = statusList[activeIndex];
    //     if (statusItem) {
    //         setStatus(statusItem.name);
    //         const selectedID = statusItem?.id;
    //         if (selectedID !== null) {
    //             fetchMYTasks();
    //         }
    //         setStatusId(selectedID || null);
    //         setSelectedProducts(null);
    //     }
    // }, [activeIndex, statusList]);

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };
    const fetchUsers = () => {
        commonService
            .postService(`/team/division`, { filter: {} })
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.account?.account_name,
                        id: item?.account?.id,
                        value: item
                    };
                });
                setUserlist(result);
            })
            .catch((err) => {});
    };
    // const fetchTasks = () => {
    //     setLoading(true);
    //     const queryParams = new URLSearchParams({
    //         page: pageNo.toString(), // Convert numbers to strings for URL parameters
    //         per_page: '100'

    //         // sort_by: String(sortBy),
    //         // sort_order: String(sortOrder)

    //         // search_by: 'name',
    //         // search: searchValue || ''
    //     }).toString();
    //     commonService
    //         .postServiceWithParams(
    //             `/task-master/list-all`,
    //             {
    //                 filter: {}
    //             },
    //             queryParams
    //         )
    //         .then((res) => {
    //             const result = res?.data?.results?.map((item: any) => {
    //                 return {
    //                     name: item?.task_description,
    //                     id: item?.id
    //                 };
    //             });
    //             setTaskoptions(result);
    //             // setTotalRecords(res?.data?.pagination?.total);
    //             setLoading(false);
    //         })
    //         .catch((err) => {
    //             setLoading(false);
    //         });
    // };

    const fetchResults = async () => {
        const isInvalidSelection = selectedProducts?.some((task: any) => task?.locked_by && task?.locked_by?.id !== userId);

        if (isInvalidSelection) {
            showError('Tasks locked by other user cannot be opened');
            return;
        }
        const selected = selectedProducts || [];
        const tasksToLock = selected.filter((task: any) => !task?.locked_by);
        if (tasksToLock.length > 0) {
            try {
                setLoading(true);

                // Lock each task sequentially or in parallel (optional optimization)
                await Promise.all(tasksToLock.map((task: any) => commonService.postService(`/task/lock-unlock`, { task_id: task.id })));
            } catch (err) {
                showError('Failed to lock one or more tasks.');
                setLoading(false);
                return;
            }
        }
        // Extract IDs from the respective arrays
        const fileIds = selectedProducts?.map((item: any) => item.root_id?.id); // Replace 'id' with the correct key for the ID in your object
        // const folderIds = selectedProducts?.map((item: any) => item.folder?.id);

        dispatch(setSelectedTasks(selectedProducts));

        const body: any = {
            filter: {
                folder_ids: {}
            }
        };

        body.filter.folder_ids = fileIds;

        setLoading(true);
        commonService
            .postServiceWithParams(`/folder/list`, body, {})
            .then((res) => {
                // onSearchResult(res?.data.results);
                dispatch(setSelectedFoldersDetails(res?.data?.results));
                router?.push('/idms/documents');
            })
            .catch((error) => {
                showError(error?.message);
            });

        setLoading(false);
    };
    const exportTaskSubmitSelected = async () => {
        const openTaskfilter: any = {
            assigned_to: userDetail?.userdata?.id ? userDetail?.userdata?.id : '',
            status: statusid
        };

        // const additionalFields = {
        //     file_number: filterdata?.file_number,
        //     step: filterdata?.step?.id,
        //     created_at: filterdata?.created_at && convertDateFormat(filterdata?.created_at),
        //     due_date: filterdata?.due_date && convertDateFormat(filterdata?.due_date),
        //     priority: filterdata?.priority?.id,
        //     task_description: filterdata?.task_description?.id,
        //     department: filterdata?.department?.id
        // };

        // Object.entries(additionalFields).forEach(([key, value]) => {
        //     if (value !== undefined && value !== null && value !== '') {
        //         openTaskfilter[key] = value;
        //     }
        // });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task/export-my-task`; // Correct API endpoint

        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { task_id: selectedProducts?.map((item: any) => item?.id), filter: openTaskfilter },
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
            downloadFile(csvResponse.data, `Export Task_${formattedDate}.xlsx`, 'text/csv');

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');

            showSuccess('CSV  downloaded successfully!');
        } catch (err: any) {
            showError('Failed to download files');
        } finally {
            setLoading(false);
        }
    };
    const exportTaskSubmit = async (format: any) => {
        setLoading(true);
        const openTaskfilter: any = {
            assigned_to: userDetail?.userdata?.id ? userDetail?.userdata?.id : '',
            status: statusid,
            watchers: values?.watchers?.length ? values?.watchers?.map((item: any) => item.id) : null
        };

        const additionalFields = {
            file_number: filterdata?.file_number,
            step: filterdata?.step?.id,
            // created_at: filterdata?.created_at && convertDateFormat(filterdata?.created_at),
            // due_date: filterdata?.due_date && convertDateFormat(filterdata?.due_date),
            start_date: dates && dates[0] ? filterdateformat(dates[0]) : null,
            end_date: dates && dates[1] ? filterdateformat(dates[1]) : dates && dates[0] ? filterdateformat(dates[0]) : null,
            due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,

            priority: filterdata?.priority?.id,
            task_description: filterdata?.task_description?.id,
            department: filterdata?.department?.id,
            division: values?.department?.id && values?.division?.id ? values?.division?.id : null,
            file_type: values?.fileType?.id
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task/export-my-task?sort_by=${sortBy}&sort_order=${sortOrder}`; // Correct API endpoint

        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { filter: openTaskfilter, format: format },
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
    const { values, handleSubmit, handleChange, resetForm, setUpdateValue } = useForm(initialValue, fetchMYTasks, TaskFilterValidation);
    const isValuesEmpty = (obj: any) => {
        return Object.values(obj).every((val) => val === null || val === '' || val === undefined || (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0));
    };
    const getDepartments = (page?: any, searchTerm?: any) => {
        const params = {
            per_page: 100,
            page: page,
            sort_order: 'desc',
            sort_by: 'created_at',
            search: searchTerm ? searchTerm : ''
        };

        commonService
            .postServiceWithParams(
                `/division/list`,
                {
                    filter: { department: values?.department?.id }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.division_name,
                        id: item?.id
                    };
                });
                const total = res?.data?.pagination?.total;

                setDepartmentoptions(result);
            })
            .catch((err) => {
                console.error(err);
            })
            .finally(() => {
                // setLoadingScroll(false);
            });
        // setLoadingScroll(false);
    };
    useEffect(() => {
        setSelectedProducts(null);
    }, [activeIndex]);

    useEffect(() => {
        if (values?.department?.id) {
            getDepartments();
            getFileType(values?.department?.id);
        }
        if (!values?.department?.id) {
            setUpdateValue('division', null);
            setUpdateValue('fileType', null);
        }
    }, [values?.department]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (values?.file_number) {
                checkValidCliamNumber();
            }
        }, 500); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear timeout if value changes before timeout completes
        };
    }, [values?.file_number]);

    const checkValidCliamNumber = async () => {
        if (!values?.file_number?.trim()) {
            return;
        }

        if (!values?.fileType) {
            showError('File Type should not empty');
            return;
        }

        try {
            const response = await commonService?.postService('/folder/check-file-number', {
                file_number: values?.file_number,
                folder_type: values?.fileType?.id
            });
        } catch (error: any) {
            showError(error?.message);
        }
    };

    const bulkEditCheckAndOpen = () => {
        const isInvalidSelection = selectedProducts?.some((task: any) => task?.locked_by && task?.locked_by?.id !== userId);
        if (isInvalidSelection) {
            showError('Tasks locked by other user cannot be opened');
            return;
        }
        const isCompetedSelected = selectedProducts?.some((task: any) => task?.status.name === 'Completed');
        if (isCompetedSelected) {
            showError('Completed tasks cannot be edited');
            return;
        }
        setPopUp(true);
    };

    return (
        <React.Fragment>
            {loading && <Loader />}
            <div className="card">
                <div className="flex justify-content-between align-items-center my-2 flex-wrap gap-4">
                    <span className="text-900 text-xl font-semibold">My Tasks</span>
                    {/* <Button className="font-semibold" outlined icon="pi pi-plus" label="Create Task" onClick={() => showDialog('Create Task', true)}></Button> */}
                    <div className="flex gap-3">
                        {checkPermission('create_task') && (
                            <Button
                                className="font-semibold"
                                outlined
                                icon="pi pi-plus"
                                label="Create Task"
                                onClick={() => {
                                    router.push('/idms/tasks/create_task');
                                    dispatch(createMyTask());
                                }}
                            ></Button>
                        )}
                        {selectedProducts?.length > 0 && (
                            <Button
                                icon="pi pi-folder-open"
                                tooltip="Open"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                onClick={() => {
                                    // dispatch(setSelectedFoldersDetails(selectedProducts));
                                    // router?.push('/idms/documents');
                                    fetchResults();
                                }}
                            />
                        )}
                        {selectedProducts?.length > 0 && checkPermission('edit_task') && (
                            <Button
                                icon="pi pi-file-edit"
                                tooltip="Bulk Edit"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                // outlined
                                onClick={() => bulkEditCheckAndOpen()}
                            />
                        )}
                        {/* {(docDetails || filter) && (
                            <Button
                                icon="pi pi-filter-slash"
                                tooltip="Clear Filter"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                onClick={() => {
                                    // router.push(`/idms/tasks/my_tasks`);
                                    dispatch(setFolderDetails(null));
                                    resetForm();
                                    setFilter(false);
                                    setPageNo(1);
                                    setActiveIndex(0);
                                }}
                            />
                        )} */}
                        <span className="p-input-icon-left w-full sm:w-27rem flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText
                                value={searchvalue}
                                onChange={onGlobalFilterChange1}
                                placeholder="Search by task id, file number, task description, task name"
                                className="w-full"
                                title="Search by task id, file number, task description, task name"
                                style={{
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                            />
                        </span>
                        {/* {selectedProducts?.length > 0 ? (
                            <Button
                                icon="pi pi-file-export"
                                tooltip="Export"
                                // outlined
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                onClick={() => (checkPermission('export_task') ? exportTaskSubmitSelected() : showWarning("You don't have the required access to export"))}
                                // onClick={exportTaskSubmitSelected}
                                visible={checkPermission('export_task')}
                            />
                        ) : ( */}
                        {/* <Button
                                icon="pi pi-file-export"
                                tooltip="Export All"
                                outlined
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                onClick={() => (checkPermission('export_task') ? exportTaskSubmit() : showWarning("You don't have the required access to export"))}
                                // onClick={exportTaskSubmit}
                                visible={checkPermission('export_task')}
                            /> */}
                        <Button
                            type="button"
                            outlined
                            label="Export as xlsx"
                            icon="pi pi-upload"
                            onClick={() => (checkPermission('export_task') ? exportTaskSubmit('csv') : showWarning("You don't have the required access to export"))}
                            disabled={tabledata?.length < 1}
                        />
                        <Button
                            type="button"
                            outlined
                            label="Export as pdf"
                            icon="pi pi-upload"
                            onClick={() => (checkPermission('export_task') ? exportTaskSubmit('pdf') : showWarning("You don't have the required access to export"))}
                            disabled={tabledata?.length < 1}
                        />
                        {/* )} */}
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
                <div>
                    <TabView
                        activeIndex={activeIndex}
                        onTabChange={(e) => {
                            setActiveIndex(e.index);
                            // handleStatusChange(e?.index);
                            const selectedStatusId = statusList[e.index]?.id;
                            setSelectedStatus(statusList[e.index]);
                            setStatus(selectedStatusId);
                            setStatusId(selectedStatusId);
                            dispatch(setViewTaskID(null));
                            setPageNo(1);
                            const selectedStatusName = statusList[e?.index]?.name;
                            setSelectedStatusName(selectedStatusName);
                        }}
                    >
                        {statusList?.map((item: any, index: number) => {
                            return (
                                <TabPanel
                                    key={index}
                                    headerTemplate={(options: TabPanelHeaderTemplateOptions) => {
                                        return (
                                            <div
                                                className={`flex align-items-center gap-2 p-3`}
                                                style={{
                                                    cursor: 'pointer',
                                                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                                                    color: options.selected ? 'var(--primary-color)' : ''
                                                }}
                                                onClick={options.onClick}
                                            >
                                                <span className="font-bold white-space-nowrap">{item?.name}</span>
                                                <Badge value={count?.find((countItem: any) => countItem?.status === item?.name)?.count || 0} severity="info"></Badge>
                                            </div>
                                        );
                                    }}
                                >
                                    <MyTaskListIDMS
                                        statusName={selectedStatusName}
                                        taskList={tabledata}
                                        title={item?.name}
                                        setSelectedProducts={setSelectedProducts}
                                        selectedProducts={selectedProducts}
                                        setPageNo={setPageNo}
                                        setDataPerPage={setDataPerPage}
                                        pageNo={pageNo}
                                        dataPerPage={dataPerPage}
                                        totalRecords={totalRecords}
                                        onPageChange={onPageChange}
                                        setPageInput={setPageInput}
                                        pageInput={pageInput}
                                        setSort={setSort}
                                        sortOrder={sortOrder}
                                        setSortBy={setSortBy}
                                        sortBy={sortBy}
                                        setFetchTask={setFetchTask}
                                        fetchTask={fetchtask}
                                        reloadMyTasks={fetchMYTasks}
                                        selectedstatus={selectedstatus}
                                    ></MyTaskListIDMS>
                                </TabPanel>
                            );
                        })}
                    </TabView>
                </div>
            </div>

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
                    if (!filter) {
                        resetForm();
                        setFilter(false);
                        setPageNo(1);
                        setDates(null);
                        setCapturedDates(null);
                        setStepSearch('');
                    }
                }}
                closeOnEscape={false}
            >
                {loading && <Loader />}
                <div className="grid py-2">
                    <div className="col-12">
                        <form onSubmit={handleSubmit}>
                            <div className="p-fluid formgrid grid">
                                <div className="field col-12">
                                    <label htmlFor="department" className="text-900 font-semibold">
                                        Flow
                                    </label>
                                    <Dropdown
                                        // value={{
                                        //     name: 'ATIC',
                                        //     id: '344debed-15fc-43a4-bbd6-27e0cbbfcdd7'
                                        // }}
                                        value={values?.department}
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

                                {values?.department && (
                                    <div className="col-12 field mt-0">
                                        <label htmlFor="filetype" className="text-900 font-semibold">
                                            File Type
                                        </label>
                                        <Dropdown
                                            id="filetype"
                                            value={values?.fileType}
                                            onChange={handleChange}
                                            options={fileTypeOptions}
                                            optionLabel="name"
                                            placeholder=""
                                            className="w-full "
                                            name="fileType"
                                            filter
                                            showClear
                                            // disabled={!values?.departmentname}
                                        />
                                    </div>
                                )}
                                <div className="field col-12">
                                    <label htmlFor="file_name" className="text-900 font-semibold">
                                        File Number
                                    </label>
                                    <InputText id="file_name" type="text" name="file_number" value={values?.file_number} onChange={handleChange} />
                                </div>
                                {values?.department && (
                                    <div className="field col-12">
                                        <label htmlFor="division" className="text-900 font-semibold">
                                            Department
                                        </label>
                                        <Dropdown value={values?.division} name="division" onChange={handleChange} options={departmentoptions} optionLabel="name" placeholder="" className="w-full " filter showClear />
                                    </div>
                                )}
                                <div className="field col-12">
                                    <label htmlFor="team" className="text-900 font-semibold">
                                        Step
                                    </label>
                                    <Dropdown
                                        value={values?.step}
                                        name="step"
                                        onChange={handleChange}
                                        options={steps}
                                        optionLabel="name"
                                        placeholder=""
                                        className="w-full "
                                        filter
                                        onFilter={(event) => {
                                            setStepSearch(event?.filter);
                                        }}
                                    />
                                </div>

                                <div className="field col-12">
                                    <label htmlFor="priority" className="text-900 font-semibold">
                                        Priority
                                    </label>
                                    <Dropdown value={values?.priority} onChange={handleChange} name="priority" options={PriorityOptions} optionLabel="name" placeholder="" className="w-full " showClear />
                                </div>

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

                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Due Date </label>
                                    <Calendar ref={capturedCalendarRef} value={captureddates} onChange={handleCapturedDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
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
                                            setVisible(true);
                                            setFilter(false);
                                            setPageNo(1);
                                            setActiveIndex(0);
                                            setDates(null);
                                            setCapturedDates(null);
                                            setStepSearch('');
                                        }}
                                        // outlined
                                        // disabled={filter ? false : true}
                                    />
                                </div>
                                <div className="col-6">
                                    <Button
                                        type="button"
                                        className="w-full"
                                        label="Apply"
                                        onClick={() => {
                                            const isEmpty =
                                                !values?.file_number?.trim() &&
                                                !values?.fileType &&
                                                !values?.division &&
                                                !values?.step &&
                                                (!dates || dates.length === 0) &&
                                                (!captureddates || captureddates.length === 0) &&
                                                (!values?.priority || values?.priority === '') &&
                                                (!values?.watchers || values?.watchers.length === 0);

                                            if (isEmpty) {
                                                showError('Please select at least one filter before applying');
                                                return;
                                            }
                                            setVisible(false);
                                            setFilter(true);
                                            fetchMYTasks();
                                        }}
                                    />
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </Dialog>
            {/* <Dialog header="Create Task" draggable={false} visible={showTask} onHide={() => setShowTask(false)} style={{ width: '90vw' }}> */}
            {/* <CreateTask file={file} activeKey={activeKey} currentFolder={currentFolder}  /> */}

            {/* <CreateTask setShowTask={setShowTask} setcreatedTaskId={setcreatedTaskId} /> */}
            {/* </Dialog> */}
            {popUp && checkPermission('edit_task') && (
                <BulkEdit selectedProducts={selectedProducts} setSelectedProducts={setSelectedProducts} popUp={popUp} setPopUp={setPopUp} activeIndex={activeIndex} setActiveIndex={setActiveIndex} BulkEditHeaderElement={BulkEditHeaderElement} />
            )}
        </React.Fragment>
    );
};

export default MyTaskList;
