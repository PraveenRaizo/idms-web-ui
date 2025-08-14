'use client';

import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { RadioButton } from 'primereact/radiobutton';
import { useCallback, useEffect, useRef, useState } from 'react';
import { claimFolderTreeData } from '../sampleData';
import { Panel } from 'primereact/panel';
import { Checkbox } from 'primereact/checkbox';
import useForm from '@/app/hooks/useForm';
import { LinkedFileValidation } from '@/app/hooks/validateRules';
import { commonService } from '@/app/helpers/common.service';
import { Toast } from 'primereact/toast';
import { AutoComplete } from 'primereact/autocomplete';
import { Tree, TreeNodeTemplateOptions, TreeTogglerTemplateOptions } from 'primereact/tree';
import { TreeNode } from 'primereact/treenode';
import { classNames } from 'primereact/utils';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Divider } from 'primereact/divider';
import Loader from '@/app/(main)/utilities/Loader';
import { showError } from '@/app/helpers/toast.helpers';

interface DuplicateLinkDialogProps {
    duplicateLinkVisible: boolean;
    setDuplicateLinkVisible: (visible: boolean) => void;
    folder: any;
    updateDuplicateFiles: (id: string[]) => void;
}

const dateCategories = [
    { name: 'On or after', id: 'one_or_more' },
    { name: 'Before', id: 'before' },
    { name: 'All', id: 'All' }
];

const defaultLocations = {
    id: 'All',
    department_name: 'All Locations'
};

const defaultFileType = {
    name: 'All File Types',
    id: 'All_fileType'
};

