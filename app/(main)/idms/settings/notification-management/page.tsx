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
import { ProductService } from '../../../../../demo/service/ProductService';
import { Demo } from '../../../../../types/demo';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { InputSwitch } from 'primereact/inputswitch';
import { Menu } from 'primereact/menu';

export default function TemplateDemo() {
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [checked, setChecked] = useState(false);
    const router = useRouter();
    const [selectedNotifications, setSelectedNotifications] = useState([]);
    const [rowClick, setRowClick] = useState(true);

    const backToSettings = () => {
        router.push('/idms/settings');
    };

    const onSelectionChange = (e: any) => {
        setSelectedNotifications(e.value);
    };

    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
    };

    const onPageChange = (e: PaginatorPageChangeEvent, index: number) => {
        setFirst(first.map((f, i) => (index === i ? e.first : f)));
        setRows(rows.map((r, i) => (index === i ? e.rows : r)));
    };

    const cities: any[] = [
        { name: 'Joe', code: 'NY' },
        { name: 'Jia', code: 'RM' },
        { name: 'Priya', code: 'LDN' },
        { name: 'Devi', code: 'IST' },
        { name: 'Pavan', code: 'PRS' }
    ];

    useEffect(() => {
        //ProductService.getDepartmentData().then((data) => setProducts(data));
        ProductService.getNotificationManagementData().then((data) => setProducts(data));
    }, []);

    const toggleAccessControl = (id: string | undefined) => {
        setProducts((prevProducts) => prevProducts.map((product) => (product.id === id ? { ...product, accessControl: !product.accessControl } : product)));
    };
    const menu = useRef<Menu | null>(null);
    const menuItems = [
        { label: 'Edit', icon: 'pi pi-pencil', command: () => router.push('/idms/settings/notification-management/create_notification') },
        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                /* Add delete handler */
            }
        }
    ];

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        menu.current?.toggle(event);
    };

    const actionTemplate = (rowData: any) => {
        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
    };

    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const NotificationTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">Notification</span>
                {rowData.Notification}
            </>
        );
    };

    const receipientsTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.Recipients}
            </>
        );
    };

    const StatusTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.accessControl} onChange={() => toggleAccessControl(rowData.id)} />;
    };

    const NoOfUsersBodyTemplate = (rowData: Demo.Product) => {
        return (
            <>
                <span className="p-column-title">No of Teams</span>
                {rowData.NoOfTeams}
            </>
        );
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filters</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Cancel" onClick={() => setVisible(false)}></Button>
            <Button className="flex-1" label="Apply" onClick={() => setVisible(false)}></Button>
        </div>
    );
    const navigateToCreateNotification = () => {
        router.push('/idms/settings/notification-management/create_notification');
    };

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>Notifications Management</h5>
                <div className="flex gap-3">
                    {/* <Button type="button" icon="pi pi-filter" outlined onClick={() => setVisible(true)} /> */}
                    <Button type="button" label="Create Notification" icon="pi pi-plus" outlined onClick={navigateToCreateNotification} />

                    {/* <Dialog visible={visible} modal header={headerElement} footer={footerContent} style={{ width: '35rem', height: '30vh' }} onHide={() => { if (!visible) return; setVisible(false); }}>
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    

                                    <div className="field col-12">
                                        <label htmlFor="priority">Created By</label>
                                        <Dropdown value={selectedUser} onChange={(e: DropdownChangeEvent) => setSelectedUser(e.value)} options={cities} optionLabel="name"
                                            placeholder="" className="w-full " />
                                    </div>
                                    

                                </div>

                            </div>
                        </div>
                    </Dialog> */}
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
            <div className="flex align-items-center justify-content-between flex-wrap bg-white">
                <Paginator template={template1} first={first[0]} rows={rows[0]} totalRecords={120} />
                <Paginator template={template2} first={first[0]} rows={rows[0]} totalRecords={120} />
                <Paginator template={template3} first={first[0]} rows={rows[0]} totalRecords={120} />
            </div>
        );
    };
    const footer1 = renderFooter1();

    return (
        <>
            <Button label="Back To Settings" className="mb-2" link icon="pi pi-arrow-left" onClick={backToSettings} />
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={products}
                            selectionMode={'multiple'}
                            selection={selectedNotifications}
                            onSelectionChange={onSelectionChange}
                            header={header1}

                            // rows={5}
                            // paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            // currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                            // rowsPerPageOptions={[5, 10, 25]}
                            // totalRecords={products.length}
                            // dataKey="id"
                            // responsiveLayout="scroll"
                            // emptyMessage="No customers found."
                            // footer={footer1}
                        >
                            <Column body={NotificationTemplate} field="notification" header="Notification" sortable></Column>
                            <Column body={receipientsTemplate} field="size" header="Recipients" sortable></Column>
                            <Column body={StatusTemplate} field="status" header="Status"></Column>
                            <Column body={actionTemplate} header="Action" headerClassName="w-10rem" />
                        </DataTable>
                    </div>
                </div>
            </div>
        </>
    );
}
