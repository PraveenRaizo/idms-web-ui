'use client';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Checkbox } from 'primereact/checkbox';
import { RadioButton } from 'primereact/radiobutton';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import IDMSLoader from '@/layout/IDMSLoader';
import { useAppSelector } from '@/store/page';
import Loader from '@/app/(main)/utilities/Loader';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const TreeOptionsUI = () => {
    const router = useRouter();

    const [folderOptions, setFolderOptions] = useState<any[]>([]);
    const [documentOptions, setDocumentOptions] = useState<any[]>([]);
    const [autoExpandOptions, setAutoExpandOptions] = useState<any[]>([]);
    const [settingsData, setSettingsData] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);

    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');
    const [selectedAutoExpandOption, setSelectedAutoExpandOption] = useState('');
    const [initialSelectedAutoExpandOption, setInitialSelectedAutoExpandOption] = useState('');
    const [fileoptions, setFileoptions] = useState<any>();
    const [selectedfileoptions, setSelectedFileoptions] = useState<any>();

    const [showFolderTypeNames, setShowFolderTypeNames] = useState(true);
    const [showFolderDescription, setShowFolderDescription] = useState(true);
    const [showFolderDate, setShowFolderDate] = useState(false);
    const [documentNode, setDocumentNode] = useState('file');
    const [autoExpand, setAutoExpand] = useState('file');
    const [selectedDocumentNode, setSelectedDocumentNode] = useState<string>('');
    const [selectedAutoExpand, setSelectedAutoExpand] = useState<string>('');
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const fetchSettings = async () => {
        // setLoading(true);

        const apiCallPromise = commonService
            .getServices(`/file-tree/settings-list-all`)
            .then((res) => {
                const data = res.data;
                setSettingsData(data);

                const folderSettings = data.find((setting: any) => setting.name === 'Folder Node Appearance')?.file_tree_options || [];
                setSelectedFolderOptions(folderSettings.map((option: any) => option.name));

                const documentSetting = data.find((setting: any) => setting.name === 'Document Node Apperance')?.file_tree_options[0]?.name || '';
                setSelectedDocumentOption(documentSetting);

                const autoExpandSetting = data.find((setting: any) => setting.name === 'Auto Expand Level')?.file_tree_options[0]?.name || '';
                setSelectedAutoExpandOption(autoExpandSetting);
                setInitialSelectedAutoExpandOption(autoExpandSetting);
                const FileSetting = data.find((setting: any) => setting.name === 'File View')?.file_tree_options[0]?.name || '';
                setSelectedFileoptions(FileSetting);
            })
            .catch((error) => {
                showError(error.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        // setLoading(false);
    };

    const fetchData = async () => {
        setLoading(true);
        const apiCallPromise = commonService
            .getServices(`/file-tree/options-list-all`)
            .then((res) => {
                const optionsData = res.data;
                const folderNodeOptions = optionsData
                    .filter((option: any) => ['Show folder type names', 'Show folder description', 'Show folder last modified date'].includes(option.name))
                    .sort(
                        (a: any, b: any) =>
                            ['Show folder type names', 'Show folder description', 'Show folder last modified date'].indexOf(a.name) - ['Show folder type names', 'Show folder description', 'Show folder last modified date'].indexOf(b.name)
                    );
                const documentNodeOptions = optionsData
                    .filter((option: any) =>
                        [
                            // 'Date, Type Name, Type Description',
                            'Date, Type Name, Document Description',
                            'Date, Document Description'
                        ].includes(option.name)
                    )
                    .sort(
                        (a: any, b: any) =>
                            ['Date, Type Name, Type Description', 'Date, Type Name, Document Description', 'Date, Document Description'].indexOf(a.name) -
                            ['Date, Type Name, Type Description', 'Date, Type Name, Document Description', 'Date, Document Description'].indexOf(b.name)
                    );
                const autoExpandLevelOptions = optionsData.filter((option: any) => ['File', 'Folder'].includes(option.name)).sort((a: any, b: any) => ['File', 'Folder'].indexOf(a.name) - ['File', 'Folder'].indexOf(b.name));
                const FileOptions = optionsData.filter((option: any) => ['Grid View', 'Tree View'].includes(option.name)).sort((a: any, b: any) => ['Grid View', 'Tree View'].indexOf(a.name) - ['Grid View', 'Tree View'].indexOf(b.name));
                setFolderOptions(folderNodeOptions);
                setDocumentOptions(documentNodeOptions);
                setAutoExpandOptions(autoExpandLevelOptions);
                setFileoptions(FileOptions);
                fetchSettings();
            })
            .catch((error) => {
                showError(error.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCheckboxChange = (optionName: any) => {
        setSelectedFolderOptions((prev) => (prev.includes(optionName) ? prev.filter((name) => name !== optionName) : [...prev, optionName]));
    };

    const settings = () => {
        router.push('/idms/settings?index=1');
    };

    const handleSubmit = async () => {
        setLoading(true);

        const autoExpandOptionFinal = selectedfileoptions === 'Grid View' ? initialSelectedAutoExpandOption : selectedAutoExpandOption;
        const body = [
            {
                id: settingsData.find((setting: any) => setting.name === 'Folder Node Appearance')?.id,
                option_ids: folderOptions.filter((option: any) => selectedFolderOptions.includes(option.name)).map((option: any) => option.id)
            },
            {
                id: settingsData.find((setting: any) => setting.name === 'Document Node Apperance')?.id,
                option_ids: documentOptions.filter((option: any) => option.name === selectedDocumentOption).map((option: any) => option.id)
            },
            {
                id: settingsData.find((setting: any) => setting.name === 'Auto Expand Level')?.id,
                option_ids: autoExpandOptions.filter((option: any) => option.name === autoExpandOptionFinal).map((option: any) => option.id)
            },
            {
                id: settingsData.find((setting: any) => setting.name === 'File View')?.id,
                option_ids: fileoptions.filter((option: any) => option.name === selectedfileoptions).map((option: any) => option.id)
            }
        ];

        const apiCallPromise = commonService
            .patchService(`/file-tree/settings`, body)
            .then((res) => {
                showSuccess(res.message);
                router.push(`/idms/documents`);
            })
            .catch((error) => {
                showError(error.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);

        setLoading(false);
    };

    return (
        <div>
            {loading && <Loader />}
            <Button label="Back to settings" className="ml-2" link icon="pi pi-arrow-left" onClick={settings} />
            <div className="p-4">
                <h3>File View Options</h3>

                {/* <Card title="File View" className="mb-4">
                    {fileoptions?.map((option: any) => (
                        <div className="p-field-radiobutton mb-4" key={option.id}>
                            <RadioButton inputId={option.id} name="fileview" value={option.name} onChange={(e) => setSelectedFileoptions(e.value)} checked={selectedfileoptions === option.name} />
                            <label htmlFor={option.id} className="ml-2">
                                {option.name}
                            </label>
                        </div>
                    ))}
                </Card> */}

                {/* Folder Node Appearance */}
                <Card title="Folder Node Appearance" className="mb-3">
                    {folderOptions.map((option) => (
                        <div className="p-field-checkbox mb-3" key={option.id}>
                            <Checkbox inputId={option.id} checked={selectedFolderOptions.includes(option.name)} onChange={() => handleCheckboxChange(option.name)} />
                            <label htmlFor={option.id} className="ml-2">
                                {option.name}
                            </label>
                        </div>
                    ))}
                </Card>

                {/* Document Node Appearance */}
                <Card title="Document Node Appearance" className="mb-4">
                    {documentOptions.map((option) => (
                        <div className="p-field-radiobutton mb-4" key={option.id}>
                            <RadioButton inputId={option.id} name="documentNode" value={option.name} onChange={(e) => setSelectedDocumentOption(e.value)} checked={selectedDocumentOption === option.name} />
                            <label htmlFor={option.id} className="ml-2">
                                {option.name}
                            </label>
                        </div>
                    ))}
                </Card>

                {selectedfileoptions !== 'Grid View' && (
                    <Card title="Auto Expand Level" className="mb-4">
                        {autoExpandOptions.map((option) => (
                            <div className="p-field-radiobutton mb-4" key={option.id}>
                                <RadioButton inputId={option.id} name="autoExpand" value={option.name} onChange={(e) => setSelectedAutoExpandOption(e.value)} checked={selectedAutoExpandOption === option.name} />
                                <label htmlFor={option.id} className="ml-2">
                                    {option.name}
                                </label>
                            </div>
                        ))}
                    </Card>
                )}

                <div className="flex justify-content-end mt-4">
                    {/* <Button label="OK" className="p-button-primary mr-2" /> */}
                    <Button
                        label="Close"
                        className="p-button-secondary mr-2"
                        onClick={() => {
                            router.push('/idms/settings?index=1');
                        }}
                    />
                    <Button label="Apply" className="p-button-primary" onClick={() => (checkPermission('edit_advanced_settings') ? handleSubmit() : showWarning("You don't have the access to apply"))} />
                </div>
            </div>
        </div>
    );
};

export default TreeOptionsUI;
