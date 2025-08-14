import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Tooltip } from 'primereact/tooltip';
import { format, isValid } from 'date-fns';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';

export default function EditableDynamicTable({ outputArray, setTableArray, formatFieldLabel }: any) {
    const [data, setData] = useState(outputArray);
    const [dataToDelete, setDataToDelete] = useState<any | null>();
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);

    // Convert array of strings to array of objects
    const normalizeData = (dataset: any) => {
        if (!Array.isArray(dataset.value)) {
            return [];
        }

        if (dataset.value.every((item: any) => typeof item === 'string')) {
            return dataset.value.map((item: any, index: any) => ({ id: index, text: item }));
        }

        return dataset.value;
    };

    const isDateField = (fieldName: string) => {
        const lowerFieldName = fieldName.toLowerCase();
        return lowerFieldName.includes('date') || lowerFieldName.includes('dob');
    };

    // const formatDate = (value: any) => {

    //     if (!value) return '';
    //     return typeof value === 'string' ? value : format(value, 'MM-dd-yyyy');
    // };

    const formatDate = (value: any) => {
        if (!value) return '';

        let date;

        if (typeof value === 'string') {
            // Attempt to parse the string into a Date object
            date = new Date(value);

            // If it's an invalid date, return the original string
            if (isNaN(date.getTime())) return value;
        } else {
            date = value;
        }

        // Ensure date is valid before formatting
        return isValid(date) ? format(date, 'MM-dd-yyyy') : value;
    };

    const cellEditor = (options: any) => {
        // if (isDateField(options.field)) {
        //     return <Calendar value={options.value ? new Date(options.value) : null} onChange={(e) => options.editorCallback(e.value ? format(e.value, 'MM-dd-yyyy') : '')} dateFormat="mm-dd-yy" showIcon />;
        // }
        return <InputText value={options.value} onChange={(e) => options.editorCallback(e.target.value)} />;
    };

    const onCellEditComplete = (datasetKey: string, e: any) => {
        const { rowIndex, newValue, field } = e;

        setData((prevData: any) => {
            const updatedData = prevData.map((dataset: any) => {
                if (dataset.key === datasetKey) {
                    const updatedValue = [...dataset.value];
                    updatedValue[rowIndex][field] = newValue;
                    return { ...dataset, value: updatedValue };
                }
                return dataset;
            });

            setTableArray(updatedData);

            return updatedData;
        });
    };

    const handleInputChange = (datasetKey: string, newValue: string) => {
        setData((prevData: any) => {
            const updatedData = prevData?.map((dataset: any) => {
                if (dataset.key === datasetKey) {
                    return { ...dataset, value: newValue };
                }
                return dataset;
            });

            setTableArray(updatedData);

            return updatedData;
        });
    };
    const handleDeleteTable = (datasetKey: string) => {
        setTableArray((prevTables: any) => prevTables.filter((table: any) => table.key !== datasetKey));
        setData((prevTables: any) => prevTables.filter((table: any) => table.key !== datasetKey));
        setDeleteConfirmVisible(false);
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
                    onClick={() => handleDeleteTable(dataToDelete)} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };
    const handleDeleteConfirm = async (event: any, rowData: any) => {
        event.preventDefault();
        setDataToDelete(rowData);
        setDeleteConfirmVisible(true);
    };

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                <p>Do you really need to delete?</p>
            </Dialog>
        );
    };

    return (
        <div>
            {confirmDeleteDialog()}
            {data?.map((dataset: any) => {
                const normalizedValue = normalizeData(dataset);
                const columns = normalizedValue.length > 0 ? Object.keys(normalizedValue[0]) : [];

                return (
                    <div key={dataset.key} style={{ marginBottom: '2rem' }}>
                        <div className=" flex align-items-center justify-content-between font-semibold overflow-hidden text-overflow-ellipsis white-space-nowrap py-2">
                            <Tooltip target={`#field-${dataset.id}`} />
                            <span id={`field-${dataset.id}`} data-pr-tooltip={formatFieldLabel(dataset?.key)}>
                                {dataset.key && formatFieldLabel(dataset.key)}
                            </span>
                            {/* <Button icon="pi pi-trash" className="p-button-text p-button-danger p-button-sm" onClick={(e) => handleDeleteConfirm(e, dataset.key)} tooltipOptions={{ position: 'left' }} /> */}
                            <i className="pi pi-trash cursor-pointer text-sm text-red-600" onClick={(e) => handleDeleteConfirm(e, dataset.key)}></i>
                        </div>

                        {Array.isArray(normalizedValue) && normalizedValue.length > 0 ? (
                            <DataTable value={normalizedValue} showGridlines scrollable scrollHeight="300px">
                                {columns.map((col) => (
                                    <Column
                                        key={col}
                                        field={col}
                                        header={formatFieldLabel(col)}
                                        editor={(options) => cellEditor(options)}
                                        // editorStyle={{ width: '100%' }}
                                        style={{ width: '20%' }}
                                        onCellEditComplete={(e: any) => onCellEditComplete(dataset.key, e)}
                                        body={(rowData) => {
                                            const value = rowData[col];
                                            return isDateField(col) ? formatDate(value) : value ?? '-';
                                        }}
                                    />
                                ))}
                            </DataTable>
                        ) : (
                            <InputText value={dataset.value || ''} onChange={(e) => handleInputChange(dataset.key, e.target.value)} placeholder="Enter value" />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