const DuplicateLinkDialog: React.FC<DuplicateLinkDialogProps> = ({ duplicateLinkVisible, setDuplicateLinkVisible, folder, updateDuplicateFiles }) => {
    const toast = useRef<Toast | null>(null);
    const [startDateErrorShown, setStartDateErrorShown] = useState(false);
    const [locations, setLocations] = useState<any>([]);
    const [fileTypes, setFiletypes] = useState<any>([]);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showTable, setShowTable] = useState<boolean>(false);
    const [selectedRows, setSelectedRows] = useState<any[]>([]);

    // const [addClicked, setAddClicked] = useState(false);

    const [addedIds, setAddedIds] = useState<any[]>([]);

    const [panelVisible, setPanelVisible] = useState<boolean>(false);
    const [panelData, setPanelData] = useState<any[]>([]);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [page, setPage] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [pageInput, setPageInput] = useState<string>(`${page}`);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [sortOrder, setSort] = useState<string>('desc');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [expandedKeys, setExpandedKeys] = useState<any>({});
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
    const [isloading, setIsLoading] = useState<any>(false);
    const [calendarError, setCalendarError] = useState<boolean>(false);
    const [hasShownError, setHasShownError] = useState(false);
    const initialValues = {
        start_date: '',
        start_date_type: '',
        location: '',
        file_type: '',
        file_number: '',
        file_name: ''
    };
    const handleLinkedFileClose = () => {
        setDuplicateLinkVisible(false);
        resetForm();
        setSearchResults([]);
        setShowTable(false);
        setPanelData([]);
        setPanelVisible(false);
        setSelectedRows([]);
        setSelectedKeys([]);
        setAddedIds([]);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const handleSearchSubmit = () => {
        // if (!addClicked) {
        //     setSelectedRows([]);
        // }
        // setAddClicked(false);
        // if (values.start_date) {

        //     showError("Date  is required")
        //     return;
        // }
        setIsLoading(true);
        const filter: any = {};

        if (values.file_number) filter.file_number = values.file_number;
        if (values.file_name) filter.folder_name = values.file_name;
        if (values.file_type.id !== 'All_fileType') filter.folder_type = values.file_type.id;
        if (values.location.id !== 'All') filter.department = values.location.id;
        if (values.start_date_type.id !== 'All') {
            filter.start_date_type = values.start_date_type.id;
            filter.start_date = formatDate(values.start_date);
        }
        filter.parent_id = folder.key;
        const body = {
            filter: filter
        };

        commonService
            .postServiceWithParams('/folder/duplicate-folder-link/list', body, {
                per_page: rowsPerPage,
                page: page,
                sort_order: sortOrder,
                sort_by: sortBy
            })
            .then((res) => {
                if (duplicateLinkVisible) {
                    setShowTable(true);
                }

                setSearchResults(res?.data?.results);
                setTotalRecords(res?.data?.pagination.total);
                setIsLoading(false);
                // setSelectedRows([]);
                const existingSelectedIds = selectedRows.map((item: any) => item.id);

                const newlySelectedRows = res?.data?.results?.filter((item: any) => addedIds.includes(item.id));
                const updatedSelectedRows = [...selectedRows, ...newlySelectedRows.filter((item: any) => !existingSelectedIds.includes(item.id))];

                setSelectedRows(updatedSelectedRows);
            })
            .catch((error) => {
                setIsLoading(false);
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error in fetching data',
                    detail: error.message,
                    life: 3000
                });
            });
    };

    const fetchLocationData = () => {
        commonService
            .getServices('/department/list-all')
            .then((res) => {
                const updatedData = [defaultLocations, ...res?.data];
                setLocations(updatedData);
                setUpdateValue('location', defaultLocations);
                setUpdateValue('start_date_type', dateCategories[2]);
            })
            .catch((error) => {
                console.error('Error fetching folder data:', error);
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error in fetching data',
                    detail: error.message,
                    life: 3000
                });
            });
    };

    const fetchFileTypeData = () => {
        commonService
            .getServices('/folder-type/list-all')
            .then((res) => {
                const updatedData = [defaultFileType, ...res?.data];
                setFiletypes(updatedData);
                setUpdateValue('file_type', defaultFileType);
            })
            .catch((error) => {
                console.error('Error fetching folder data:', error);
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error in fetching data',
                    detail: error.message,
                    life: 3000
                });
            });
    };

    useEffect(() => {
        fetchLocationData();
        fetchFileTypeData();
        // setUpdateValue("start_date_type", dateCategories[2])
    }, [duplicateLinkVisible]);

    useEffect(() => {
        handleSearchSubmit();
    }, [page, rowsPerPage, sortOrder, sortBy]);

    useEffect(() => {
        if (panelData.length === 0) {
            setPanelVisible(false);
        }
    }, [panelData]);

    const { errors, values, handleChange, setUpdateValue, handleSubmit, resetForm } = useForm(initialValues, handleSearchSubmit, LinkedFileValidation);
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <i className="pi pi-link text-xl text-primary" />
            <span className="font-bold white-space-nowrap text-xl">Link Duplicates - {folder?.data?.file_number}</span>
        </div>
    );

    const getChildIds = (data: any) => {
        let childIds: any = [];

        // Iterate over each item in the data array
        data.forEach((item: { children: any[] }) => {
            // Check if the current item has children and if they have ids
            if (item.children && item.children.length > 0) {
                item.children.forEach((child) => {
                    if (child.data && child.data.id) {
                        childIds.push(child.data.id); // Push the child's id
                    }
                });
            }
        });

        return childIds;
    };

    // useEffect(() => {
    //     if (errors.start_date && !hasShownError) {
    //       toast.current?.show({
    //         severity: 'error',
    //         summary: 'Validation Error',
    //         detail: errors.start_date,
    //         life: 3000,
    //       });
    //       setHasShownError(true);
    //     } else if (!errors.start_date) {
    //       setHasShownError(false);
    //     }
    //   }, [errors.start_date]);

    const handleLinkUpdateSubmit = () => {
        setIsLoading(true);
        const folderIds = getChildIds(panelData);
        const body = {
            duplicate_file_id: folderIds,
            source_file_id: folder.data.id
        };

        commonService
            .postService('/folder/duplicate-folder', body)
            .then((res) => {
                updateDuplicateFiles(folderIds);
                toast.current?.show({
                    severity: 'success',
                    summary: 'Duplicate files linked',
                    detail: res?.message || 'Files successfully marked as duplicates',
                    life: 3000
                });
                handleLinkedFileClose(); // Close dialog or panel
                setIsLoading(false);
            })
            .catch((error) => {
                setIsLoading(false);
                console.error('Error linking duplicate files:', error);
                toast.current?.show({
                    severity: 'error',
                    summary: 'Linking failed',
                    detail: error?.message || 'Failed to mark duplicates',
                    life: 3000
                });
            });

        // commonService
        //     .postService('/folder/save-linked-folder', body)
        //     .then((res) => {
        //         updateLinkedFiles(folderIds);
        //         toast.current?.show({
        //             severity: 'success',
        //             summary: 'File linked successfully',
        //             detail: 'File link completed',
        //             life: 3000
        //         });
        //         handleLinkedFileClose();
        //         setIsLoading(false);
        //     })
        //     .catch((error) => {
        //         setIsLoading(false);
        //         console.error('Error fetching folder data:', error);
        //         toast.current?.show({
        //             severity: 'error',
        //             summary: 'Error in fetching data',
        //             detail: error.message,
        //             life: 3000
        //         });
        //         // setisLoading(false);
        //     });
    };

    const filterFooter = (
        <div className="flex justify-content-end gap-2">
            <Button outlined onClick={handleLinkedFileClose}>
                Cancel
            </Button>
            <Button
                onClick={handleLinkUpdateSubmit}
                disabled={panelData.length === 0}
                style={{
                    opacity: panelData.length === 0 ? 0.4 : 1,
                    filter: panelData.length === 0 ? 'grayscale(100%)' : 'none',
                    backgroundColor: panelData.length === 0 ? '#f0f0f0' : '',
                    color: panelData.length === 0 ? '#888' : ''
                }}
            >
                Submit
            </Button>
        </div>
    );

    const convertToTreeData1 = (nodes: any) => {
        return nodes?.map((node: any) => {
            const result = {
                key: node.id,
                label: node.folder_name, // First-level folder label
                children: [],
                data: node, // Attach original node data at the top level
                type: node?.folder_type?.name,
                root: 'main',
                leaf: node.linked_files?.length === 0 // Top level leaf if no subfolders or files
            };
            return result;
        });
    };

    const convertToTreeData2 = (nodes: any) => {
        return nodes?.map((node: any) => {
            const result = {
                key: `${node.id}-sub`,
                label: node.folder_name, // First-level folder label
                children: [],
                data: node, // Attach original node data at the top level
                // type: node?.folder_type?.name,
                type: node?.folder_type?.name,
                root: 'sub',
                leaf: true // Top level leaf if no subfolders or files
            };
            return result;
        });
    };

    const extractAllChildren = (panelData: any[]): any[] => {
        // Initialize an empty array to store all children
        const allChildren: any[] = [];

        // Iterate through the panelData and recursively collect children
        const collectChildren = (nodes: any[]) => {
            nodes.forEach((node) => {
                if (node.children && node.children.length > 0 && node.root === 'main') {
                    // Add all the children of the current node to the allChildren array
                    allChildren.push(...node.children);
                    // Recursively call collectChildren on the child nodes
                    // if(node.root === 'main'){
                    collectChildren(node.children);
                    // }
                }
            });
        };

        // Start collecting children from the top-level panelData
        collectChildren(panelData);

        // Return the array containing all children
        return allChildren;
    };

    const handleAddPanelData = () => {
        setPanelVisible(true);

        // Step 1: Extract the IDs of selected rows
        const selectedIds = selectedRows.map((item: any) => item.id);

        // Step 2: Filter out the selected rows that already exist in panelData
        const extractChildren = extractAllChildren(panelData);

        const existingIds = extractChildren.map((item) => item.key);

        const remainingSelectedRows = selectedRows.filter((row: any) => !existingIds.includes(row.id));

        // Step 3: Convert the remaining selected rows to tree data
        const data = convertToTreeData1(remainingSelectedRows);

        // Step 4: Group the remaining data by type
        const groupedData: any = {};
        data.forEach((node: any) => {
            const type = node?.type;
            if (!groupedData[type]) {
                groupedData[type] = [];
            }
            groupedData[type].push(node);
        });

        // Step 5: Prepare panel data from grouped data
        Object.keys(groupedData).forEach((type) => {
            // Check if the group already exists in panelData
            const existingPanel = panelData.find((panel: any) => panel.label === type);

            if (existingPanel) {
                // If the group exists, just add the new data to the children
                existingPanel.children = [...existingPanel.children, ...groupedData[type]];
            } else {
                // If the group doesn't exist, create a new entry
                const newPanel = {
                    key: `main-${type}`,
                    label: type, // Set the label dynamically based on the type
                    children: groupedData[type],
                    leaf: true,
                    type: '',
                    root: 'main'
                };
                // Add the new panel data to panelData
                panelData.push(newPanel);
            }
        });

        // Step 6: Update the panel data state
        setPanelData([...panelData]);

        const newAddedIds = selectedRows.map((item: any) => item.id);

        setAddedIds((prev) => [...prev, ...newAddedIds.filter((id) => !prev.includes(id))]);
    };

    const removeNodeRecursively = (nodes: any[], keysToRemove: string[]): any[] => {
        return nodes.filter((node) => {
            // If the current node's key is in the keysToRemove array, we skip it
            if (keysToRemove.includes(node.key)) {
                return false; // Remove this node
            }

            // If the node has children, recursively process them
            if (node.children && node.children.length > 0) {
                node.children = removeNodeRecursively(node.children, keysToRemove);
            }

            // If the node has no children left after the recursive removal, remove this node
            if (node.children && node.children.length === 0 && node.type === '') {
                return false; // Remove the node if it has no children and it's the root type ("" for example)
            }

            return true; // Keep this node
        });
    };

    const removeEmptyParentNodes = (nodes: any[]): any[] => {
        return nodes.filter((node) => {
            // If the node has children and the 'children' array is empty, we remove it
            if (node.children && node.children.length === 0) {
                return false; // Remove this node because its 'children' array is empty
            }

            // If the node has children, recursively check them
            if (node.children && node.children.length > 0) {
                node.children = removeEmptyParentNodes(node.children);
            }

            return true; // Keep this node
        });
    };

    const removeRowNodesRecursively = (nodes: any[], keysToRemove: string[]): any[] => {
        return nodes.filter((node) => {
            // If the current node's key is in the keysToRemove array, we skip it
            if (keysToRemove.includes(node.id)) {
                return false; // Remove this node
            }
            return true; // Keep this node
        });
    };

    const handleRemovePanelData = () => {
        const updatedData = removeNodeRecursively(panelData, selectedKeys);
        const updateSelectedRows = removeRowNodesRecursively(selectedRows, selectedKeys);

        setAddedIds((prev) => prev.filter((id) => !selectedKeys.includes(id)));
        setSelectedRows(updateSelectedRows);
        setPanelData(updatedData);
        setSelectedKeys([]);
    };

    const panelHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Add Related Files to - {folder.data.file_number}</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    const drawerNameTemplate = (data: any) => {
        return (
            <>
                <span>{data?.department?.department_name}</span>
            </>
        );
    };

    const fileTypeTemplate = (data: any) => {
        return (
            <>
                <span>{data?.folder_type?.name}</span>
            </>
        );
    };

    const toggleSelection = (row: any) => {
        const updateSelectionRecursively: any = (nodes: any[]): any[] => {
            return nodes.map((node: any) => {
                // Check if the current node matches the row key
                if (node.key === row.key) {
                    // Toggle the 'isSelected' property for the matched node
                    const updatedNode = { ...node, isSelected: !node.isSelected };

                    // Update the selectedKeys array based on the new value of 'isSelected'
                    if (updatedNode.isSelected) {
                        // Add the node's key to selectedKeys if isSelected is true
                        setSelectedKeys((prevKeys) => [...prevKeys, updatedNode.key]);
                    } else {
                        // Remove the node's key from selectedKeys if isSelected is false
                        setSelectedKeys((prevKeys) => prevKeys.filter((key) => key !== updatedNode.key));
                    }

                    return updatedNode;
                }

                // If the node has children, recursively update them
                if (node.children && node.children.length > 0) {
                    return { ...node, children: updateSelectionRecursively(node.children) };
                }

                return node; // If it's a leaf node, just return it as is
            });
        };

        // Now, update the panelData by mapping over the root nodes and updating recursively
        const updatedData = updateSelectionRecursively(panelData);
        setPanelData(updatedData);
    };

    const nodeTemplate1 = (node: any, options: TreeNodeTemplateOptions) => {
        let icon = 'pi-folder';
        if (node.children) {
            icon = options.expanded ? 'pi-folder-open' : 'pi-folder';
        }
        return (
            <span className="flex align-items-center gap-2 justify-content-between">
                {node?.type !== '' && node?.root === 'main' && <Checkbox inputId={node.key} checked={node.isSelected || false} onChange={() => toggleSelection(node)} style={{ transform: 'scale(0.8)' }} />}
                <i className={`pi ${icon} text-yellow-600`}></i>
                <span>{node.label}</span>
                {/* <Badge className="ml-auto" value={2} severity="info" /> */}
            </span>
        );
    };

    const togglerTemplate = (node: TreeNode, options: TreeTogglerTemplateOptions) => {
        if (!node) {
            return;
        }

        const expanded = options.expanded;
        const iconClassName = classNames('p-tree-toggler-icon pi pi-fw', {
            'pi-angle-right': !expanded,
            'pi-angle-down': expanded
        });

        return (
            <button type="button" className="p-tree-toggler p-link" onClick={options.onClick}>
                <span className={iconClassName} aria-hidden="true"></span>
            </button>
        );
    };

    const dropdownOptions = [
        { label: 5, value: 5 },
        { label: 10, value: 10 },
        { label: 20, value: 20 }
    ];

    const handlePerPage = (e: any) => {
        setRowsPerPage(e.target.value);
    };

    const onPageInputChange = (e: any) => {
        setPageInput(e.target.value);
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const pageNo = parseInt(pageInput);
            if (pageNo >= 1 && pageNo <= Math.ceil(totalRecords / rowsPerPage)) {
                setPage(pageNo);
            } else {
                setPageInput(`${page}`);
            }
        }
    };

    const template1 = {
        layout: 'RowsPerPageDropdown',
        RowsPerPageDropdown: (options: PaginatorRowsPerPageDropdownOptions) => {
            return (
                <div className="flex align-items-center">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown value={options.value} options={dropdownOptions} onChange={handlePerPage} />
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
                    <Dropdown value={options.value} options={dropdownOptions} onChange={() => setRowsPerPage(options.value)} />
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
                <button
                    type="button"
                    className={classNames(options.className, 'border-round')}
                    onClick={() => (page > 0 ? setPage(page - 1) : setPage(0))}
                    // disabled={options.disabled}
                >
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
                <button type="button" className={options.className} value={options.page + 1} onClick={() => setPage(options.page + 1)}>
                    {options.page + 1}
                    <Ripple />
                </button>
            );
        },
        NextPageLink: (options: PaginatorNextPageLinkOptions) => {
            return (
                <button
                    type="button"
                    className={classNames(options.className, 'border-round')}
                    onClick={options.onClick}
                    // disabled={options.disabled}
                >
                    <span className="p-3">Next</span>
                    <Ripple />
                </button>
            );
        }
    };

    const onPageChange = (event: any) => {
        setPage(Math.floor(event.first / event.rows) + 1);
        setRowsPerPage(event.rows);
    };

    const emptyMessage = () => {
        return <div className="flex align-items-center">No users found</div>;
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };

    const renderFooter1 = () => {
        return (
            <div className="flex flex-column flex-wrap">
                <div className="flex justify-content-end">
                    <Button
                        onClick={handleAddPanelData}
                        className="text-center"
                        disabled={selectedRows.length === 0}
                        style={{
                            opacity: selectedRows.length === 0 ? 0.4 : 1,
                            filter: selectedRows.length === 0 ? 'grayscale(100%)' : 'none',
                            backgroundColor: selectedRows.length === 0 ? '#f0f0f0' : '',
                            color: selectedRows.length === 0 ? '#888' : ''
                        }}
                    >
                        Add
                    </Button>
                </div>
                <Divider />
                <div className="flex align-items-center justify-content-between flex-wrap">
                    <Paginator template={template1} first={(page - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                    <Paginator template={template2} first={(page - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                    <Paginator template={template3} first={(page - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                </div>
            </div>
        );
    };

    const footer1 = renderFooter1();

    const updateTreeNodeChildren = (nodes: any[], nodeId: string, newChildren: any[]): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                return {
                    ...node,
                    children: newChildren
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateTreeNodeChildren(node.children, nodeId, newChildren)
                };
            }
            return node;
        });
    };

    const onNodeExpand = async (event: any) => {
        const node = event;
        if (node?.data?.linked_files && node?.data?.linked_files?.length > 0) {
            const data = convertToTreeData2(node?.data?.linked_files);
            const groupedData: any = {};
            // Iterate over the data array and group the nodes by type
            data.forEach((node: any) => {
                const type = node?.type;
                // If the type doesn't exist in the groupedData object, create an array for it
                if (!groupedData[type]) {
                    groupedData[type] = [];
                }
                // Add the current node to the appropriate group
                groupedData[type].push(node);
            });
            const childData = Object.keys(groupedData).map((type, typeIndex) => ({
                key: `sub-${type}-${Date.now()}`,
                label: type,
                children: groupedData[type],
                leaf: false,
                type: '',
                root: 'sub'
            }));
            const updatedNode = updateTreeNodeChildren(panelData, node.key, childData);
            setPanelData(updatedNode);
        }
    };
    // const toasterDateMessage = useCallback(() => {
    //     toast.current?.show({
    //         severity: 'error',
    //         detail: 'Date is required',
    //         life: 3000
    //     });
    // }, [errors.start_date]);
    // useEffect(() => {
    //     if (errors.start_date && !startDateErrorShown) {
    //         toast.current?.show({
    //             severity: 'error',
    //             detail: 'Date is required',
    //             life: 3000
    //         });
    //         setStartDateErrorShown(true); // prevent future toasts
    //     }

    //     // Reset the flag if the error goes away (optional)
    //     if (!errors.start_date && startDateErrorShown) {
    //         setStartDateErrorShown(false);
    //     }
    // }, [errors.start_date]);
    const mainSubmit = async () => {
        const validationErrors = await LinkedFileValidation(values);

        if (validationErrors?.start_date) {
            showError('Please enter a date');
            return;
        }

        handleSubmit({ preventDefault: () => {} });
    };
    return (
        <>
            <Toast ref={toast} />
            <Dialog visible={duplicateLinkVisible} draggable={false} modal header={filterHeaderElement} footer={filterFooter} className="mx-3 sm:mx-3 sm:w-9.5 md:w-9.5 lg:w-9 xl:w-8 h-auto" onHide={handleLinkedFileClose}>
                {isloading && <Loader />}
                <form>
                    <div className="grid">
                        <div className="col-12">
                            <div className="card flex flex-column gap-2 border-none">
                                <div className="flex flex-row align-items-center">
                                    <div className="col-2">Date last opened:</div>
                                    {dateCategories.map((category) => {
                                        return (
                                            <div key={category.name} className="col-2 flex align-items-center gap-2">
                                                <RadioButton name="start_date_type" value={category} onChange={handleChange} checked={category?.id === values.start_date_type.id} />
                                                <label>{category.name}</label>
                                            </div>
                                        );
                                    })}
                                    <div className="col-2">
                                        <Calendar name="start_date" maxDate={new Date()} className="h-2rem w-full" value={values.start_date} onChange={handleChange} placeholder="Select Date" disabled={values.start_date_type?.id === 'All'} showIcon />
                                        {/* {errors.start_date && (<small className="p-error">{errors.start_date}</small>)} */}
                                        {/* {errors.start_date && toasterDateMessage()} */}
                                    </div>
                                </div>
                                <div className="flex flex-row">
                                    <div className="col-2">Location:</div>
                                    <div className="col-10">
                                        <Dropdown name="location" className="w-full" value={values.location} onChange={handleChange} options={locations} optionLabel="department_name" />
                                        {errors.location && <small className="p-error">{errors.location}</small>}
                                    </div>
                                </div>
                                <div className="flex flex-row">
                                    <div className="col-2">File Type:</div>
                                    <div className="col-10">
                                        <Dropdown name="file_type" className="w-full" value={values.file_type} onChange={handleChange} options={fileTypes} optionLabel="name" />
                                        {errors.file_type && <small className="p-error">{errors.file_type}</small>}
                                    </div>
                                </div>
                                <div className="flex flex-row">
                                    <div className="col-2">File Number:</div>
                                    <div className="col-10">
                                        {/* <AutoComplete
                                        name="file_number"
                                        className="flex flex-column"
                                        field="file_number"
                                        value={values.file_number}
                                        suggestions={fileNumberSuggestions}
                                        completeMethod={fileNumberSearch}
                                        onChange={(e) => setUpdateValue('file_number', e.value)}
                                    /> */}
                                        <InputText name="file_number" className="w-full" value={values.file_number} onChange={handleChange} />
                                        {errors.file_number && <small className="p-error">{errors.file_number}</small>}
                                    </div>
                                </div>
                                <div className="flex flex-row">
                                    <div className="col-2">File Name:</div>
                                    <div className="col-10">
                                        <InputText name="file_name" className="w-full" value={values.file_ame} onChange={handleChange} />
                                        {errors.file_name && <small className="p-error">{errors.file_name}</small>}
                                    </div>
                                </div>
                                <div className="col-12 flex justify-content-end">
                                    <Button type="button" onClick={mainSubmit}>
                                        Search
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
                {showTable && (
                    <div className="card p-0">
                        <DataTable
                            className="w-full"
                            value={searchResults}
                            selection={selectedRows}
                            onSelectionChange={(e) => setSelectedRows(e.value)}
                            onPage={onPageChange}
                            footer={footer1}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                            onSort={sort}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                        >
                            <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                            <Column header="Location Name" body={() => 'All locations'} />
                            <Column header="Drawer Name" body={drawerNameTemplate} />
                            <Column header="File Type" body={fileTypeTemplate} />
                            <Column field="file_number" header="File Number" />
                            <Column field="folder_name" header="File Name" />
                        </DataTable>
                    </div>
                )}

                {panelVisible && (
                    <div className="flex flex-column gap-3">
                        <Panel headerTemplate={panelHeaderTemplate} toggleable>
                            <div className="flex flex-column gap-3">
                                <Tree value={panelData} nodeTemplate={nodeTemplate1} togglerTemplate={togglerTemplate} className="w-full p-0 border-none" onExpand={(e) => onNodeExpand(e.node)} selectionMode="single" />
                                <div className="flex justify-content-end">
                                    <Button
                                        onClick={handleRemovePanelData}
                                        disabled={selectedKeys.length === 0}
                                        style={{
                                            opacity: selectedKeys.length === 0 ? 0.4 : 1,
                                            filter: selectedKeys.length === 0 ? 'grayscale(100%)' : 'none',
                                            backgroundColor: selectedKeys.length === 0 ? '#f0f0f0' : '',
                                            color: selectedKeys.length === 0 ? '#888' : ''
                                        }}
                                    >
                                        Remove
                                    </Button>
                                </div>
                            </div>
                        </Panel>
                    </div>
                )}
            </Dialog>
        </>
    );
};

export default DuplicateLinkDialog;
