'use client';

import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { RadioButton } from 'primereact/radiobutton';
import { useEffect, useRef, useState } from 'react';
import { claimFolderTreeData } from './sampleData';
import { Panel } from 'primereact/panel';
import { Checkbox } from 'primereact/checkbox';

interface LinkFilesDialogProps {
    linkVisible: boolean;
    setLinkVisible: (visible: boolean) => void;
}

const dateCategories = [
    { name: 'On or after', key: 'on_or_after' },
    { name: 'Before', key: 'before' },
    { name: 'All', key: 'all' }
];

const locations = [{ name: 'All Locations' }, { name: 'ATIC - ATIC Commerical Auto' }, { name: 'ATRMS - American Transit Key Management Services' }, { name: 'HR - HR' }, { name: 'Legal - Legal' }];

const fileTypes = [
    { name: 'All File Types' },
    { name: 'Claim' },
    { name: 'Over $1000' },
    { name: 'General - All Access' },
    { name: 'No Coverage Claim' },
    { name: 'Underwriting' },
    { name: 'Baker, McEvoy, Morrissey & Moskovits, PC' },
    { name: 'Marjorie E Bornes, ESQ' },
    { name: 'Richard A. Reinstein, PC' },
    { name: 'Claim Count' },
    { name: 'Drawer of Financial Services' },
    { name: 'Underwriting Aspire System' }
];

