'use client';
import { Button } from 'primereact/button';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import TaskList from '@/app/(main)/idms/tasks/tasklist/TaskListIDMS';

import type { Demo, Page } from '@/types';
import { TabPanel, TabPanelHeaderTemplateOptions, TabView } from 'primereact/tabview';
import { Badge } from 'primereact/badge';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { DataTableFilterMeta } from 'primereact/datatable';
import { usePathname, useSearchParams } from 'next/navigation';
import BulkEdit from '../BulkEdit';
import { useRouter } from 'next/navigation';
import { commonService } from '@/app/helpers/common.service';
import Loader from '@/app/(main)/utilities/Loader';
import { debounce } from '@/app/helpers/debounce';
import useForm from '@/app/hooks/useForm';
import { TaskFilterValidation } from '@/app/hooks/validateRules';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import axios from 'axios';
import { getCookie } from '@/app/helpers/cookies';
import { setSelectedFoldersDetails, setSelectedTasks, setTaskDetails } from '@/store/slices/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import convertDateFormat, { ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { convertOnlyDateFormat } from '@/app/(main)/utilities/DateConverter';
import { Tooltip } from 'chart.js';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { AppDispatch, useAppSelector } from '@/store/page';
import { set } from 'date-fns';
import { MultiSelect } from 'primereact/multiselect';
import { createAllTask } from '@/store/slices/task.route.slice';

import { exportAllTasksThunk } from '@/store/slices/exportTaskSlice';

import { clearFilters } from '@/store/slices/filter.slice';

