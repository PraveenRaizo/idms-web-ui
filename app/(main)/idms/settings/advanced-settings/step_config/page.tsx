'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { useAppSelector } from '@/store/page';
import useForm from '@/app/hooks/useForm';
import { StepsConfigValidation } from '@/app/hooks/validateRules';
import { debounce } from '@/app/helpers/debounce';
import { Menu } from 'primereact/menu';
import { MultiSelect } from 'primereact/multiselect';
import { Tooltip } from 'primereact/tooltip';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';

interface User {
    id: number;
    workflowname: string;
    department: string;
    version: string;
    lastmodifiedat: string;
    accessControl?: boolean;
}
interface FileMarkList {
    id: string;
    marker_label: string;
    marker_color: string;
}
interface Department {
    id: string;
    department_name: string;
    code: string;
    department_description: string;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    is_active: boolean;
    is_deleted: boolean;
}

interface Step {
    id: string;
    step_name: string;
    is_active: boolean;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    department: Department;
}
interface payload {
    id: any;
    is_active: boolean;
    is_delete: boolean;
}
const Steps = () => {
    const [loading, setLoading] = useState(false);

    const [steps, setsteps] = useState<FileMarkList[]>([]);
    const [filters, setFilters] = useState<any>(null);
    // const [sort, setSort] = useState({ field: 'version', order: 'asc' });
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [currentRow, setCurrentRow] = useState<any>(null);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [searchValue, setSearchValue] = useState('');
    const [ids, setIds] = useState<string>('');
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [isDialogVisible, setDialogVisible] = useState(false);
    const [viewStep, setViewStep] = useState<boolean>(false);
    const [isButtonName, setIsButtonName] = useState<boolean>(false);
    const [draweroptions, setDraweroptions] = useState<any>();
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [dataToDelete, setDataToDelete] = useState<any | null>();
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [selectedSteps, setSelectedSteps] = useState<FileMarkList[]>([]);
    const [departmentoptions, setDepartmentOptions] = useState<any>();
    const [departmentoptionsFilter, setDepartmentOptionsFilter] = useState<any>();
    const [useroptions, setUserOptions] = useState<any>();
    const [statusUserDropDown, setStatusUserDropDown] = useState<any>([]);
    let [filter, setFilter] = useState<any>(null);
    const [selectedFilter, setSelectedFilter] = useState<boolean>(false);
    const [visible, setVisible] = useState<boolean>(false);
    const [filterDrawer, setFilterDrawer] = useState<any>(null);
    const [filterDepartment, setFilterDepartment] = useState<any>(null);
    const [resetFilters, setResetFilters] = useState(false);

    const initialValue = {
        stepname: '',
        drawer: null,
        department: null,
        users: null
    };

    const router = useRouter();
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const settings = () => {
        router.push('/idms/settings?index=1');
    };

    const createStep = () => {
        router.push(`/idms/settings/advanced-settings/step_config/create`);
    };
    const deleteMultiple = async () => {
        if (selectedSteps.length === 0) {
            showError('No items selected.');
            return;
        }

        const stepIds = selectedSteps.map((item: { id: string }) => item.id);
        const payload = { step_ids: stepIds };

        try {
            const res = await commonService.postService(`/steps/delete-multiple`, payload);
            showSuccess(res?.message || 'Steps deleted successfully.');
            fetchList();
            setSelectedSteps([]);
        } catch (error: any) {
            showError(error?.message || 'Failed to delete steps.');
        }
    };
    const createStep1 = () => {
        setLoading(true);

        const body = {
            step_name: values?.stepname,
            department: values?.drawer?.id,
            users: values?.users?.map((user: any) => user.id) || [],
            division: values?.department?.id
        };

        commonService
            .postService('/steps/create', body)
            .then((res: any) => {
                showSuccess('Step created successfully');
                fetchList();
                setDialogVisible(false);
                resetForm();
            })
            .catch((error: any) => {
                console.error('Create step failed:', error);
                showError(error?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const updateStep = () => {
        setLoading(true);

        const body = {
            step_name: values?.stepname,
            department: values?.drawer?.id
        };

        commonService
            .patchService(`/steps/${ids}`, body)
            .then((res: any) => {
                showSuccess('Step updated successfully');
                fetchList();
                setDialogVisible(false);
                resetForm();
            })
            .catch((error: any) => {
                console.error('Update step failed:', error);
                showError(error?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleCreate = () => {
        if (isButtonName) {
            updateStep();
        } else {
            createStep1();
        }
    };

    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    // useEffect(() => {
    // }, []);
    useEffect(() => {
        fetchList();
        getDrawers();
    }, [dataPerPage, pageNo, sortBy, sortOrder]);
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchList();
            else {
                setPageNo(1);
                setPageInput('1');
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchValue]);

    const getDepartmentDetails = async () => {
        const params = {
            per_page: 50
        };
        commonService
            .postServiceWithParams(
                `/division/list`,
                {
                    filter: {
                        department: values?.drawer?.id || '',
                        //    file_type: id || ''
                        id: values?.department?.id || null
                    }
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

                // setUserOptions(accounts);
                setDepartmentOptions(result);
            })
            .catch((err) => {});
    };

    const getDepartmentDetailsFilter = async () => {
        const params = {
            per_page: 50
        };
        commonService
            .postServiceWithParams(
                `/division/list`,
                {
                    filter: {
                        department: filterDrawer?.id || ''
                        //    file_type: id || ''
                    }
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

                // setUserOptions(accounts);
                setDepartmentOptionsFilter(result);
            })
            .catch((err) => {});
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
                    setFilterDrawer(null);
                    setFilterDepartment(null);
                    // setFilterDrawer(null);
                    // setFilterFileType(null);
                    // setFilterCreatedBy(null);
                    setSelectedFilter(false);
                    setResetFilters(true);
                    // setResetTrigger(true); // 👈 fetch after filters reset
                    // setVisible(false); // Optional: close dialog on reset
                }}
            />

            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!filterDrawer && !filterDepartment) {
                        showError('Please select at least one filter');
                        return;
                    }

                    fetchList();
                    setSelectedFilter(true);
                    setVisible(false);
                }}
            />
        </div>
    );
    useEffect(() => {
        if (resetFilters) {
            fetchList(); // Call API
            setResetFilters(false); // Reset the trigger
        }
    }, [resetFilters]);

    const fetchList = async () => {
        setLoading(false);

        const body = {
            // search_by: 'name',
            // search: searchValue
            department: filterDrawer?.id || null,
            division: filterDepartment?.id || null
        };

        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder),

            search_by: 'name',
            search: searchValue || ''
            // ...(filterDrawer?.id ? { drawer_id: filterDrawer.id } : {}),
            // ...(filterDepartment?.id ? { department_id: filterDepartment.id } : {})
        }).toString();
        setLoading(true);

        const awaitPromise = commonService
            .postServiceWithParams(`/steps/search`, { filter: body }, queryParams)
            .then((res: any) => {
                // showSuccess(res?.message);
                setInitialLoad(false);
                setsteps(res?.data?.results);
                setTotalRecords(res?.data?.pagination?.total);
            })
            .catch((err: any) => {
                showError(err?.message);
            });
        await Promise.all([awaitPromise, delay(500)]);

        setLoading(false);
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(pageInput, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            } else {
                setPageInput(`${pageNo}`);
            }
        }
    };

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Allow only digits or empty string
        if (/^\d*$/.test(value)) {
            setPageInput(value);
        }
    };

    // const onSort = (e: any) => {
    //     setSort({ field: e.sortField, order: e.sortOrder === 1 ? 'ASC' : 'DESC' });
    // };
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };
    const handleSearchChange = (e: any) => {
        setSearchValue(e.target.value);
    };
    const header = (
        <>
            <div className="flex justify-content-between align-items-center">
                <h5>
                    Step <Tooltip target=".header-title" content={`Define Steps for the workflow which will be incorporated in the Department's workflow.`} position="right" />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3">
                    <div className="flex gap-2">
                        <span className="p-input-icon-left w-full  flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText
                                value={searchValue}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    handleSearchChange(e);
                                }}
                                // onKeyUp={onSearchKeyUp}
                                placeholder="Search by step name"
                                className="w-full sm:w-18rem"
                            />
                        </span>
                    </div>
                    <Button icon={selectedFilter ? 'pi pi-filter-slash' : 'pi pi-filter'} tooltip="Filter" tooltipOptions={{ position: 'bottom' }} outlined={selectedFilter ? false : true} onClick={() => setVisible(true)} />
                    {/* <Button
                        type="button"
                        icon="pi pi-trash"
                        label="Delete"
                        outlined
                        className="w-full sm:w-auto flex-order-0 sm:flex-order-1"
                        onClick={() => (checkPermission('edit_advanced_settings') ? deleteMultiple() : showWarning("You don't have the required access to delete"))}
                    /> */}
                    <Button
                        type="button"
                        icon="pi pi-plus"
                        label="Add Step"
                        outlined
                        className="w-full sm:w-auto flex-order-0 sm:flex-order-1"
                        onClick={() => (checkPermission('edit_advanced_settings') ? createStep() : showWarning("You don't have the required access to delete"))}
                    />
                </div>
            </div>
        </>
    );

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

    const handleDeleteConfirm = async (rowData: any) => {
        setDataToDelete(rowData);
        setDeleteConfirmVisible(true);
    };

    const getStepsDetails = async (rowdata: Step): Promise<void> => {
        setIds(rowdata?.id);
        try {
            const response = await commonService.getServices(`/steps/${rowdata.id}`);
            setUpdateValue('stepname', response?.data?.step_name);
            const dropdown = {
                id: response?.data?.department?.id,
                name: response?.data?.department?.department_name
            };
            setUpdateValue('drawer', dropdown);
            const divisiondropdown = {
                id: response?.data?.division?.id,
                name: response?.data?.division?.division_name
            };
            setUpdateValue('department', divisiondropdown);
            const userDropdown = response?.data?.accounts?.map((item: any) => {
                return {
                    id: item?.id,
                    name: item?.account_name
                };
            });
            const setDropDownList = userDropdown.map((item: any) => item.id);
            setStatusUserDropDown(setDropDownList);

            setUpdateValue('users', setDropDownList); // value for MultiSelect
            // setUpdateValue('users', userDropdown);
        } catch (error: any) {}
    };
    const onEditClick = (rowdata: Step): void => {
        setViewStep(true);
        // setIsButtonName(true);
        void getStepsDetails(rowdata);
    };
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        menu.current?.toggle(event);
        setCurrentRow(rowData);
    };
    const menu = useRef<Menu | null>(null);
    // const ActionTemplate = (rowData: any) => {
    //     const isDisabled = selectedSteps?.map((item: any) => {
    //         return item?.id;
    //     });
    //     const disableCount: any = isDisabled?.length > 1;
    //     const menuItems = [
    //         {
    //             label: 'View',
    //             icon: 'pi pi-eye',
    //             command: () => {
    //                 checkPermission('view_advanced_settings') ? onEditClick(currentRow) : showWarning("You don't have the required access to edit");
    //             }
    //         },
    //         {
    //             label: 'Delete',
    //             icon: 'pi pi-trash',
    //             command: () => (checkPermission('edit_advanced_settings') ? handleDeleteConfirm(currentRow) : showWarning("You don't have the required access to delete"))
    //         }
    //     ];
    //     return (
    //         <div
    //             className={`flex`}
    //             style={{
    //                 pointerEvents: disableCount > 0 ? 'none' : 'auto',
    //                 opacity: disableCount > 0 ? 0.5 : 1
    //             }}
    //         >
    //             <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
    //             <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
    //             {/* <Button icon="pi pi-pencil" className="p-button-text" onClick={() => (checkPermission('edit_advanced_settings') ? onEditClick(rowData) : showWarning("You don't have the required access to edit"))} />{' '}
    //             <Button icon="pi pi-trash" className="p-button-text" onClick={() => (checkPermission('edit_advanced_settings') ? handleDeleteConfirm(rowData) : showWarning("You don't have the required access to delete"))} /> */}
    //         </div>
    //     );
    // };
    // const ActionTemplate = (rowData: any) => {
    //     const router = useRouter();

    //     const menuItems = [
    //         {
    //             label: 'View',
    //             icon: 'pi pi-eye',
    //             command: () => router.push(`/idms/settings/advanced-settings/step_config/add?id=${rowData.id}&mode=view`)
    //         },
    //         {
    //             label: 'Edit',
    //             icon: 'pi pi-pencil',
    //             command: () => router.push(`/idms/settings/advanced-settings/step_config/add?id=${rowData.id}&mode=edit`)
    //         },
    //         {
    //             label: 'Delete',
    //             icon: 'pi pi-trash',
    //             command: () => {
    //                 // Your existing delete code here, e.g.:
    //                 // checkPermission(...) ? handleDeleteConfirm(rowData) : showWarning(...)
    //             }
    //         }
    //     ];

    //     return (
    //         <>
    //             <Button
    //                 type="button"
    //                 icon="pi pi-ellipsis-v"
    //                 rounded
    //                 text
    //                 onClick={(e) => menu.current?.toggle(e)}
    //             />
    //             <Menu model={menuItems} popup ref={menu} className="w-8rem" />
    //         </>
    //     );
    // };

    const ActionTemplate = (rowData: any) => {
        const router = useRouter();
        const menuRef = useRef<Menu>(null); // Create a ref for each row

        const menuItems = [
            {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => router.push(`/idms/settings/advanced-settings/step_config/add?id=${rowData.id}&mode=view`)
            },
            {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => router.push(`/idms/settings/advanced-settings/step_config/add?id=${rowData.id}&mode=edit`)
            },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    checkPermission('edit_advanced_settings') ? handleDeleteConfirm(rowData) : showWarning("You don't have the required access to delete");
                }
            }
        ];

        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" rounded text onClick={(e) => menuRef.current?.toggle(e)} />
                <Menu model={menuItems} popup ref={menuRef} className="w-8rem" />
            </>
        );
    };
    const DrawerTemplate = (rowData: any) => {
        return <div>{rowData?.department?.department_name ? rowData?.department?.department_name : '-'}</div>;
    };

    const DepartmentTemplate = (rowData: any) => {
        return <div>{rowData?.division ? rowData?.division?.division_name : '-'}</div>;
    };

    const ModifiedByBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Last Modified On</span>
                <p> {rowData.created_at ? convertDateFormat(rowData?.updated_at) : '-'}</p>
            </>
        );
    };
    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
    };

    const handleDelete = () => {
        setLoading(true);

        commonService
            .deleteService(`/steps/${dataToDelete?.id}`)
            .then((res) => {
                showSuccess(res?.message);
                fetchList();
            })
            .catch((err) => {
                showError(err?.message || 'Delete failed');
            })
            .finally(async () => {
                handleDeleteClose();
                setDataToDelete(null);
                await delay(500); // Optional delay for UX
                setLoading(false);
            });
    };

    const deleteConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleDeleteClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={handleDelete} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} draggable={false} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                <p>Do you really need to delete?</p>
            </Dialog>
        );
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
                setDraweroptions(result);
            })
            .catch((err) => {});
    };

    const onSelectionChange = (e: any) => {
        setSelectedSteps(e.value as FileMarkList[]);
    };

    const getUserList = async (id?: any) => {
        try {
            const response = await commonService.getServices(`/division/${id}`);
            const accounts = response?.data?.accounts?.map((item: any) => {
                return {
                    name: item?.account?.account_name,
                    id: item?.account?.id
                };
            });
            setUserOptions(accounts);
            // console.log('response1234', accounts);
        } catch (error: any) {}
    };
    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, handleCreate, StepsConfigValidation);
    useEffect(() => {
        if (values?.drawer) {
            setUpdateValue('department', null);
            setUpdateValue('users', null);
            getDepartmentDetails();
        }
    }, [values?.drawer]);

    useEffect(() => {
        getDepartmentDetails();
    }, []);
    useEffect(() => {
        if (values?.department?.id) {
            setUpdateValue('users', null);
            getUserList(values?.department?.id);
        }
    }, [values?.department?.id]);

    useEffect(() => {
        getDepartmentDetailsFilter();
    }, [filterDrawer]);

    return (
        <>
            <div className="p-4">
                {loading && <Loader />}
                {confirmDeleteDialog()}
                <div className="grid ">
                    <div className="col-12 ">
                        <div className="card p-0 ">
                            <DataTable
                                value={steps}
                                selectionMode={'multiple'}
                                selection={selectedSteps}
                                onSelectionChange={onSelectionChange}
                                onSort={sort}
                                sortField={sortBy}
                                sortOrder={sortOrder === 'ASC' ? 1 : -1}
                                header={header}
                                footer={footer1}
                                onPage={onPageChange}
                                filters={filters}
                                globalFilterFields={['step_name']}
                                onFilter={(e) => setFilters(e.filters)}
                            >
                                {/* <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column> */}
                                <Column field="step_name" header="Step Name" style={{ minWidth: '15rem' }} sortable></Column>
                                <Column header="Drawer" body={DrawerTemplate} field="drawer" style={{ minWidth: '15rem' }}></Column>
                                <Column header="Department" body={DepartmentTemplate} field="drawer" style={{ minWidth: '15rem' }}></Column>
                                <Column body={ModifiedByBodyTemplate} field="created_at" header="Last Modified On" sortable></Column>
                                <Column header="Action" body={ActionTemplate} style={{ minWidth: '10rem' }}></Column>
                            </DataTable>
                        </div>
                    </div>
                </div>
                {isDialogVisible && (
                    <Dialog
                        visible={isDialogVisible}
                        draggable={false}
                        style={{ width: '450px' }}
                        header={isButtonName ? 'Update Step' : 'Create Step'}
                        modal
                        // footer={MarkerFooter}
                        onHide={() => {
                            // setDialogVisible(false);
                            // resetForm();
                            router.push('/idms/settings/advanced-settings/step_config');
                        }}
                    >
                        {loading && <Loader />}

                        <form onSubmit={handleSubmit}>
                            <div className="flex justify-content-center flex-column gap-2">
                                <label htmlFor="stepname" className="font-semibold">
                                    Step Name <span className="text-red-500">*</span>
                                </label>
                                <InputText
                                    id="stepname"
                                    maxLength={20}
                                    name="stepname"
                                    value={values?.stepname}
                                    onChange={(e: any) => {
                                        const value = e.target.value;
                                        if (value.trim() === '' && value !== '') {
                                            return;
                                        }
                                        handleChange(e);
                                    }}
                                    className={`w-full ${errors.stepname ? 'p-invalid' : ''}`}
                                />
                                {errors?.stepname && <small className="p-error">{errors?.stepname}</small>}

                                <label htmlFor="drawer" className="mt-2 font-semibold">
                                    Drawer <span className="text-red-500">*</span>
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <Dropdown
                                        value={values?.drawer}
                                        id="drawer"
                                        name="drawer"
                                        onChange={handleChange}
                                        options={draweroptions}
                                        optionLabel="name"
                                        placeholder="Select a drawer"
                                        className={`w-full ${errors.drawer ? 'p-invalid' : ''}`}
                                        filter
                                        showClear
                                    />
                                </div>
                                {errors?.drawer && <small className="p-error">{errors?.drawer}</small>}
                                <label htmlFor="department" className="mt-2 font-semibold">
                                    Department <span className="text-red-500">*</span>
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <Dropdown
                                        value={values?.department}
                                        id="department"
                                        name="department"
                                        onChange={handleChange}
                                        options={departmentoptions}
                                        optionLabel="name"
                                        placeholder="Select a Department"
                                        className={`w-full ${errors.department ? 'p-invalid' : ''}`}
                                        disabled={!values?.drawer}
                                        filter
                                        showClear
                                    />
                                </div>
                                {errors?.department && <small className="p-error">{errors?.department}</small>}
                                <label htmlFor="users" className="mt-2 font-semibold">
                                    Users <span className="text-red-500">*</span>
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <MultiSelect
                                        value={values?.users}
                                        id="users"
                                        name="users"
                                        onChange={handleChange}
                                        options={useroptions}
                                        optionLabel="name"
                                        placeholder="Select a User"
                                        className={`w-full ${errors.users ? 'p-invalid' : ''}`}
                                        disabled={!values?.department}
                                        maxSelectedLabels={1}
                                        filter
                                        showClear
                                    />
                                </div>
                                {errors?.users && <small className="p-error">{errors?.users}</small>}
                            </div>
                            <div className="flex justify-content-end mt-2">
                                <Button type="submit" label={isButtonName ? 'Update' : 'Save'} />
                            </div>
                        </form>
                    </Dialog>
                )}

                <Dialog
                    visible={visible}
                    draggable={false}
                    modal
                    header={headerElement}
                    footer={footerContent}
                    style={{ width: '35rem', maxHeight: '80vh' }}
                    onHide={() => {
                        if (!visible) return;
                        setVisible(false);
                        setFilter(null); // if you're using it elsewhere
                        setFilterDrawer(null);
                        setFilterDepartment(null);
                    }}
                >
                    <div className="formgrid grid gap-3 py-2">
                        {/* Drawer Filter */}
                        <div className="field col-12">
                            <label htmlFor="drawer" className="font-semibold">
                                Drawer
                            </label>
                            <Dropdown
                                id="drawer"
                                name="drawer"
                                value={filterDrawer}
                                onChange={(e) => setFilterDrawer(e.value)} // ✅ Update value
                                options={draweroptions}
                                optionLabel="name"
                                placeholder="Select a Drawer"
                                className="w-full"
                            />
                        </div>

                        {/* Department Filter */}
                        <div className="field col-12">
                            <label htmlFor="department" className="font-semibold">
                                Department
                            </label>
                            <Dropdown
                                id="department"
                                name="department"
                                value={filterDepartment}
                                onChange={(e) => setFilterDepartment(e.value)} // ✅ Update value
                                options={departmentoptionsFilter}
                                optionLabel="name"
                                placeholder="Select a Department"
                                className="w-full"
                                disabled={!filterDrawer}
                            />
                        </div>
                    </div>
                </Dialog>

                {viewStep && (
                    <Dialog
                        visible={viewStep}
                        draggable={false}
                        style={{ width: '450px' }}
                        header={'View Step'}
                        modal
                        // footer={MarkerFooter}
                        onHide={() => {
                            setViewStep(false);
                            resetForm();
                        }}
                    >
                        {loading && <Loader />}

                        <form onSubmit={handleSubmit}>
                            <div className="flex justify-content-center flex-column gap-2">
                                <label htmlFor="stepname" className="font-semibold">
                                    Step Name
                                </label>
                                <InputText placeholder="Step Name" id="stepname" maxLength={20} name="stepname" value={values?.stepname} onChange={handleChange} className={`w-full ${errors.stepname ? 'p-invalid' : ''}`} disabled />
                                {errors?.stepname && <small className="p-error">{errors?.stepname}</small>}

                                <label htmlFor="drawer" className="mt-2 font-semibold">
                                    Drawer
                                </label>
                                <div className="p-inputgroup flex-1">
                                    {/* <Dropdown
                                        value={values?.drawer}
                                        id="drawer"
                                        name="drawer"
                                        onChange={handleChange}
                                        options={draweroptions}
                                        optionLabel="name"
                                        placeholder="Select a drawer"
                                        className={`w-full ${errors.stepname ? 'p-invalid' : ''}`}
                                        filter
                                        showClear
                                    /> */}
                                    <InputText placeholder="Drawer" id="drawer" maxLength={20} name="drawer" value={values?.drawer?.name} onChange={handleChange} disabled className={`w-full ${errors.drawer ? 'p-invalid' : ''}`} />
                                </div>
                                {errors?.drawer && <small className="p-error">{errors?.drawer}</small>}
                                <label htmlFor="department" className="mt-2 font-semibold">
                                    Department
                                </label>
                                <div className="p-inputgroup flex-1">
                                    {/* <Dropdown
                                        value={values?.department}
                                        id="department"
                                        name="department"
                                        onChange={handleChange}
                                        options={departmentoptions}
                                        optionLabel="name"
                                        placeholder="Select a Department"
                                        className={`w-full ${errors.department ? 'p-invalid' : ''}`}
                                        disabled={!values?.drawer}
                                        filter
                                        showClear
                                    /> */}
                                    <InputText placeholder="Department" id="department" maxLength={20} name="department" value={values?.department?.name} onChange={handleChange} disabled />
                                </div>
                                {errors?.department && <small className="p-error">{errors?.department}</small>}
                                <label htmlFor="users" className="mt-2 font-semibold">
                                    Users
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <MultiSelect
                                        value={statusUserDropDown}
                                        id="users"
                                        name="users"
                                        onChange={handleChange}
                                        options={useroptions}
                                        optionLabel="name"
                                        optionValue="id" // 👈 important if value is an array of ids
                                        className={`w-full ${errors.users ? 'p-invalid' : ''}`}
                                        filter
                                        maxSelectedLabels={1}
                                    />
                                </div>
                                {errors?.users && <small className="p-error">{errors?.users}</small>}
                            </div>
                            {/* <div className="flex justify-content-end mt-2">
                                <Button type="submit" label={isButtonName ? 'Update' : 'Submit'} />
                            </div> */}
                        </form>
                    </Dialog>
                )}
            </div>
        </>
    );
};

export default Steps;
