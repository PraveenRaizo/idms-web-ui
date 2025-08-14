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
import { classNames } from 'primereact/utils';
import { Ripple } from 'primereact/ripple';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { ProductService } from '../../../../../demo/service/ProductService';
import { Demo } from '../../../../../types/demo';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';
import ViewTeam from '../view/ViewTeam';

export default function TemplateDemo() {
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [departmentsData, setDepartmentsData] = useState<any[]>([]);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [pageNo, setPageNo] = useState<number>(1);
    const router = useRouter();
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [currentRow, setCurrentRow] = useState<any>(null);
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [filters, setFilters] = useState({});
    const [userlist, setUserList] = useState<any>();
    const [sortOrder, setSort] = useState<string>('desc');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [viewvisible, setViewvisible] = useState<any>();
    const [teamdetails, setTeamdetails] = useState<any>();
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };
    const handleAddTeam = () => {
        router.push('/idms/teams/add');
    };

    const fetchUsers = async () => {
        commonService
            .postService(`/accounts/list`, {
                filter: filters
            })
            ?.then((res) => {
                // setUsers(res.data.results);
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.account_name,
                        value: item?.id
                    };
                });
                setUserList(result);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };
    const fetchTeam = (id: any) => {
        commonService
            .getServices(`/team/${id}`)
            .then((res) => {
                setTeamdetails(res?.data);
            })
            .catch((err) => {});
    };
    useEffect(() => {
        if (selectedUser === null) {
            fetchDepartments();
        }
    }, [selectedUser]);
    const fetchDepartments = () => {
        commonService
            .postServiceWithParams(
                `/team/list`,
                { filter: { created_by: selectedUser } },
                {
                    page: pageNo,
                    per_page: dataPerPage,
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

    useEffect(() => {
        fetchDepartments();
        fetchUsers();
    }, []);

    useEffect(() => {
        fetchDepartments();
    }, [pageNo, dataPerPage, sortOrder, sortBy, globalFilterValue]);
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
    const menu = useRef<Menu | null>(null);
    const menuItems = [
        {
            label: 'View',
            icon: 'pi pi-eye',
            command: () => {
                // localStorage.setItem('currentTask', selectedRowId);
                // router.push(`/idms/user_groups/add`);
                fetchTeam(currentRow?.id);
                setViewvisible(true);
            }
        },
        { label: 'Edit', icon: 'pi pi-pencil', command: () => router.push(`/idms/teams/edit/?id=${currentRow?.id}`) },
        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                /* Add delete handler */
                setDeleteConfirmVisible(true);
            }
        }
    ];
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        menu.current?.toggle(event);
        setCurrentRow(task);
    };

    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
    };
    const deleteTeam = () => {
        setIsLoading(true);
        const apiCallPromise = commonService
            .deleteService(`/team/${currentRow?.id}`)
            .then((res) => {
                showSuccess('Team deleted successfully');
                setDeleteConfirmVisible(false);
                fetchDepartments();
                setIsLoading(false);
            })
            .catch((err: any) => {
                setIsLoading(false);
                showError(err?.message);
            });
    };
    const deleteConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleDeleteClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={deleteTeam} // Proceed with activation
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

    const actionTemplate = (rowData: any) => {
        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };
    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };
    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(currentPage, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            } else {
                setCurrentPage(`${pageNo}`);
            }
        }
    };
    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Allow only digits or empty string
        if (/^\d*$/.test(value)) {
            setCurrentPage(value);
        }
    };

    const TeamBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                {rowData.team_name || '-'}
            </>
        );
    };
    const TeamDeptTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Department</span>
                {rowData.division?.division_name || '-'}
            </>
        );
    };
    const CreatedByTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.created_by.account_name || '-'}
            </>
        );
    };

    const ModifiedByBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Last Modified On</span>
                <p> {rowData.created_at ? convertDataFormat(rowData?.updated_at) : '-'}</p>
            </>
        );
    };

    const NoOfUsersBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">No of Users</span>
                {rowData.user_count || '-'}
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
                    setSelectedUser(null);
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!selectedUser) {
                        showError('Please select the Created By field');
                        return;
                    }
                    setVisible(false);
                    fetchDepartments();
                }}
            ></Button>
        </div>
    );
    const ViewfooterContent = () => {
        return (
            <div className="flex justify-content-end">
                <Button
                    className=""
                    label="Close"
                    onClick={() => {
                        setViewvisible(false);
                    }}
                ></Button>
            </div>
        );
    };

    const onGlobalFilterChange = (e: any) => {
        setGlobalFilterValue(e.target.value);
    };

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between align-items-center">
                <h5>
                    Teams{' '}
                    <Tooltip
                        target=".header-title"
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
                        <InputText value={globalFilterValue} onChange={onGlobalFilterChange} placeholder="Search by team" className="w-full" />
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
                    <Button type="button" icon="pi pi-plus" label="Add Team" outlined className="w-full sm:w-auto flex-order-0 sm:flex-order-1" onClick={handleAddTeam} />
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
                                        <Dropdown value={selectedUser} onChange={(e: DropdownChangeEvent) => setSelectedUser(e.value)} options={userlist} optionLabel="name" placeholder="" className="w-full " />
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
        },
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={currentPage.toString()} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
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
                        <InputText size="2" className="ml-1" value={currentPage.toString()} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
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
    const ViewHeader = (
        <div className="inline-flex align-items-center justify-content-center gap-2 ">
            {/* <i className="pi pi-filter text-primary text-xl"></i> */}
            <span className="font-bold white-space-nowrap">View Team</span>
        </div>
    );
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
                            responsiveLayout="scroll"
                            emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No Result Found.</div>}
                            stripedRows
                            rowHover
                            header={header1}
                            footer={footer1}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'asc' ? 1 : -1}
                            onSort={sort}
                        >
                            <Column body={TeamBodyTemplate} field="team_name" header="Team" style={{ minWidth: '10rem', minHeight: '3rem' }} sortable></Column>
                            <Column body={TeamDeptTemplate} field="division.division_name" header="Department" style={{ minWidth: '10rem', minHeight: '3rem' }} sortable></Column>
                            <Column body={CreatedByTemplate} field="created_by.account_name" header="Created By" style={{ minWidth: '10rem', minHeight: '3rem' }} sortable></Column>
                            <Column body={ModifiedByBodyTemplate} field="updated_at" header="Last Modified On" style={{ minWidth: '10rem', minHeight: '3rem' }} sortable></Column>
                            <Column body={NoOfUsersBodyTemplate} field="user_count" header="No of Users" style={{ minWidth: '10rem', minHeight: '3rem' }} sortable></Column>
                            <Column body={actionTemplate} header="Action" headerClassName="w-10rem" style={{ minWidth: '10rem', minHeight: '3rem' }} />
                        </DataTable>
                    </div>
                </div>
                <Dialog
                    visible={viewvisible}
                    draggable={false}
                    modal
                    header={ViewHeader}
                    // footer={ViewfooterContent}
                    className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3  "
                    onHide={() => {
                        if (!viewvisible) return;
                        setViewvisible(false);
                        setTeamdetails([]);
                    }}
                >
                    {viewvisible && <ViewTeam data={teamdetails} />}
                </Dialog>
            </div>
        </>
    );
}
