'use client';
import { DataTable } from 'primereact/datatable';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Column } from 'primereact/column';
import { classNames } from 'primereact/utils';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { Menu } from 'primereact/menu';
import { commonService } from '@/app/helpers/common.service';
import useForm from '@/app/hooks/useForm';
import { TaskDescriptionVlaidation } from '@/app/hooks/validateRules';
import Loader from '@/app/(main)/utilities/Loader';
import { showError } from '@/app/helpers/toast.helpers';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';

interface TaskItem {
    task_title: string;
    created_by: string;
    last_modified: string;
    description: string;
}

const MyTasks = () => {
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [edit, setEdit] = useState<boolean>(false);
    const [taskVisible, setTaskVisible] = useState<boolean>(false);
    const [visible, setVisible] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    let [selectedUser, setSelectedUser] = useState<any>(null);
    const [currentRow, setCurrentRow] = useState<any>(null);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [taskdata, setTaskdata] = useState<any>();
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<any>();
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [userlist, setUserlist] = useState<any>();
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);

    const router = useRouter();

    const initialValue = {
        task_name: '',
        task_description: ''
    };
    // const creators = Array.from(new Set(TaskData.map((task) => task.created_by)));

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };
    const fetchTasks = () => {
        setLoading(true);
        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder)

            // search_by: 'name',
            // search: searchValue || ''
        }).toString();
        commonService
            .postServiceWithParams(
                `/task-master/list-all`,
                {
                    filter: {
                        created_by: selectedUser?.id
                    }
                },
                queryParams
            )
            .then((res) => {
                setTaskdata(res?.data);
                setTotalRecords(res?.data?.pagination?.total);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchTasks();
    }, [dataPerPage, pageNo, sortBy, sortOrder]);
    useEffect(() => {
        fetchUsers();
    }, []);
    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const backToSettings = () => {
        router.push('/idms/settings');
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
    const handleCreateDescription = () => {
        setLoading(true);
        if (edit) {
            commonService
                ?.patchService(`/task-master/${currentRow?.id}`, {
                    task_name: values?.task_name,
                    task_description: values?.task_description
                })
                .then((res) => {
                    resetForm();
                    fetchTasks();
                    setTaskVisible(false);
                    setLoading(false);
                })
                .catch((err) => {
                    setLoading(false);
                });
        } else {
            commonService
                .postService(`/task-master`, {
                    task_name: values?.task_name,
                    task_description: values?.task_description
                })
                .then((res) => {
                    resetForm();
                    fetchTasks();
                    setTaskVisible(false);
                    setLoading(false);
                })
                .catch((err) => {
                    showError(err);
                    setTaskVisible(false);
                    setLoading(false);
                });
        }
    };

    const handleDelete = () => {
        setLoading(true);
        commonService
            .deleteService(`/task-master/${currentRow?.id}`)
            .then((res) => {
                resetForm();
                setDeleteConfirmVisible(false);
                fetchTasks();
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };
    const handleDeleteConfirm = () => {
        setDeleteConfirmVisible(true);
    };
    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} draggable={false} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                {loading && <Loader />}
                <p>Do you really need to delete?</p>
            </Dialog>
        );
    };
    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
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
    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, handleCreateDescription, TaskDescriptionVlaidation);

    const handleDialogHide = () => {
        // setFormData({ title: '', description: '' }); // Reset formData when dialog closes
        setVisible(false);
    };

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Allow only digits or empty string
        if (/^\d*$/.test(value)) {
            setPageInput(value);
        }
    };

    const handleEdit = (data: any) => {
        setTaskVisible(true);
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );

    const taskHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Add Task Description</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Cancel" onClick={() => setVisible(false)}></Button>
            <Button
                className="flex-1"
                label="Add"
                onClick={() => {
                    fetchTasks();
                    setVisible(false);
                }}
            ></Button>
        </div>
    );

    const menu = useRef<Menu | null>(null);
    const menuItems = [
        {
            label: 'Edit',
            icon: 'pi pi-pencil',
            command: (e: any) => {
                setTaskVisible(true);
                setEdit(true);
            }
        },

        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                /* Add delete handler */
                handleDeleteConfirm();
            }
        }
    ];

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        menu.current?.toggle(event);
        setCurrentRow(rowData); // Save the rowData to a state
        setUpdateValue('task_name', rowData?.task_name);
        setUpdateValue('task_description', rowData?.task_description);
    };
    const actionTemplate = (rowData: TaskItem) => {
        return (
            // <div className="flex flex-wrap ">
            //     <i className="pi pi-pencil cursor-pointer p-3" onClick={() => handleEdit(data)} style={{ fontSize: '1.5rem' }}></i>
            //     <i className="pi pi-trash cursor-pointer p-3" style={{ fontSize: '1.5rem' }}></i>
            // </div>
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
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

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>Task Description</h5>
                <div className="flex gap-3">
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
                    {selectedUser !== null && (
                        <Button
                            onClick={() => {
                                setSelectedUser(null);
                                selectedUser = null;
                                fetchTasks();
                            }}
                        >
                            Clear Filter
                        </Button>
                    )}

                    <Button type="button" icon="pi pi-plus" label="Add Task Description" outlined onClick={() => setTaskVisible(true)} />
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
    const CreatedByTemplate = (rowdata: any) => {
        return <p>{rowdata?.created_by?.account_name}</p>;
    };
    const UpdatedatTemplate = (rowdata: any) => {
        return <p>{convertDateFormat(rowdata?.updated_at)}</p>;
    };
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };
    return (
        <div className="grid">
            {confirmDeleteDialog()}
            {loading && <Loader />}

            <Button label="Back To Settings" link icon="pi pi-arrow-left" onClick={backToSettings} />
            <div className="col-12">
                <div className="card p-0">
                    <DataTable
                        value={taskdata?.results}
                        // rows={10}
                        // totalRecords={TaskData.length}
                        // dataKey="task_title"
                        // responsiveLayout="scroll"
                        // emptyMessage="No tasks found."
                        // header={header1}
                        onSort={sort}
                        sortField={sortBy}
                        sortOrder={sortOrder === 'ASC' ? 1 : -1}
                        header={header1}
                        footer={footer1}
                    >
                        <Column field="task_name" header="Task Title" sortable style={{ minHeight: '3rem' }} />
                        <Column field="created_by.account_name" body={CreatedByTemplate} header="Created By" sortable style={{ minHeight: '3rem' }} />
                        <Column field="updated_at" body={UpdatedatTemplate} header="Last Modified On" sortable style={{ minHeight: '3rem' }} />
                        <Column body={actionTemplate} header="Action" bodyClassName="" headerClassName="" style={{ minHeight: '3rem' }} />
                    </DataTable>
                </div>
            </div>

            <Dialog visible={visible} modal draggable={false} header={headerElement} footer={footerContent} style={{ width: '30rem', maxHeight: '80vh' }} onHide={handleDialogHide}>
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
            <Dialog
                visible={taskVisible}
                draggable={false}
                modal
                header={taskHeaderElement}
                // footer={taskFooterContent}
                style={{ width: '30rem', maxHeight: '80vh' }}
                onHide={() => {
                    if (!taskVisible) return;
                    setTaskVisible(false);
                    resetForm();
                }}
            >
                {loading && <Loader />}
                <form onSubmit={handleSubmit}>
                    <div className="grid py-2">
                        <div className="col-12">
                            <div className="p-fluid formgrid grid">
                                <div className="field col-12">
                                    <label htmlFor="fileName">Title</label>
                                    <InputText id="title" name="task_name" type="text" onChange={handleChange} value={values.task_name} maxLength={30} />
                                    {errors?.task_name && <p className="text-red-500">{errors?.task_name}</p>}
                                </div>

                                <div className="field col-12">
                                    <label htmlFor="description">Description</label>
                                    <InputTextarea id="description" name="task_description" onChange={handleChange} value={values.task_description} rows={5} cols={30} maxLength={300} />
                                    <div style={{ marginTop: '5px', fontSize: '0.9em', color: '#888' }}>
                                        {values.task_description?.length}/{300} characters
                                    </div>
                                    {errors?.task_description && <p className="text-red-500">{errors?.task_description}</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="grid">
                        <div className="col-6">
                            <Button className="w-full p-button-secondary" label="Cancel" onClick={() => setTaskVisible(false)} />
                        </div>
                        <div className="col-6">
                            <Button className="w-full" label="Add" type="submit" />
                        </div>
                    </div>
                </form>
            </Dialog>
        </div>
    );
};

export default MyTasks;