const TaskListDemo: Page = (props: any) => {
    const [todo, setTodo] = useState<Demo.Task[]>([]);
    const [completed, setCompleted] = useState<Demo.Task[]>([]);
    const [inProgress, setInProgress] = useState<Demo.Task[]>([]);
    const [inReview, setInReview] = useState<Demo.Task[]>([]);
    const [unAssigned, setUnassigned] = useState<Demo.Task[]>([]);
    const searchParams = useSearchParams();
    const [filterdataThunk, setFilterdataThunk] = useState<any>([]);
    const tabFromQuery = searchParams.get('tab') ?? '0';
    const initialTabIndex = parseInt(tabFromQuery, 10) || 0;
    // const { showDialog, tasks } = useContext(TaskContext);
    const [createdTaskId, setcreatedTaskId] = useState(null);
    const [watcherSearch, setWatcherSearch] = useState<string>('');
    const [stepSearch, setStepSearch] = useState<string>('');
    const [statusList, setStatusList] = useState<any>([]);
    const [visible, setVisible] = useState<boolean>(false);
    const [status, setStatus] = useState<string>();
    const [activeIndex, setActiveIndex] = useState(initialTabIndex);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [loading, setLoading] = useState<boolean>(false);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [tabledata, setTabledata] = useState<any>();
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [department, setDepartment] = useState<any>([]);
    const [count, setCount] = useState<any>();
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const [selectedProducts, setSelectedProducts] = useState<any>(null);
    const [fetchall, setFetchAll] = useState<boolean>(false);
    const [userlist, setUserlist] = useState<any>();
    const [taskoptions, setTaskoptions] = useState<any>();
    const [steps, setSteps] = useState<any>();
    const [filter, setFilter] = useState<boolean>(false);
    const [popUp, setPopUp] = useState<boolean>(false);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [filterdata, setFilterdata] = useState<any>();
    const [showTask, setShowTask] = useState<boolean>(false);
    const [dates, setDates] = useState<any>(null);
    const [captureddates, setCapturedDates] = useState<any>(null);
    const [fileTypeOptions, setFileTypeOptions] = useState<any>([]);
    const [searchInput, setSearchInput] = useState(''); // For the input value
    const searchRef = useRef<string>(''); // To track the latest search value
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // The value used for API calls
    const [selectedStatusName, setSelectedStatusName] = useState<any>('');

    const fromDashboard = searchParams.get('from') === 'dashboard';
    const filterss = useSelector((state: any) => state.alltaskfilters);
    const initialValue = useMemo(
        () => ({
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
            watchers: null,
            fileType: null,
            division: filterss?.department ? { id: filterss.department } : null
        }),
        [filterss?.department]
    );
    let userId: any = null;
    const initialData: any = getCookie('initial_data');
    if (initialData) {
        // const parsedData = JSON.parse(initialData);
        userId = initialData?.id;
    }

    //     const debouncedSearch = useCallback(
    //   debounce((searchValue: string) => {
    //     setSearchValue(searchValue);
    //     setPageNo(1); // Reset to first page when searching
    //   }, 500),
    //   []
    // );

    //       useEffect(() => {
    //     const newTabIndex = parseInt(searchParams.get('tab') ?? '0', 10) || 0;
    //     if (newTabIndex !== activeIndex) {
    //       setActiveIndex(newTabIndex);
    //     }
    //   }, [searchParams, activeIndex]);
    const pathname = usePathname(); // Get current route path
    const taskListRoute = '/idms/tasks'; // Adjust this to your actual endpoint

    // useEffect(() => {
    //     if (filterss?.department) {
    //         setUpdateValue('division', filterss.department);
    //     }
    // }, [filterss?.department]);

    useEffect(() => {
        if (filterss?.department) {
            setUpdateValue('division', filterss.department);
        } else {
            setUpdateValue('division', null);
        }
    }, [filterss?.department]);
    useEffect(() => {
        const timerId = setTimeout(() => {
            if (searchRef.current === searchInput) {
                setDebouncedSearchValue(searchInput);
                setPageNo(1); // Reset to first page when searching
            }
        }, 500); // 500ms delay

        return () => {
            clearTimeout(timerId);
        };
    }, [searchInput]);

    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const [searchvalue, setSearchValue] = useState<any>();
    const [departmentoptions, setDepartmentoptions] = useState<any>();
    const calendarRef = useRef<any>(null);
    const capturedCalendarRef = useRef<any>(null);
    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };
    const viewTaskStatus = useAppSelector((state: any) => state?.viewtask?.clickedTask?.status);
    const pageNumber = useAppSelector((state: any) => state?.viewtask?.clickedTask?.pageNo);

    // const dispatch = useDispatch();
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        const timer = setTimeout(() => {
            getWatchersList();
        }, 1000);

        return () => clearTimeout(timer);
    }, [watcherSearch]);

    const prevPathRef = useRef(pathname);

    useEffect(() => {
        // On mount, update the ref
        prevPathRef.current = pathname;
        return () => {
            // On unmount, check if we are LEAVING '/idms/tasks/all_tasks'
            if (prevPathRef.current === '/idms/tasks/all_tasks') {
                dispatch(clearFilters());
            }
        };
    }, [pathname, dispatch]);

    useEffect(() => {
        console.log('Current Redux filters:', filterss);
    }, [filterss]);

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
    }, []);
    // useEffect(() => {
    //     if (pageInput.trim() === '') {
    //         return; // Do not update pageNo if input is empty
    //     } else {
    //         setPageNo(Number(pageInput));
    //     }
    // }, [pageInput]);

    const convertReduxDateToDateObject = (reduxDate: string) => {
        if (!reduxDate) return null;

        const [datePart] = reduxDate.split(' ');
        const [month, day, year] = datePart.split('-');

        // Use zero-based month for Date constructor
        return new Date(Number(year), Number(month) - 1, Number(day));
    };

    useEffect(() => {
        if (filterss?.startDate || filterss?.endDate) {
            const startDate = convertReduxDateToDateObject(filterss.startDate);
            const endDate = convertReduxDateToDateObject(filterss.endDate);
            setDates([startDate, endDate]);
            setFilter(true);
        }
    }, [filterss, visible]); // Add visible to dependencies to reset when dialog opens

    useEffect(() => {
        if (statusList?.length && viewTaskStatus) {
            const selectedindex = statusList?.findIndex((item: any) => item.id === viewTaskStatus.id);
            if (selectedindex !== -1) {
                setActiveIndex(selectedindex);
                // setSelectedStatus(statusList[selectedindex]);
                setStatus(viewTaskStatus.id);

                setPageNo(pageNumber);

                // setStatusId(viewTaskStatus.id);
            }
        }
    }, [statusList, viewTaskStatus]);
    const filterdateformat = (dateString: any) => {
        const date = new Date(dateString);

        const mm = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const dd = String(date.getDate()).padStart(2, '0');
        const yyyy = date.getFullYear();

        const formattedDate = `${yyyy}-${mm}-${dd}`;
        return formattedDate;
    };

    const buildExportFilters = () => {
        const openTaskfilter: any = {
            status: status,
            watchers: values?.watchers?.map((item: any) => item.id)
        };

        const additionalFields = {
            assigned_to: values?.assigned_to?.id,
            file_number: filterdata?.file_number,
            step: filterdata?.step?.id,
            start_date: dates && dates[0] ? filterdateformat(dates[0]) : null,
            end_date: dates && dates[1] ? filterdateformat(dates[1]) : dates && dates[0] ? filterdateformat(dates[0]) : null,
            due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            priority: filterdata?.priority?.id,
            task_description: filterdata?.task_description?.name,
            department: filterdata?.department?.id,
            division: values?.division?.id,
            file_type: values?.fileType?.id
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });

        console.log('Export Filters:', additionalFields);
        return openTaskfilter;
    };

    const fetchAllTasks = (id?: any, externalFilterValues?: any) => {
        setLoading(true);
        setFilterdata(values);
        const watchersIds = values?.watchers?.map((item: any) => item.id);
        if (status || id) {
            const queryParams = new URLSearchParams({
                page: pageNo?.toString(), // Convert numbers to strings for URL parameters
                per_page: dataPerPage.toString(),

                sort_by: String(sortBy),
                sort_order: String(sortOrder),
                // search_by: 'file_number,task_name,task_description',
                // search_by: 'name', // search by task name, task description and file number
                search: debouncedSearchValue || ''
            }).toString();

            const formatReduxDate = (reduxDate: string) => {
                if (!reduxDate) return null;
                const [datePart] = reduxDate.split(' '); // Split date and time
                const [day, month, year] = datePart.split('-');
                return `${year}-${month}-${day}`; // Convert to YYYY-MM-DD
            };
            const openTaskfilter: any = {
                status: id || status,
                watchers: watchersIds
            };
            if (filterss?.startDate || filterss?.endDate) {
                openTaskfilter.start_date = formatReduxDate(filterss.startDate);
                openTaskfilter.end_date = formatReduxDate(filterss.endDate);
            }
            // Fall back to local date filters if no Redux dates
            else if (dates) {
                openTaskfilter.start_date = dates[0] ? filterdateformat(dates[0]) : null;
                openTaskfilter.end_date = dates[1] ? filterdateformat(dates[1]) : dates[0] ? filterdateformat(dates[0]) : null;
            }

            // if(filterss?.department) {
            //     // openTaskfilter.department = filterss?.department?.id;
            //     openTaskfilter.division = "goyalal";
            // }

            const additionalFields = {
                assigned_to: values?.assigned_to?.id,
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
                // department: values?.department?.id,
                division: values?.division?.id,
                file_type: values?.fileType?.id
            };
            Object.entries(additionalFields).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    openTaskfilter[key] = value;
                }
            });
            fetchCount();

            setFilterdataThunk(openTaskfilter);

            commonService
                .postServiceWithParams(
                    `/task/all-task`,
                    // `/task/my-task`,
                    {
                        filter: openTaskfilter
                    },
                    queryParams
                )
                .then((res) => {
                    setTabledata(res?.data?.results);

                    setTotalRecords(res?.data?.pagination?.total);
                    setLoading(false);
                    // setVisible(false);
                    setInitialLoad(false);
                })
                .catch((err) => {
                    setTotalRecords(0);
                    setTabledata([]);
                    setLoading(false);
                    setVisible(false);
                });
        } else {
            setLoading(false);
        }
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchAllTasks();
            fetchCount();
        }, 500); // Adjust delay (in ms) as needed

        return () => {
            clearTimeout(handler); // Cleanup to avoid unnecessary calls
        };
    }, [debouncedSearchValue]);

    useEffect(() => {
        fetchAllTasks();
    }, [filter, status, dataPerPage, pageNo, sortBy, sortOrder, fetchall, popUp, showTask]);
    // const handleDialogClose = () => {
    //     confirmDialog({
    //         message: 'Are you sure you want to close?',
    //         header: 'Confirmation',
    //         icon: 'pi pi-exclamation-circle',
    //         acceptLabel: 'Yes',
    //         rejectLabel: 'No',
    //         accept: () => setShowTask(false),
    //         reject: () => {} // Do nothing
    //     });
    // };

    // const fetchCount = () => {
    //     const openTaskfilter: any = {
    //         status: status,
    //         watchers: values?.watchers?.map((item: any) => item.id)
    //     };
    //     const additionalFields = {
    //         assigned_to: values?.assigned_to?.id,
    //         file_number: values?.file_number,
    //         step: values?.step?.id,
    //         // created_at: values?.created_at && convertDateFormat(values?.created_at),
    //         // due_date: values?.due_date && convertDateFormat(values?.due_date),
    //         start_date: dates && dates[0] ? filterdateformat(dates[0]) : null,
    //         end_date: dates && dates[1] ? filterdateformat(dates[1]) : dates && dates[0] ? filterdateformat(dates[0]) : null,
    //         due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
    //         due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,

    //         priority: values?.priority?.id,
    //         task_name: values.task_name,
    //         task_description: values?.task_description?.id,
    //         department: values?.department?.id,
    //         division: values?.division?.id,
    //         file_type: values?.fileType?.id
    //     };
    //     Object.entries(additionalFields).forEach(([key, value]) => {
    //         if (value !== undefined && value !== null && value !== '') {
    //             openTaskfilter[key] = value;
    //         }
    //     });
    //     const queryParams = new URLSearchParams({
    //         // search_by: 'name',
    //         search: debouncedSearchValue || ''
    //     }).toString();
    //     commonService
    //         .postServiceWithParams(`/task/count`, { filter: openTaskfilter }, queryParams)
    //         .then((res) => {
    //             setCount(res?.data);
    //         })
    //         .catch((err) => {});
    // };
    const fetchCount = () => {
        const openTaskfilter: any = {
            status: status,
            watchers: values?.watchers?.map((item: any) => item.id)
        };

        const additionalFields: {
            assigned_to: any;
            file_number: any;
            step: any;
            start_date: string | null;
            end_date: string | null;
            due_start_date: any;
            due_end_date: any;
            priority: any;
            task_name: any;
            task_description: any;
            department: any;
            division: any;
            file_type: any;
        } = {
            assigned_to: values?.assigned_to?.id,
            file_number: values?.file_number,
            step: values?.step?.id,
            start_date: null,
            end_date: null,
            due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            priority: values?.priority?.id,
            task_name: values.task_name,
            task_description: values?.task_description?.id,
            department: values?.department?.id,
            division: values?.division?.id,
            file_type: values?.fileType?.id
        };

        // Add Redux filterss start and end dates if present, overriding local dates
        if (filterss?.startDate || filterss?.endDate) {
            const formatReduxDate = (reduxDate: string) => {
                if (!reduxDate) return null;
                const [datePart] = reduxDate.split(' ');
                const [day, month, year] = datePart.split('-');
                return `${year}-${day}-${month}`;
            };

            additionalFields.start_date = filterss.startDate ? formatReduxDate(filterss.startDate) : null;
            additionalFields.end_date = filterss.endDate ? formatReduxDate(filterss.endDate) : null;
        } else if (dates) {
            additionalFields.start_date = dates[0] ? filterdateformat(dates[0]) : null;
            additionalFields.end_date = dates[1] ? filterdateformat(dates[1]) : dates[0] ? filterdateformat(dates[0]) : null;
        }

        // Add to openTaskfilter only non-empty fields
        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });

        // Include the department or division from filterss if present and not already added
        if (filterss?.department && !openTaskfilter.division) {
            openTaskfilter.division = filterss.department;
        }

        const queryParams = new URLSearchParams({
            search: debouncedSearchValue || '',
            type: 'all_task'
        }).toString();

        commonService
            .postServiceWithParams(`/task/count`, { filter: openTaskfilter }, queryParams)
            .then((res) => {
                setCount(res?.data);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        getStatusOptions();
        fetchCount();
        // fetchTasks();
        fetchUsers();
        getDrawers();
        getSteps();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            getSteps();
        }, 1000);

        return () => clearTimeout(timer);
    }, [stepSearch]);

    useEffect(() => {
        setSelectedProducts(null);
    }, [activeIndex]);
    // useEffect(() => {
    //     if (taskfromnotification?.status?.id) {
    //         setStatus(taskfromnotification?.status?.id);
    //     }
    // }, [taskfromnotification]);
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
        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: '100',
            search: stepSearch || ''
        }).toString();
        commonService
            .postServiceWithParams(`/steps/search`, {}, queryParams)
            .then((res) => {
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
    const fetchUsers = () => {
        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: '100'
        }).toString();
        commonService
            .postServiceWithParams(`/accounts/list`, {}, queryParams)
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.user_name,
                        id: item?.id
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
    const exportTaskSubmit = async (format: any) => {
        setLoading(true);
        const openTaskfilter: any = {
            status: status,
            watchers: values?.watchers?.map((item: any) => item.id)
        };

        const additionalFields = {
            assigned_to: values?.assigned_to?.id,
            file_number: filterdata?.file_number,
            step: filterdata?.step?.id,
            // created_at: filterdata?.created_at && convertDateFormat(filterdata?.created_at),
            // due_date: filterdata?.due_date && convertDateFormat(filterdata?.due_date),
            start_date: dates && dates[0] ? filterdateformat(dates[0]) : null,
            end_date: dates && dates[1] ? filterdateformat(dates[1]) : dates && dates[0] ? filterdateformat(dates[0]) : null,
            due_start_date: captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,
            due_end_date: captureddates && captureddates[1] ? filterdateformat(captureddates[1]) : captureddates && captureddates[0] ? filterdateformat(captureddates[0]) : null,

            priority: filterdata?.priority?.id,
            task_description: filterdata?.task_description?.name,
            department: filterdata?.department?.id,
            division: values?.division?.id,
            file_type: values?.fileType?.id
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/task/export-all-task?sort_by=${sortBy}&sort_order=${sortOrder}`; // Correct API endpoint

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
            downloadFile(csvResponse.data, `Export Task_${formattedDate}.${format === 'csv' ? `xlsx` : `pdf`}`, format === 'csv' ? 'text/csv' : 'application/pdf');

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');

            // showSuccess('CSV  downloaded successfully!');
        } catch (err: any) {
            showError('Failed to download files');
        } finally {
            setLoading(false);
        }
    };
    const router = useRouter();
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
    const BulkEditHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Bulk Edit</span>
        </div>
    );

    const Priority: any = [
        { name: '1', id: '1' },
        { name: '2', id: '2' },
        { name: '3', id: '3' },
        { name: '4', id: '4' },
        { name: '5', id: '5' }
    ];
    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.trim() === '' && value !== '') {
            return;
        }
        // setSearchValue(e.target.value);
        // const value = e.target.value;
        setSearchInput(value);
        searchRef.current = value;

        dispatch(setTaskDetails(null));

        // getStatusOptions();
    };
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    const tab1HeaderTemplate1 = (options: TabPanelHeaderTemplateOptions) => {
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

    const tab1HeaderTemplate2 = (options: TabPanelHeaderTemplateOptions) => {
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
                <span className="font-bold white-space-nowrap">In Progress</span>
                <Badge value={count?.in_progress ? count?.in_progress : 0} severity="info"></Badge>
            </div>
        );
    };

    const tab1HeaderTemplate3 = (options: TabPanelHeaderTemplateOptions) => {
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
                <span className="font-bold white-space-nowrap">In Review</span>
                <Badge value={count?.in_review ? count?.in_review : 0} severity="info"></Badge>
            </div>
        );
    };

    const tab1HeaderTemplate4 = (options: TabPanelHeaderTemplateOptions) => {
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
                <span className="font-bold white-space-nowrap">Completed</span>
                <Badge value={count?.completed ? count?.completed : ''} severity="info"></Badge>
            </div>
        );
    };

    const tabHeaderTemplate = (options: TabPanelHeaderTemplateOptions, tabCountObject: any, status: any) => {
        let tabCount: number = 0;
        const matchingItem = tabCountObject?.find((item: any) => item.id === status.id);
        if (matchingItem) {
            tabCount = matchingItem.count;
        }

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
                <span className="font-bold white-space-nowrap">{status.name}</span>
                <Badge value={tabCount} severity="info"></Badge>
            </div>
        );
    };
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
    // useEffect(() => {
    //     if (activeIndex === 0) {
    //         setStatus('unassigned');
    //         setSelectedProducts(null);
    //     } else if (activeIndex === 1) {
    //         setStatus('todo');
    //         setSelectedProducts(null);
    //     } else if (activeIndex === 2) {
    //         setStatus('in_progress');
    //         setSelectedProducts(null);
    //     } else if (activeIndex === 3) {
    //         setStatus('in_review');
    //         setSelectedProducts(null);
    //     } else {
    //         setStatus('completed');
    //         setSelectedProducts(null);
    //     }
    // }, [activeIndex]);
    // const { values, resetForm } = useForm(initialValue, fetchAllTasks, TaskFilterValidation);
    const filterCountTask = () => {
        fetchAllTasks();
        fetchCount();
    };
    const { values, handleSubmit, handleChange, resetForm, setUpdateValue } = useForm(initialValue, filterCountTask, TaskFilterValidation);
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
        if (values?.department?.id) {
            getDepartments();

            getFileType(values?.department?.id);
        } else {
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

        if (!values?.file_type) {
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
            <ConfirmDialog />

            <div className="card">
                <div className="flex justify-content-between align-items-center my-2 flex-wrap gap-4">
                    <span className="text-900 text-xl font-semibold">All Tasks</span>
                    <div className="flex gap-3">
                        {checkPermission('create_task') && (
                            <Button
                                className="font-semibold"
                                outlined
                                icon="pi pi-plus"
                                label="Create Task"
                                onClick={() => {
                                    router.push(`/idms/tasks/create_task`);
                                    dispatch(createAllTask());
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
                                onClick={fetchResults}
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
                                onClick={() => {
                                    const selectedStatusName = statusList[activeIndex]?.name;
                                    if (selectedStatusName?.toLowerCase() === 'completed') {
                                        showError("Can't edit tasks marked as Completed");
                                        return;
                                    }

                                    // 2. Check if all selected tasks are from the same division
                                    const divisionNames = selectedProducts?.map((task: any) => task?.division?.division_name);
                                    const allSameDivision = divisionNames?.every((name: string) => name === divisionNames[0]);

                                    if (!allSameDivision) {
                                        showWarning('All selected tasks must be in the same department');
                                        return;
                                    }
                                    bulkEditCheckAndOpen();
                                }}
                            />
                        )}

                        <span className="p-input-icon-left w-full sm:w-27rem flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText
                                value={searchInput}
                                onChange={onGlobalFilterChange1}
                                placeholder="Search by task id, file number, task description, task name"
                                title="Search by task id, file number, task description, task name"
                                className="w-full max-w-md"
                                style={{
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                            />
                        </span>
                        {/* {selectedProducts?.length > 0 && checkPermission('export_task') ? (
                            <Button
                                icon="pi pi-file-export"
                                tooltip="Export"
                                tooltipOptions={{
                                    position: 'bottom'
                                }}
                                //    outlined
                                onClick={() => (checkPermission('export_task') ? exportTaskSubmitselected() : showWarning("You don't have the required access to export"))}
                                // onClick={exportTaskSubmitselected}
                                visible={checkPermission('export_task')}
                            />
                        ) : ( */}
                        {/* <Button
                            icon="pi pi-file-export"
                            tooltip="Export All"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            outlined
                            onClick={() => (checkPermission('export_task') ? exportTaskSubmit() : showWarning("You don't have the required access to export"))}
                            visible={checkPermission('export_task')}
                            // onClick={exportTaskSubmit}
                        /> */}

                        <Button
                            type="button"
                            outlined
                            label="Export as xlsx"
                            icon="pi pi-upload"
                            onClick={() =>
                                checkPermission('export_task')
                                    ? dispatch(
                                          exportAllTasksThunk({
                                              format: 'csv',
                                              sortBy,
                                              sortOrder,
                                              filters: filterdataThunk
                                          })
                                      )
                                    : showWarning("You don't have the required access to export")
                            }
                            disabled={tabledata?.length < 1}
                        />
                        <Button
                            type="button"
                            outlined
                            label="Export as pdf"
                            icon="pi pi-upload"
                            onClick={() =>
                                checkPermission('export_task')
                                    ? dispatch(
                                          exportAllTasksThunk({
                                              format: 'pdf',
                                              sortBy,
                                              sortOrder,
                                              filters: filterdataThunk
                                          })
                                      )
                                    : showWarning("You don't have the required access to export")
                            }
                            disabled={tabledata?.length < 1}
                        />
                        {/* <Button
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
                        /> */}
                        {/* )} */}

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
                <div>
                    <TabView
                        activeIndex={activeIndex}
                        onTabChange={(e) => {
                            setActiveIndex(e.index);
                            // handleStatusChange(e?.index);
                            setPageNo(1);
                            const selectedStatusName = statusList[e?.index]?.name;
                            const selectedStatusId = statusList[e.index]?.id;
                            setStatus(selectedStatusId);
                            setSelectedStatusName(selectedStatusName);
                        }}
                    >
                        {statusList?.map((status: any) => (
                            <TabPanel key={status.id} headerTemplate={(options) => tabHeaderTemplate(options, count, status)}>
                                <TaskList
                                    statusName={selectedStatusName}
                                    taskList={tabledata}
                                    reloadFetchAllTask={fetchAllTasks}
                                    title={status.name}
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
                                    fetchall={fetchall}
                                    setFetchAll={setFetchAll}
                                ></TaskList>
                            </TabPanel>
                        ))}
                    </TabView>
                </div>
            </div>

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
                    if (!filter) {
                        resetForm();
                        setFilter(false);
                        setPageNo(1);
                        setDates(null);
                        setCapturedDates(null);
                        setStepSearch('');
                    }
                }}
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
                                    <Dropdown value={values?.department} name="department" onChange={handleChange} options={department} optionLabel="name" placeholder="" className="w-full " filter showClear disabled={true} />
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
                                    <Dropdown value={values?.priority} onChange={handleChange} name="priority" options={Priority} optionLabel="name" placeholder="" className="w-full " showClear />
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
                                    <label htmlFor="assigned_to" className="text-900 font-semibold">
                                        Assigned To
                                    </label>
                                    {/* <InputText id="assigned_to" type="text" /> */}
                                    <Dropdown value={values?.assigned_to} name="assigned_to" onChange={handleChange} options={userlist} optionLabel="name" placeholder="" className="w-full " filter showClear />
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
                                        maxSelectedLabels={1}
                                        className="w-full "
                                        filter
                                        onFilter={(event) => {
                                            setWatcherSearch(event?.filter);
                                        }}
                                    />
                                </div>
                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Date Initiated </label>
                                    <Calendar ref={calendarRef} value={dates} onChange={handleDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
                                </div>
                                <div className="field col-12">
                                    <label className="text-900 font-semibold">Due Date </label>
                                    <Calendar ref={capturedCalendarRef} value={captureddates} onChange={handleCapturedDateChange} selectionMode="range" readOnlyInput showButtonBar showIcon />
                                </div>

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
                                            dispatch(clearFilters());
                                            resetForm();
                                            // dispatch(clearFilters());
                                            setVisible(true);
                                            setFilter(false);
                                            setPageNo(1);
                                            setDates(null);
                                            setCapturedDates(null);
                                            setStepSearch('');
                                            setUpdateValue('division', null);
                                        }}
                                        // disabled={filter ? false : true}
                                        // outlined
                                    />
                                </div>
                                {/* {filter && (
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
                                )} */}
                                <div className="col-6">
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        label="Apply"
                                        onClick={(e) => {
                                            e.preventDefault();

                                            const isEmpty =
                                                (!values?.file_number || values.file_number.trim() === '') &&
                                                !values?.assigned_to &&
                                                (!dates || dates.length === 0) &&
                                                (!captureddates || captureddates.length === 0) &&
                                                !values?.flow &&
                                                !values?.fileType &&
                                                !values?.division &&
                                                !values?.step &&
                                                (!values?.watchers || values.watchers.length === 0) &&
                                                !values?.priority;

                                            if (isEmpty) {
                                                showError('Please select at least one filter before applying');
                                                return;
                                            }

                                            setVisible(false);
                                            setFilter(true);
                                            fetchAllTasks();
                                            fetchCount();
                                        }}
                                    />
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </Dialog>
            {/* <Dialog header="Create Task" draggable={false} visible={showTask} onHide={() => setShowTask(false)} style={{ width: '90vw' }}>

                <CreateTask setShowTask={setShowTask} setcreatedTaskId={setcreatedTaskId} />
                
            </Dialog> */}

            {popUp && checkPermission('edit_task') && (
                <BulkEdit
                    selectedProducts={selectedProducts}
                    setSelectedProducts={setSelectedProducts}
                    popUp={popUp}
                    setPopUp={setPopUp}
                    activeIndex={activeIndex}
                    setActiveIndex={setActiveIndex}
                    setStatus={setStatus}
                    BulkEditHeaderElement={BulkEditHeaderElement}
                    selectedStatusName={selectedStatusName}
                    from="all_tasks"
                />
            )}
        </React.Fragment>
    );
};

export default TaskListDemo;