const LinkFilesDialog: React.FC<LinkFilesDialogProps> = ({ linkVisible, setLinkVisible }) => {
    const containerRef = useRef(null);
    const [dateCategory, setDateCategory] = useState<any>(dateCategories[2]);
    const [location, setLocation] = useState<any>(locations[0]);
    const [fileType, setFileType] = useState<any>(fileTypes[0]);
    const [fileNumber, setFileNumber] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [date, setDate] = useState<any>();
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showTable, setShowTable] = useState<boolean>(false);
    const [selectedRows, setSelectedRows] = useState<any[]>([]);
    const [overlayData, setOverlayData] = useState<Record<string, any[]>>({});
    const [expandedFileTypes, setExpandedFileTypes] = useState<string[]>([]);
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap text-xl">
                {/* <i className="pi pi-link p-2 font-bold" /> */}
                Related Files
            </span>
        </div>
    );

    const filterFooter = (
        <div className="flex justify-content-end gap-2">
            <Button outlined onClick={() => setLinkVisible(false)}>
                Cancel
            </Button>
            <Button onClick={() => setLinkVisible(false)}>Ok</Button>
        </div>
    );

    const handleSearch = () => {
        const filteredData = claimFolderTreeData
            .filter((folder) => location.name === 'ATIC - ATIC Commerical Auto' && folder.name.includes(fileNumber) && folder.name.includes(fileName))
            .map((folder) => ({
                id: folder.id,
                locationName: location.name,
                drawerName: 'ATIC',
                fileType: 'Claim',
                fileNumber: folder.file_number,
                fileName: folder.file_name,
                isSelected: false
            }));

        setSearchResults(filteredData);
        setShowTable(filteredData.length > 0);
    };

    const handleAddToOverlay = () => {
        // Explicitly define the type of overlay data
        const updatedOverlayData: Record<string, any[]> = { ...overlayData };

        selectedRows.forEach((row) => {
            // Ensure the fileType property is an array
            if (!updatedOverlayData[row.fileType]) {
                updatedOverlayData[row.fileType] = [];
            }
            // Avoid duplicates based on fileName
            if (!updatedOverlayData[row.fileType].some((item) => item.fileName === row.fileName)) {
                // const updatedRow = { ...row, isSelected: true };
                updatedOverlayData[row.fileType].push(row);
            }
        });

        setOverlayData(updatedOverlayData);
        setSelectedRows([]);
    };

    // const toggleExpand = (fileType: string) => {
    //     if (expandedFileTypes.includes(fileType)) {
    //         setExpandedFileTypes(expandedFileTypes.filter((type) => type !== fileType));
    //     } else {
    //         setExpandedFileTypes([...expandedFileTypes, fileType]);
    //     }
    // };
    useEffect(() => {
        const firstFileType = Object.keys(overlayData)[0];
        if (firstFileType) {
            setExpandedFileTypes([firstFileType]);
        }
    }, [overlayData]);

    const toggleExpand = (fileType: string) => {
        if (expandedFileTypes.includes(fileType)) {
            setExpandedFileTypes(expandedFileTypes.filter((type) => type !== fileType));
        } else {
            setExpandedFileTypes([...expandedFileTypes, fileType]);
        }
    };

    const tableFooter = (
        <div className="flex justify-content-end gap-2">
            <Button onClick={handleAddToOverlay} className="text-center">
                Add
            </Button>
        </div>
    );

    const panelHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Claim</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    const panelHeaderTemplate2 = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Legal</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    // const isChecked = (fileType: string, item: any) =>
    //     overlayData[fileType]?.some((selected) => selected.id === item.id) || false;

    const toggleSelection = (fileType: string, data: any) => {
        // Find the item and change the isSelected status
        const updatedData = overlayData[fileType].map((item) => (item.id === data.id ? { ...item, isSelected: !item.isSelected } : item));
        // Updating the overlay state after the toggle
        setOverlayData((prevData) => ({
            ...prevData,
            [fileType]: updatedData
        }));
    };

    const removeSelectedItems = (fileType: string) => {
        const updatedData = overlayData[fileType].filter((item) => !item.isSelected);
        setOverlayData((prevData) => ({
            ...prevData,
            [fileType]: updatedData
        }));
    };

    return (
        <Dialog
            visible={linkVisible}
            modal
            draggable={false}
            header={filterHeaderElement}
            footer={filterFooter}
            className="mx-3 sm:mx-3 sm:w-9.5 md:w-9.5 lg:w-9 xl:w-7 h-auto"
            onHide={() => {
                // if(!linkVisible) return;
                setLinkVisible(false);
            }}
        >
            <div className="flex flex-column p-5 gap-5">
                <div className="flex flex-row gap-3">
                    <div className="w-2">
                        <p className="mt-1">Date last opened: </p>
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                        {dateCategories.map((category) => {
                            return (
                                <div key={category.name} className="flex flex-row mt-1">
                                    <RadioButton name={category.name} value={category} onChange={(e) => setDateCategory(e.value)} checked={dateCategory?.key === category.key} />
                                    <label className="mt-1 ml-2">{category.name}</label>
                                </div>
                            );
                        })}
                        <Calendar className="h-2rem" value={date} onChange={(e) => setDate(e.value)} placeholder="Set Date" disabled={dateCategory?.key === 'all'} />
                    </div>
                </div>

                <div className="flex flex-row gap-3">
                    <div className="w-2">
                        <p className="mt-1">Location: </p>
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                        <Dropdown className="w-full" value={location} onChange={(e) => setLocation(e.value)} options={locations} optionLabel="name" />
                    </div>
                </div>

                <div className="flex flex-row gap-3">
                    <div className="w-2">
                        <p className="mt-1">File type: </p>
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                        <Dropdown className="w-full" value={fileType} onChange={(e) => setFileType(e.value)} options={fileTypes} optionLabel="name" />
                    </div>
                </div>

                <div className="flex flex-row gap-3">
                    <div className="w-2">
                        <p className="mt-1">File number: </p>
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                        <InputText className="w-full" value={fileNumber} onChange={(e) => setFileNumber(e.target.value)} />
                    </div>
                </div>

                <div className="flex flex-row gap-3">
                    <div className="w-2">
                        <p className="mt-1">File name: </p>
                    </div>
                    <div className="flex flex-row gap-6 w-full">
                        <InputText className="w-full" value={fileName} onChange={(e) => setFileName(e.target.value)} />
                    </div>
                </div>

                <div className="flex flex-row justify-content-end">
                    <Button onClick={handleSearch}>Search</Button>
                </div>
                {showTable && (
                    <div className="card p-0">
                        <DataTable
                            className="w-full"
                            value={searchResults}
                            selection={selectedRows}
                            onSelectionChange={(e) => setSelectedRows(e.value)}
                            footer={tableFooter}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                        >
                            <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                            <Column field="locationName" header="Location Name" />
                            <Column field="drawerName" header="Drawer Name" />
                            <Column field="fileType" header="File Type" />
                            <Column field="fileNumber" header="File Number" />
                            <Column field="fileName" header="File Name" />
                        </DataTable>
                    </div>
                )}

                {/* <div className="w-full h-full flex flex-row gap-2">
                        <div className="bg-gray-100" style={{ width: '50vw' }}>
                            <OverlayPanel className="h-5 w-30rem">Overlay Panel is here</OverlayPanel>
                            <p>Overlay text is here...</p>
                        </div>
                        <div className="flex flex-column gap-2">
                            <Button onClick={handleAddToOverlay}>Add</Button>
                            <Button outlined>Remove</Button>
                        </div>
                </div> */}

                {/* Overlay data */}
                {/* <div className="flex"> */}
                {overlayData && Object.keys(overlayData).some((fileType) => overlayData[fileType].length > 0) && (
                    <div className="flex flex-column gap-3">
                        <div>
                            <span className="font-bold text-xl">Add Related Files to - 1028895</span>
                        </div>

                        <Panel headerTemplate={panelHeaderTemplate} toggleable>
                            {Object.keys(overlayData).map((fileType) => (
                                <div key={fileType}>
                                    {expandedFileTypes.includes(fileType) && (
                                        <div className="flex flex-column gap-3">
                                            {overlayData[fileType].map((item, index) => (
                                                <div key={index} className="flex align-items-center gap-2">
                                                    <Checkbox inputId={item.id} checked={item.isSelected} onChange={() => toggleSelection(fileType, item)} />
                                                    {/* <i className="pi pi-folder text-yellow-600"></i> */}
                                                    <span>{`${item.fileNumber}, ${item.fileName}`}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex justify-content-end">
                                        <Button onClick={() => removeSelectedItems(fileType)}>Remove</Button>
                                    </div>
                                </div>
                            ))}
                        </Panel>

                        {/* <Panel headerTemplate={panelHeaderTemplate2} toggleable>
                            {Object.keys(overlayData).map((fileType) => (
                                <div key={fileType}>
                                    {expandedFileTypes.includes(fileType) && (
                                        <div className="flex flex-column gap-3">
                                            {overlayData[fileType].map((item, index) => (
                                                <div key={index} className="flex align-items-center gap-2">
                                                    <Checkbox inputId={item.id} checked={item.isSelected} onChange={() => toggleSelection(fileType, item)} />
                                                    <span>{`${item.fileNumber}, ${item.fileName}`}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex justify-content-end">
                                        <Button onClick={() => removeSelectedItems(fileType)}>Remove</Button>
                                    </div>
                                </div>
                            ))}
                        </Panel> */}
                    </div>
                )}

                {/* <div className="flex flex-column gap-2">
                        <Button onClick={handleAddToOverlay} className="text-center">
                            Add
                        </Button>
                        <Button outlined>Remove</Button>
                    </div> */}
                {/* </div> */}

                {/* <div className="flex flex-row justify-content-end gap-2">
                    <Button outlined onClick={() => setLinkVisible(false)}>
                        Cancel
                    </Button>
                    <Button onClick={() => setLinkVisible(false)}>Ok</Button>
                </div> */}
            </div>
        </Dialog>
    );
};

export default LinkFilesDialog;
