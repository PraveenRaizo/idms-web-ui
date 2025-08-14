'use client';

import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import Loader from '@/app/(main)/utilities/Loader';
import axios from 'axios';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import { Toast } from 'primereact/toast';
import React, { useRef, useState } from 'react';

interface FilesInfoDialogProps {
    showInfoDialog: boolean;
    setShowInfoDialog: (visible: boolean) => void;
    fileData: any;
    callback: (data: any) => void;
}

const FilesInfoDialog: React.FC<FilesInfoDialogProps> = ({ showInfoDialog, setShowInfoDialog, fileData, callback }) => {
    const toast = useRef<Toast | null>(null);
    const [isloading, setIsLoading] = useState<any>(false);
    const handleDialogHide = () => {
        setShowInfoDialog(false);
    };

    const headerTemplate = () => {
        return (
            <div className="flex align-items-center gap-2">
                <i className="pi pi-info-circle text-primary text-2xl"></i> <span className="ml-1 text-2xl">File Info</span>
            </div>
        );
    };

    const handleRetryOption = () => {
        setIsLoading(true);
        const payload = {
            temp_id: fileData?.temp_id
        };

        axios
            .post(`${process?.env?.NEXT_PUBLIC_SCAN_URL}/rerun-temp-file`, payload)
            .then((res) => {
                const retryData = {
                    claim_number: res?.data?.data?.claim_number ? res?.data?.data?.claim_number : fileData.claim_number,
                    claimant_name: res?.data?.data?.claimant_name ? res?.data?.data?.claimant_name : fileData.claimant_name,
                    created_at: fileData?.created_at,
                    file_type: fileData?.file_type,
                    reason: fileData?.reason,
                    service_provider: fileData?.service_provider,
                    sub_claim_number: res?.data?.data?.sub_claim_number ? res?.data?.data?.sub_claim_number : fileData.sub_claim_number,
                    // sub_claimant_name: fileData?.sub_claimant_name,
                    temp_id: fileData?.temp_id,
                    loss_type: res?.data?.data?.loss_type ? res?.data?.data?.loss_type : fileData.loss_type,
                    claimant: res?.data?.data?.claimant ? res?.data?.data?.claimant : fileData.claimant
                };
                callback(retryData);
                setIsLoading(false);
            })
            .catch((error) => {
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error during retry',
                    detail: error.message,
                    life: 3000
                });
                setIsLoading(false);
            });

        // axios
        //     .post(`${process?.env?.NEXT_PUBLIC_SCAN_URL}/rerun-temp-file`, {
        //         temp_id: fileData?.temp_id
        //     }, {
        //         headers: {
        //             'Content-Type': 'application/json',
        //         },
        //     })
        //     .then((res) => {
        //         callback(fileData);
        //         setIsLoading(false);
        //     })
        //     .catch((error) => {
        //         console.error("handleRetryOption_error", error);
        //         setIsLoading(false);
        //     });
    };

    return (
        <>
            <Toast ref={toast} />
            <Dialog visible={showInfoDialog} draggable={false} onHide={handleDialogHide} header={headerTemplate} className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-5 lg:h-35rem">
                {isloading && <Loader />}
                <div className="grid">
                    <div className="col-12">
                        <div className="flex flex-column gap-2 px-2">
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Document Type:</span>
                                <span className="col-6">{fileData?.file_type ? fileData?.file_type : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Claim Number:</span>
                                <span className="col-6">{fileData?.file_number ? fileData?.file_number : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Claimant Name:</span>
                                <span className="col-6">{fileData?.claimant_name ? fileData?.claimant_name : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Service Provider:</span>
                                <span className="col-6">{fileData?.service_provider ? fileData?.service_provider : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Sub Claim Number:</span>
                                <span className="col-6">{fileData?.sub_claim_number ? fileData?.sub_claim_number : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Sub Claimant Name:</span>
                                <span className="col-6">{fileData?.sub_claimant_name ? fileData?.sub_claimant_name : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Reason:</span>
                                <span className="col-6">{fileData?.reason ? fileData?.reason : 'Unable to fetch relevant information'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Created On:</span>
                                <span className="col-6">{fileData?.created_at ? convertDateFormat(fileData?.created_at) : '-'}</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="col-6 font-bold">Click to fetch the latest updated information:</span>
                                <span className="col-6">
                                    <Button onClick={handleRetryOption}>Redo</Button>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default FilesInfoDialog;
