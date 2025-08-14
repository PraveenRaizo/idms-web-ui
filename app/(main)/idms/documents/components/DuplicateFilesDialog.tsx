'use client';

import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import React from 'react';

interface DuplicateFilesDialogProps {
    showDuplicateDialog: any;
    setShowDuplicateDialog: any;
    duplicateFilesData: any;
}

const dummyData = {
    duplicatedData: [
        {
            id: '29980fb6-1aee-4971-8f4d-16d5a03b97e3',
            folder_name: '02-26-2025_15-26-34-25-Attachment_1.pdf',
            display_folder_name: 'Attachment_1.pdf',
            insured_name: null,
            folder_path: 'Temp/02-26-2025_15-26-34-25-Attachment_1.pdf',
            annotations_document_path: null,
            entity_type: 'document',
            sub_folder_count: 0,
            file_number: null,
            sub_claim_number: null,
            is_root: false,
            is_manual: true,
            folder_properties: null,
            created_at: '02/26/2025 09:56:51 AM',
            updated_at: '02/26/2025 12:15:42 PM',
            deleted_at: null,
            is_active: true,
            is_deleted: false,
            is_duplicate: false,
            temp_id: '5af5ee71-f43b-11ef-ad74-70cd0d7eaa27',
            redact_document_path: null,
            redact_with_annotations: null,
            is_annotations: false
        },
        {
            id: '9482002c-f289-4f96-bf92-98f10cb12a39',
            folder_name: '02-26-2025_15-13-53-40-Attachment_1.pdf',
            display_folder_name: 'Attachment_1.pdf',
            insured_name: null,
            folder_path: 'Temp/02-26-2025_15-13-53-40-Attachment_1.pdf',
            annotations_document_path: null,
            entity_type: 'document',
            sub_folder_count: 0,
            file_number: null,
            sub_claim_number: null,
            is_root: false,
            is_manual: true,
            folder_properties: null,
            created_at: '02/26/2025 09:48:11 AM',
            updated_at: '02/26/2025 12:15:42 PM',
            deleted_at: null,
            is_active: true,
            is_deleted: false,
            is_duplicate: false,
            temp_id: '5f930675-f43b-11ef-ad74-70cd0d7eaa27',
            redact_document_path: null,
            redact_with_annotations: null,
            is_annotations: false
        }
    ]
};

const headerTemplate = () => {
    return (
        <div>
            <i className="pi pi-exclamation-triangle text-orange-600 text-2xl"></i> <span className="ml-1 text-2xl">Duplicate Files</span>
        </div>
    );
};

const DuplicateFilesDialog: React.FC<DuplicateFilesDialogProps> = ({ showDuplicateDialog, setShowDuplicateDialog, duplicateFilesData }) => {
    const handleDialogHide = () => {
        setShowDuplicateDialog(false);
    };

    return (
        <Dialog visible={showDuplicateDialog} draggable={false} onHide={handleDialogHide} header={headerTemplate} className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-5 lg:h-35rem">
            <div className="p-3">
                {/* {dummyData.duplicatedData.map((item, index) => ( */}
                {duplicateFilesData.map((item: any, index: any) => (
                    <div key={item.id} className="border-b py-2">
                        {item.file_number && (
                            <p>
                                <span className="font-bold">Claim Number:</span> {item.file_number}
                            </p>
                        )}
                        <p>
                            <span className="font-bold">Document Name:</span> {item.display_folder_name}
                        </p>
                        <p>
                            <span className="font-bold">Created On:</span> {convertDateFormat(item.created_at)}
                        </p>
                        {index !== duplicateFilesData.length - 1 && <Divider />}
                    </div>
                ))}
            </div>
        </Dialog>
    );
};

export default DuplicateFilesDialog;
