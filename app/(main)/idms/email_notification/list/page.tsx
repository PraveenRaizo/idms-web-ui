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
import { emailNotificationValidation } from '@/app/hooks/validateRules';
import { debounce } from '@/app/helpers/debounce';
import { Menu } from 'primereact/menu';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputSwitch } from 'primereact/inputswitch';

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
const FileMarker = () => {
    const [loading, setLoading] = useState(false);

    const [steps, setsteps] = useState<FileMarkList[]>([]);

    // const [sort, setSort] = useState({ field: 'version', order: 'asc' });
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [currentRow, setCurrentRow] = useState<any>(null);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(10);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [searchValue, setSearchValue] = useState('');
    const [ids, setIds] = useState<string>('');
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [isDialogVisible, setDialogVisible] = useState(false);
    const [isButtonName, setIsButtonName] = useState<boolean>(false);
    const [draweroptions, setDraweroptions] = useState<any>();
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [dataToDelete, setDataToDelete] = useState<any | null>();
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [selectedSteps, setSelectedSteps] = useState<FileMarkList[]>([]);
    const [visible, setVisible] = useState<boolean>(false);
    const [context, setContext] = useState('');
    let [filter, setFilter] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [rowToToggle, setRowToToggle] = useState<any | null>();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [toggleWarningdialogVisible, setToggleWarningDialogVisible] = useState<boolean>(false);
    const [isDeactivateAttempted, setDeactivateAttempted] = useState<boolean>(false);
    const initialValue = {
        notification: '',
        subject: '',
        triggerNotification: null,
        recipients: null,
        drawer: null,
        departments: null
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
        setDialogVisible(true);
        setIsButtonName(false);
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

    const fetchAccounts = async () => {
        setIsLoading(true);
        const params = {};

        const apiCallPromise = await commonService
            .postServiceWithParams(`/accounts/list`, {}, params)
            .then((res) => {
                const mappedUsers =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        user_name: item.user_name,
                        account_name: item.account_name
                    })) || [];
                setUsers(mappedUsers);
                setIsLoading(false);
            })
            .catch((error) => {
                showError(error.message);
                setIsLoading(false);
            });
    };
    const createStep1 = () => {
        setLoading(true);

        const body = {
            step_name: values?.stepname,
            department: values?.drawer?.id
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

    const fetchList = async () => {
        setLoading(false);

        const body = {
            // search_by: 'name',
            // search: searchValue
        };

        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder),

            search_by: 'name',
            search: searchValue || ''
        }).toString();
        setLoading(true);

        const awaitPromise = commonService
            .postServiceWithParams(`/steps/search`, {}, queryParams)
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
    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Reset" onClick={() => {}}></Button>
            <Button className="flex-1" label="Apply" onClick={() => {}}></Button>
        </div>
    );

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
        setPageInput(e.target.value);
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
                <h5>Email Notification</h5>
                <div className="flex gap-3">
                    <div className="flex gap-3">
                        <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText
                                value={searchValue}
                                onChange={(e) => {
                                    handleSearchChange(e);
                                }}
                                // onKeyUp={onSearchKeyUp}
                                placeholder="Search here"
                                className="w-full sm:w-18rem"
                            />
                        </span>
                    </div>
                    <Button
                        type="button"
                        icon="pi pi-filter"
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined
                        onClick={() => {
                            fetchAccounts();
                            setVisible(true);
                        }}
                    />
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
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="priority">Created By</label>
                                        <Dropdown value={filter} onChange={(e: any) => setFilter(e.value)} options={users} optionLabel="account_name" placeholder="" className="w-full " />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog>
                    <Button
                        type="button"
                        icon="pi pi-plus"
                        label="Add Email Notification"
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
        } catch (error: any) {}
    };

    const onEditClick = (rowdata: Step): void => {
        setDialogVisible(true);
        setIsButtonName(true);
        void getStepsDetails(rowdata);
    };
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        menu.current?.toggle(event);
        setCurrentRow(rowData);
    };
    const confirmToggle = (rowData: any) => {
        if (!rowData.is_active) {
            setRowToToggle(rowData);
            setToggleWarningDialogVisible(true);
        } else {
            setDeactivateAttempted(true);
            setToggleWarningDialogVisible(true);
        }
    };
    const menu = useRef<Menu | null>(null);
    const ActionTemplate = (rowData: any) => {
        const isDisabled = selectedSteps?.map((item: any) => {
            return item?.id;
        });
        const disableCount: any = isDisabled?.length > 1;
        const menuItems = [
            {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => {
                    checkPermission('edit_advanced_settings') ? onEditClick(currentRow) : showWarning("You don't have the required access to edit");
                }
            },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => (checkPermission('edit_advanced_settings') ? handleDeleteConfirm(currentRow) : showWarning("You don't have the required access to delete"))
            }
        ];
        return (
            <div
                className={`flex`}
                style={{
                    pointerEvents: disableCount > 0 ? 'none' : 'auto',
                    opacity: disableCount > 0 ? 0.5 : 1
                }}
            >
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
                {/* <Button icon="pi pi-pencil" className="p-button-text" onClick={() => (checkPermission('edit_advanced_settings') ? onEditClick(rowData) : showWarning("You don't have the required access to edit"))} />{' '}
                <Button icon="pi pi-trash" className="p-button-text" onClick={() => (checkPermission('edit_advanced_settings') ? handleDeleteConfirm(rowData) : showWarning("You don't have the required access to delete"))} /> */}
            </div>
        );
    };

    const DrawerTemplate = (rowData: any) => {
        return <div>{rowData?.department?.department_name}</div>;
    };
    const accessControlTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.is_active} onChange={(e: { value: boolean }) => (checkPermission('edit_general_settings') ? confirmToggle(rowData) : showWarning("You don't have the required access to edit"))} />;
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
    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, handleCreate, emailNotificationValidation);

    return (
        <>
          
            <div>
                {loading && <Loader />}
                {confirmDeleteDialog()}
                <div className="grid ">
                    <div className="col-12 ">
                        <div className="card p-0 ">
                            <DataTable value={steps} onSort={sort} sortField={sortBy} sortOrder={sortOrder === 'ASC' ? 1 : -1} header={header} footer={footer1} onPage={onPageChange}>
                                <Column field="step_name" header="Steps" style={{ minWidth: '5rem' }} sortable></Column>
                                <Column header="Trigger Notification" body={DrawerTemplate} field="triggerNotification" style={{ minWidth: '15rem' }}></Column>
                                <Column field="is_active" body={accessControlTemplate} header="Status" style={{ minWidth: '5rem' }}></Column>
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
                        header={isButtonName ? 'Update Email Notification' : 'Create Email Notification'}
                        modal
                        // footer={MarkerFooter}
                        onHide={() => {
                            setDialogVisible(false);
                            resetForm();
                        }}
                    >
                        {loading && <Loader />}

                        <form onSubmit={handleSubmit}>
                            <div className="flex justify-content-center flex-column gap-2">
                                <label htmlFor="notification" className="font-semibold">
                                    Notification Label
                                </label>
                                <InputText placeholder="Notification" id="notification" maxLength={20} name="notification" value={values?.notification} onChange={handleChange} className={`w-full ${errors.notification ? 'p-invalid' : ''}`} />
                                {errors?.notification && <small className="p-error">{errors?.notification}</small>}
                                <label htmlFor="subject" className="font-semibold">
                                    Subject
                                </label>
                                <InputText placeholder="Subject" id="subject" maxLength={20} name="subject" value={values?.subject} onChange={handleChange} className={`w-full ${errors.subject ? 'p-invalid' : ''}`} />
                                {errors?.subject && <small className="p-error">{errors?.subject}</small>}
                                <label htmlFor="drawer" className="mt-2 font-semibold">
                                    Drawer
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <Dropdown value={values?.drawer} name="drawer" onChange={handleChange} options={draweroptions} optionLabel="name" placeholder="Select a drawer" className={`w-full ${errors.drawer ? 'p-invalid' : ''}`} />
                                </div>
                                {errors?.drawer && <small className="p-error">{errors?.drawer}</small>}
                                <label htmlFor="department" className="mt-2 font-semibold">
                                    Department
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <Dropdown
                                        value={values?.department}
                                        name="department"
                                        onChange={handleChange}
                                        options={draweroptions}
                                        optionLabel="name"
                                        placeholder="Select a Department"
                                        className={`w-full ${errors.department ? 'p-invalid' : ''}`}
                                    />
                                </div>
                                {errors?.department && <small className="p-error">{errors?.department}</small>}
                                <label htmlFor="triggerNotification" className="mt-2 font-semibold">
                                    Trigger Condition
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <Dropdown
                                        value={values?.triggerNotification}
                                        name="triggerNotification"
                                        onChange={handleChange}
                                        options={draweroptions}
                                        optionLabel="name"
                                        placeholder="Select a Trigger Condition"
                                        className={`w-full ${errors.triggerNotification ? 'p-invalid' : ''}`}
                                    />
                                </div>
                                {errors?.triggerNotification && <small className="p-error">{errors?.triggerNotification}</small>}
                                <label htmlFor="recipients" className="mt-2 font-semibold">
                                    Recipients
                                </label>
                                <div className="p-inputgroup flex-1">
                                    <Dropdown
                                        value={values?.recipients}
                                        name="recipients"
                                        onChange={handleChange}
                                        options={draweroptions}
                                        optionLabel="name"
                                        placeholder="Select Recipients"
                                        className={`w-full ${errors.recipients ? 'p-invalid' : ''}`}
                                    />
                                </div>
                                {errors?.recipients && <small className="p-error">{errors?.recipients}</small>}
                                <div>
                                    <label htmlFor="context">Context</label>

                                    <InputTextarea
                                        id="context"
                                        className="mt-2 w-full"
                                        value={context}
                                        onChange={(e: any) => {
                                            setContext(e?.target?.value);
                                        }}
                                        rows={5}
                                        cols={30}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-content-end mt-2">
                                <Button type="submit" label={isButtonName ? 'Update' : 'Submit'} />
                            </div>
                        </form>
                    </Dialog>
                )}
            </div>
        </>
    );
};

export default FileMarker;
