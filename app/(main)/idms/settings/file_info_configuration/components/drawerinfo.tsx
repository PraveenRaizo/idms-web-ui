import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { useAppSelector } from '@/store/page';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Panel } from 'primereact/panel';
import React, { useEffect, useState } from 'react';

const DrawerInfo = () => {
    const [selectedDrawerinfo, setselectedDrawerinfo] = useState<any>();
    const [draweroptions, setdraweroptions] = useState<any>();
    const [isloading, setIsLoading] = useState<any>();
    const [settingsdata, setSettingsdata] = useState<any>();
    const router = useRouter();
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };

    useEffect(() => {
        getOptions();
        getSettings();
    }, []);
    const getOptions = () => {
        setIsLoading(true);
        commonService
            .getServices(`/drawer-settings/options-list-all`)
            .then((res) => {
                setdraweroptions(res?.data);
                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
            });
    };
    const getSettings = () => {
        setIsLoading(true);

        commonService
            .getServices(`/drawer-settings/settings-list-all`)
            .then((res) => {
                setSettingsdata(res?.data);
                const folderSettings = res?.data.find((setting: any) => setting.name === 'Drawer')?.drawer_options || [];
                setselectedDrawerinfo(folderSettings.map((option: any) => option.name));
                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
            });
    };
    const handleCheckboxChange = (optionName: any) => {
        setselectedDrawerinfo((prev: any) => (prev.includes(optionName) ? prev.filter((name: any) => name !== optionName) : [...prev, optionName]));
    };
    const handleSubmit = async () => {
        setIsLoading(true);

        const body = [
            {
                id: settingsdata.find((setting: any) => setting.name === 'File')?.id,
                name: settingsdata.find((setting: any) => setting.name === 'File')?.name,
                option_ids: draweroptions.filter((option: any) => selectedDrawerinfo.includes(option.name)).map((option: any) => option.id)
            }
        ];

        commonService
            .patchService(`/drawer-settings/settings`, body)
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
            {draweroptions?.map((option: any) => (
                <div className="p-field-checkbox mb-3" key={option.id}>
                    <Checkbox inputId={option.id} checked={selectedDrawerinfo?.includes(option.name)} onChange={() => handleCheckboxChange(option.name)} />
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
                <Button label="Apply" className="p-button-primary" onClick={() => (checkPermission('edit_advanced_settings') ? handleSubmit() : showWarning("You don't have the access to apply"))} />
            </div>
        </div>
    );
};

export default DrawerInfo;
