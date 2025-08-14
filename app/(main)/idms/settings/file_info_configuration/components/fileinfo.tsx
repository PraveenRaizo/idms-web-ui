import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { useAppSelector } from '@/store/page';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Panel } from 'primereact/panel';
import React, { useEffect, useState } from 'react';

const FileInfo = () => {
    const [selectedFileinfo, setSelectedFileinfo] = useState<any>();
    const [fileoptions, setFileoptions] = useState<any>();
    const [isloading, setIsLoading] = useState<any>();
    const [settingsdata, setSettingsdata] = useState<any>();
    const router = useRouter();
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };

    useEffect(() => {
        getOptions();
        // getSettings();
    }, []);
    const getOptions = () => {
        setIsLoading(true);
        commonService
            .getServices(`/file-settings/options-list-all`)
            .then((res) => {
                setFileoptions(res?.data);
                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
            });
    };
    // const getSettings = () => {
    //     setIsLoading(true);

    //     commonService
    //         .postService(`/file-settings/select-file-options`, {
    //             option_ids: ['50c7a516-5197-4125-b4dc-370d0a8f02c5', '59d4e132-d6ce-4b70-ac02-669344e464ef', '662e8fa0-f7b9-4927-be78-46027477dd1d']
    //         })
    //         .then((res) => {
    //             setSettingsdata(res?.data);
    //             const folderSettings = res?.data.find((setting: any) => setting.name === 'File')?.file_options || [];
    //             setSelectedFileinfo(folderSettings.map((option: any) => option.name));
    //             setIsLoading(false);
    //         })
    //         .catch((err) => {
    //             setIsLoading(false);
    //         });
    // };
    const handleCheckboxChange = (id: any) => {
        setFileoptions((prevOptions: any) => prevOptions?.map((option: any) => (option.id === id ? { ...option, is_selected: !option.is_selected } : option)));
    };
    const handleSubmit = async () => {
        setIsLoading(true);

        const body = {
            // id: settingsdata.find((setting: any) => setting.name === 'File')?.id,
            // name: settingsdata.find((setting: any) => setting.name === 'File')?.name,
            option_ids: fileoptions.filter((option: any) => option?.is_selected)?.map((field: any) => field?.id)
        };

        commonService
            .postService(`/file-settings/select-file-options`, body)
            .then((res) => {
                showSuccess(res.message);
                // router.push(`/idms/documents`);
                setIsLoading(false);
            })
            .catch((error) => {
                showError(error.message);
                setIsLoading(false);
            });
    };
    return (
        <div>
            {isloading && <Loader />}
            {fileoptions?.map((option: any) => (
                <div className="p-field-checkbox mb-3" key={option.id}>
                    <Checkbox inputId={option.id} checked={option?.is_selected} onChange={() => handleCheckboxChange(option.id)} />
                    <label htmlFor={option.id} className="ml-2">
                        {option.name}
                    </label>
                </div>
            ))}

            <div className="flex justify-content-end mt-4">
                {/* <Button label="OK" className="p-button-primary mr-2" /> */}
                <Button
                    label="Close"
                    className="p-button-secondary mr-2"
                    onClick={() => {
                        router.push('/idms/settings?index=0');
                    }}
                />
                <Button label="Apply" className="p-button-primary" onClick={() => (checkPermission('edit_general_settings') ? handleSubmit() : showWarning("You don't have the access to apply"))} />
            </div>
        </div>
    );
};

export default FileInfo;
