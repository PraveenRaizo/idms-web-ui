'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';

import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import { InputTextarea } from 'primereact/inputtextarea';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';

export default function TemplateDemo() {
    const [departmentOptions, setDepartmentOptions] = useState<any[]>([]);
    const [folderTypeOptions, setFolderTypeOptions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [visible, setVisible] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [viewvisible, setViewvisible] = useState<boolean>(false);
    const [departmentName, setDepartmentName] = useState<any>();
    const [code, setCode] = useState<any>('');
    const [description, setDescription] = useState<any>();
    const [error, setError] = useState<string>('');
    const [errorCode, setErrorCode] = useState<string>('');
    const [errorDrawerName, setErrorDrawerName] = useState<string>('');
    const [errorFolderType, setErrorFolderType] = useState<string>('');

    const [departmentsData, setDepartmentsData] = useState<any[]>([]);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [edit, setEdit] = useState<boolean>(false);
    const router = useRouter();
    const [currentRow, setCurrentRow] = useState<any>(null);

    const [pageNo, setPageNo] = useState<number>(1);
    let [filter, setFilter] = useState<any>(null);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [departmentValue, setDepartmentValue] = useState(null);
    const [folderValue, setFolderValue] = useState(null);
    const [buttonName, setButtonName] = useState('');
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [sortOrder, setSort] = useState<string>('desc');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };

    const handleAddDepartment = () => {
        // router.push('/idms/departments/add');
        setButtonName('Save');
        setViewvisible(true);
    };
    const onGlobalFilterChange = (e: any) => {
        setGlobalFilterValue(e.target.value);
    };

    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    useEffect(() => {
        getDepartmentDetails();
    }, []);
    const menu = useRef<Menu | null>(null);

    const getDepartmentDetails = async () => {
        try {
            const response = await commonService.getServices('/department/list-all');
            const options = response?.data?.map((item: any) => {
                const { id, department_name } = item;
                return {
                    label: department_name,
                    value: id
                };
            });
            setDepartmentOptions(options);
        } catch (error: any) {}
    };

    const getFolderType = async (id: any) => {
        try {
            const response = await commonService.postService('/folder-type/list-department-folder-type', { department: id });
            const options = response?.data?.map((item: any) => {
                const { id, name } = item;
                return {
                    label: name,
                    value: id
                };
            });
            setFolderTypeOptions(options);
        } catch (error: any) {}
    };
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        menu.current?.toggle(event);
        setCurrentRow(rowData);
    };
    const deleteLossType = () => {
        setIsLoading(true);
        const apiCallPromise = commonService
            .deleteService(`/loss-type/${currentRow?.id}`)
            .then((res) => {
                showSuccess('Loss Type deleted successfully');
                setDeleteConfirmVisible(false);
                fetchDepartments();
                setIsLoading(false);
            })
            .catch((err: any) => {
                setIsLoading(false);
                showError(err?.message);
            });
    };

    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
    };
    useEffect(() => {
        if (filter === null) {
            fetchDepartments();
        }
    }, [filter]);
    const deleteConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleDeleteClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={deleteLossType} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };

    const actionTemplate = (rowData: any) => {
        const menuItems = [
            {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => {
                    setViewvisible(true);
                    setEdit(true);
                    getLossTypeDetails();
                    setButtonName('Update');
                }
            },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    setDeleteConfirmVisible(true);
                }
            }
        ];
        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
    };

    const TeamBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                {rowData.name}
            </>
        );
    };
    const TeamDrawerTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                {rowData.department.department_name}
            </>
        );
    };
    const CreatedByTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.created_by?.account_name}
            </>
        );
    };

    const convertDataFormat = (data: any) => {
        const date = new Date(data);

        const localTime = date.toLocaleString('en-US', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false // Use 24-hour format
        });

        const formattedDate = localTime.replace(',', '').replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$1-$2-$3');
        return formattedDate;
    };

    const CodeBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Code</span>
                <p> {rowData.code}</p>
            </>
        );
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
                    setFilter(null);
                    setVisible(false);
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    fetchDepartments();
                    setVisible(false);
                }}
            ></Button>
        </div>
    );

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>
                    Loss Type{' '}
                    <Tooltip
                        target=".header-title"
                        content={`Group users under drawers to manage drawer-specific tasks, 
                            workflows, and document access.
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
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined
                        onClick={() => setVisible(true)}
                    />
                    <Button type="button" icon="pi pi-plus" label="Add Loss Type" outlined className="w-full sm:w-auto flex-order-0 sm:flex-order-1" onClick={handleAddDepartment} />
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
                                        <label htmlFor="priority">Drawer</label>
                                        <Dropdown value={filter} options={departmentOptions} placeholder="" onChange={(e: DropdownChangeEvent) => setFilter(e.value)} className="w-full" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog>
                </div>
            </div>
        );
    };

    const header1 = renderHeader1();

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
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            return (
                <div className="flex flex-wrap gap-3 align-items-center">
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '140px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
                    </span>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={currentPage.toString()} tooltip={pageInputTooltip} onChange={onPageInputChange} />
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
    const onCloseValidate = () => {
        {
            setError('');
            setErrorCode('');
            setErrorDrawerName('');
            setErrorFolderType('');
            setDepartmentName('');
            setDescription('');
            setCode('');
            setDepartmentValue(null);
            setFolderValue(null);
        }
    };
    const updateLossType = () => {
        if (error) return;
        if (errorCode) return;
        if (errorDrawerName) return;
        if (errorFolderType) return;
        let hasError = false;

        if (!departmentName) {
            setError('Please enter the Department name');
            hasError = true;
        } else {
            setError('');
        }
        if (!code) {
            setErrorCode('Please enter the Code');
            hasError = true;
        } else {
            setErrorCode('');
        }
        if (folderValue === null) {
            setErrorFolderType('Please select the Folder Type');
            hasError = true;
        } else {
            setErrorFolderType('');
        }

        if (departmentValue === null) {
            setErrorDrawerName('Please select the Drawer');
            hasError = true;
        } else {
            setErrorDrawerName('');
        }

        if (hasError) return;
        setIsLoading(true);
        commonService
            ?.patchService(`/loss-type/${currentRow.id}`, {
                name: departmentName,
                code: code,
                department: departmentValue,
                folder_type: folderValue
            })
            .then((res) => {
                fetchDepartments();
                showSuccess(res?.message);
                setViewvisible(false);
                onCloseValidate();
                setEdit(false);
                setIsLoading(false);
            })
            .catch((err) => {
                showError(err?.msg);
                setIsLoading(false);
            });
    };

    const addLossType = () => {
        if (error) return;
        if (errorCode) return;
        if (errorDrawerName) return;
        if (errorFolderType) return;

        let hasError = false;
        if (!departmentName) {
            setError('Please enter the Department name');
            hasError = true;
        } else {
            setError('');
        }
        if (!code) {
            setErrorCode('Please enter the Code');
            hasError = true;
        } else {
            setErrorCode('');
        }
        if (folderValue === null) {
            setErrorFolderType('Please select the Folder Type');
            hasError = true;
        } else {
            setErrorFolderType('');
        }

        if (departmentValue === null) {
            setErrorDrawerName('Please select the Drawer');
            hasError = true;
        } else {
            setErrorDrawerName('');
        }

        if (hasError) return;

        const body = {
            name: departmentName,
            code: code,
            department: departmentValue,
            folder_type: folderValue
        };
        setIsLoading(true);
        const apiPromiseawait = commonService
            .postService('/loss-type', body)
            .then((res) => {
                fetchDepartments();
                showSuccess(res?.message);
                setViewvisible(false);
                onCloseValidate();
                setIsLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setIsLoading(false);
            });
    };

    const getLossTypeDetails = () => {
        commonService
            .getServices(`/loss-type/${currentRow?.id}`)
            .then((res) => {
                setDepartmentName(res.data.name);
                setCode(res.data.code);
                setFolderValue(res.data.folder_type.id);
                setDepartmentValue(res.data.department.id);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        fetchDepartments();
    }, [pageNo, sortOrder, sortBy, dataPerPage, globalFilterValue]);

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} draggable={false} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                <p>Do you really need to delete?</p>
            </Dialog>
        );
    };

    const fetchDepartments = async () => {
        await commonService
            .postServiceWithParams(
                '/loss-type/list',
                { filter: { department: filter } },
                {
                    per_page: dataPerPage.toString(),
                    page: pageNo.toString(),
                    sort_by: sortBy,
                    sort_order: sortOrder,
                    search: globalFilterValue
                }
            )
            .then((res) => {
                setDepartmentsData(res.data.results);
                setTotalRecords(res?.data?.pagination?.total || 0);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };
    return (
        <>
            {confirmDeleteDialog()}
            {isLoading && <Loader />}
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={departmentsData}
                            rows={5}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                            rowsPerPageOptions={[5, 10, 25]}
                            totalRecords={totalRecords}
                            dataKey="id"
                            stripedRows
                            rowHover
                            responsiveLayout="scroll"
                            emptyMessage="No Result Found."
                            header={header1}
                            footer={footer1}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'asc' ? 1 : -1}
                            onSort={sort}
                        >
                            <Column body={TeamBodyTemplate} field="name" header="Name" sortable></Column>
                            <Column body={TeamDrawerTemplate} field="department_name" header="Drawer" sortable></Column>
                            <Column body={CodeBodyTemplate} field="code" header="Code" sortable></Column>
                            <Column body={CreatedByTemplate} field="created_by" header="Created By" sortable></Column>

                            {/* <Column body={NoOfUsersBodyTemplate} field="type" header="No of Teams" sortable></Column> */}
                            <Column body={actionTemplate} header="Action" headerClassName="w-10rem" />
                        </DataTable>
                    </div>
                </div>
            </div>
            <Dialog
                visible={viewvisible}
                modal
                draggable={false}
                header={buttonName === 'Update' ? 'Edit Loss Type' : 'Add Loss Type'}
                style={{ width: '25rem', maxHeight: '80vh' }}
                onHide={() => {
                    if (!viewvisible) return;
                    setViewvisible(false);
                    onCloseValidate();

                    setEdit(false);
                }}
            >
                <div className="grid p-3">
                    <div className="col-12 flex flex-column gap-2">
                        <div>
                            <label htmlFor="department_name">Loss Type</label>
                            <InputText
                                id="department_name"
                                className="mt-2 w-full"
                                name="departmet_name"
                                value={departmentName}
                                onChange={(e) => {
                                    setDepartmentName(e.target.value);
                                    if (e.target.value?.length > 50) {
                                        setError('Loss Type exceed 50 characters.');
                                    } else {
                                        setError('');
                                    }
                                }}
                            />
                            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                        </div>
                        <div>
                            <label htmlFor="department_name">Code</label>
                            <InputText
                                id="code"
                                className="mt-2 w-full"
                                name="code"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value);
                                    if (e.target.value?.length > 50) {
                                        setErrorCode('Code exceed 50 characters.');
                                    } else {
                                        setErrorCode('');
                                    }
                                }}
                            />
                            {errorCode && <p className="text-red-500 text-sm mt-1">{errorCode}</p>}
                        </div>
                        <div>
                            <label htmlFor="drawer_code">Drawer</label>
                            <Dropdown
                                value={departmentValue}
                                options={departmentOptions}
                                optionLabel="label"
                                placeholder=""
                                onChange={(e) => {
                                    setDepartmentValue(e?.value);
                                    setErrorDrawerName('');
                                    getFolderType(e?.value);
                                }}
                                className="mt-2 w-full"
                            />
                            {errorDrawerName && <p className="text-red-500 text-sm mt-1">{errorDrawerName}</p>}
                        </div>
                        <div>
                            <label htmlFor="drawer_code">Folder Type</label>
                            <Dropdown
                                disabled={!departmentValue}
                                value={folderValue}
                                options={folderTypeOptions}
                                placeholder=""
                                onChange={(e) => {
                                    setFolderValue(e?.value);
                                    setErrorFolderType('');
                                }}
                                className="mt-2 w-full"
                            />
                            {errorFolderType && <p className="text-red-500 text-sm mt-1">{errorFolderType}</p>}
                        </div>
                    </div>
                    <div className="flex justify-content-end gap-2 w-full mt-3">
                        <Button onClick={edit ? updateLossType : addLossType}>{buttonName}</Button>
                    </div>
                </div>
            </Dialog>
        </>
    );
}
