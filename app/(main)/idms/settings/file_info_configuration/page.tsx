'use client';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { Checkbox, CheckboxChangeEvent } from 'primereact/checkbox';
import { Panel } from 'primereact/panel';
import { useState } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Dropdown } from 'primereact/dropdown';
import { RadioButton } from 'primereact/radiobutton';
import FileNavigate from './components/fileNavigate';
import FileInfo from './components/fileinfo';
import DrawerInfo from './components/drawerinfo';
import { useAppSelector } from '@/store/page';
interface Category {
    name: string;
    key: string;
}

export default function FileConfiguration() {
    const router = useRouter();
    const [formdata, setFormData] = useState<any[]>([]);
    const [locationcollape, setLocationCollape] = useState<boolean>(true);
    const [drawercollapse, setDrawerCollapse] = useState<boolean>(true);
    const [filecollapse, setFileCollapse] = useState<boolean>(true);
    const [filebarcollapse, setFilebarcollapse] = useState<boolean>(false);
    const [relatedfilescollapse, setRelatedFilescollapse] = useState<boolean>(false);
    const [markedpagescollapse, setMarkedPagescollapse] = useState<boolean>(false);

    const locationData: Category[] = [
        { name: 'Location Name', key: 'location_name' },
        { name: 'Location Type', key: 'location_type' }
    ];

    const drawerData: Category[] = [
        { name: 'Drawer Name', key: 'drawer_name' },
        { name: 'Drawer Type', key: 'drawer_type' }
    ];

    const fileData: Category[] = [
        { name: 'File Name', key: 'file_name' },
        { name: 'File Type', key: 'file_type' },
        { name: 'File Num. Part 1', key: 'file_num_part_1' },
        { name: 'File Num. Part 2', key: 'file_num_part_2' },
        { name: 'File Num. Part 3', key: 'file_num_part_3' },
        { name: 'File Number', key: 'file_number' },
        { name: 'Full File Number', key: 'full_file_number' },
        { name: 'Is File Temporary', key: 'is_file_temporary' }
    ];

    const attributeData: Category[] = [
        { name: 'Claim[String]', key: 'claim' },
        { name: 'Last, First Name[String]', key: 'last_first_name' },
        { name: 'Sub Claim Number[Claim+SubClaim][String]', key: 'sub_claim_number' },
        { name: 'S3 Case Number[String]', key: 's3_case' },
        { name: 'CMS Case Number[String]', key: 'cms_case' },
        { name: 'BR Number[String]', key: 'br_number' },
        { name: 'Index Number[String]', key: 'index' },
        { name: 'Conciliation Number[String]', key: 'conciliation' },
        { name: 'AAA Number[String]', key: 'aaa_number' },
        { name: 'AFI Number[String]', key: 'afi_number' },
        { name: 'Date Of loss[DateTime]', key: 'date_of_loss' },
        { name: 'Time Of loss[DateTime]', key: 'time_of_loss' },
        { name: 'Insured name[String]', key: 'insured_name' }
    ];

    const attributeData1: Category[] = [
        { name: 'Claim[String]', key: 'claim' },
        { name: 'Last, First Name[String]', key: 'last_first_name' },
        { name: 'Sub Claim Number[Claim+SubClaim][String]', key: 'sub_claim_number' },
        { name: 'S3 Case Number[String]', key: 's3_case' },
        { name: 'CMS Case Number[String]', key: 'cms_case' },
        { name: 'BR Number[String]', key: 'br_number' },
        { name: 'Index Number[String]', key: 'index' },
        { name: 'Conciliation Number[String]', key: 'conciliation' },
        { name: 'AAA Number[String]', key: 'aaa_number' },
        { name: 'AFI Number[String]', key: 'afi_number' },
        { name: 'Date Of loss[DateTime]', key: 'date_of_loss' },
        { name: 'Time Of loss[DateTime]', key: 'time_of_loss' },
        { name: 'Insured name[String]', key: 'insured_name' }
    ];

    const attributeData2: Category[] = [
        { name: 'Claim[String]', key: 'claim' },
        { name: 'Last, First Name[String]', key: 'last_first_name' },
        { name: 'Sub Claim Number[Claim+SubClaim][String]', key: 'sub_claim_number' },
        { name: 'S3 Case Number[String]', key: 's3_case' },
        { name: 'CMS Case Number[String]', key: 'cms_case' },
        { name: 'BR Number[String]', key: 'br_number' },
        { name: 'Index Number[String]', key: 'index' },
        { name: 'Conciliation Number[String]', key: 'conciliation' },
        { name: 'AAA Number[String]', key: 'aaa_number' },
        { name: 'AFI Number[String]', key: 'afi_number' },
        { name: 'Date Of loss[DateTime]', key: 'date_of_loss' },
        { name: 'Time Of loss[DateTime]', key: 'time_of_loss' },
        { name: 'Insured name[String]', key: 'insured_name' }
    ];

    const [selectedLocationData, setSelectedLocationData] = useState<Category[]>([locationData[1]]);
    const [selectedDrawerData, setSelectedDrawerData] = useState<Category[]>([drawerData[0]]);
    const [selectedFileData, setSelectedFileData] = useState<Category[]>([fileData[1]]);
    const [selectedAttributeData, setSelectedAttributeData] = useState<Category[]>([]);
    const [selectedAttributeData1, setSelectedAttributeData1] = useState<Category[]>([]);
    const [selectedAttributeData2, setSelectedAttributeData2] = useState<Category[]>([]);
    const [filenameorder, setFileNameOrder] = useState<any>('show_number');
    const [openNew, setOpenNew] = useState<any>('open_new_at_bottom');
    const [showrelatedfiles, setShowrelatedfiles] = useState<any>('show');
    const [listtype, setListType] = useState<any>('group_by_type');
    const [showmarkedpages, setShowmarkedpages] = useState<any>('auto_hide');

    const locationHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Location</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    const fileHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">File</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };
    const FileNavigatorTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">File Navigator</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    const attributeHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Attributes</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };
    const FilebarheaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">File Bar</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    const RelatedFilesHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Related Files</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };
    const MArkedPagesHeaderTemplate = (options: any) => {
        const className = `${options.className} justify-content-space-between`;
        return (
            <div className={className}>
                <div>
                    <span className="font-bold text-xl">Marked Pages</span>
                </div>
                <div>{options.togglerElement}</div>
            </div>
        );
    };

    const backToSettings = () => {
        router.push('/idms/settings?index=0');
    };

    const onLocationChange = (e: CheckboxChangeEvent) => {
        let _selectedLocationData = [...selectedLocationData];

        if (e.checked) _selectedLocationData.push(e.value);
        else _selectedLocationData = _selectedLocationData.filter((data) => data.key !== e.value.key);

        setSelectedLocationData(_selectedLocationData);
    };

    const onDrawerChange = (e: CheckboxChangeEvent) => {
        let _selectedDrawerData = [...selectedDrawerData];

        if (e.checked) _selectedDrawerData.push(e.value);
        else _selectedDrawerData = _selectedDrawerData.filter((data) => data.key !== e.value.key);

        setSelectedDrawerData(_selectedDrawerData);
    };

    const onFileChange = (e: CheckboxChangeEvent) => {
        let _selectedFileData = [...selectedFileData];

        if (e.checked) _selectedFileData.push(e.value);
        else _selectedFileData = _selectedFileData.filter((data) => data.key !== e.value.key);

        setSelectedFileData(_selectedFileData);
    };

    const onAttributeChange = (e: CheckboxChangeEvent) => {
        let _selectedAttributeData = [...selectedAttributeData];

        if (e.checked) _selectedAttributeData.push(e.value);
        else _selectedAttributeData = _selectedAttributeData.filter((data) => data.key !== e.value.key);

        setSelectedAttributeData(_selectedAttributeData);
    };

    const onAttributeChange1 = (e: CheckboxChangeEvent) => {
        let _selectedAttributeData1 = [...selectedAttributeData1];

        if (e.checked) _selectedAttributeData1.push(e.value);
        else _selectedAttributeData1 = _selectedAttributeData1.filter((data) => data.key !== e.value.key);

        setSelectedAttributeData1(_selectedAttributeData1);
    };

    const onAttributeChange2 = (e: CheckboxChangeEvent) => {
        let _selectedAttributeData2 = [...selectedAttributeData2];

        if (e.checked) _selectedAttributeData2.push(e.value);
        else _selectedAttributeData2 = _selectedAttributeData2.filter((data) => data.key !== e.value.key);

        setSelectedAttributeData2(_selectedAttributeData2);
    };

    const renderAttributeContent = () => {
        return (
            <div className="flex flex-column gap-3 p-2" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                {attributeData.map((data) => {
                    return (
                        <div key={data.key} className="flex align-items-center">
                            <Checkbox inputId={data.key} name="category" value={data} onChange={onAttributeChange} checked={selectedAttributeData.some((item) => item.key === data.key)} />
                            <label htmlFor={data.key} className="ml-2">
                                {data.name}
                            </label>
                        </div>
                    );
                })}
            </div>
        );
    };
    const attributeContent = renderAttributeContent();

    const renderAttributeContent1 = () => {
        return (
            <div className="flex flex-column gap-3 p-2" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                {attributeData1.map((data) => {
                    return (
                        <div key={data.key} className="flex align-items-center">
                            <Checkbox inputId={data.key} name="category" value={data} onChange={onAttributeChange1} checked={selectedAttributeData1.some((item) => item.key === data.key)} />
                            <label htmlFor={data.key} className="ml-2">
                                {data.name}
                            </label>
                        </div>
                    );
                })}
            </div>
        );
    };
    const attributeContent1 = renderAttributeContent1();

    const renderAttributeContent2 = () => {
        return (
            <div className="flex flex-column gap-3 p-2" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                {attributeData2.map((data) => {
                    return (
                        <div key={data.key} className="flex align-items-center">
                            <Checkbox inputId={data.key} name="category" value={data} onChange={onAttributeChange2} checked={selectedAttributeData2.some((item) => item.key === data.key)} />
                            <label htmlFor={data.key} className="ml-2">
                                {data.name}
                            </label>
                        </div>
                    );
                })}
            </div>
        );
    };
    const attributeContent2 = renderAttributeContent2();

    const renderfilebarcontent = () => {
        return (
            <>
                <div className="card flex ">
                    <div className="flex flex-wrap gap-3">
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient1" name="show_number" value="show_number" onChange={(e) => setFileNameOrder(e.value)} checked={filenameorder === 'show_number'} />
                            <label htmlFor="ingredient1" className="ml-2">
                                Show number first
                            </label>
                        </div>
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient2" name="show_name" value="show_name" onChange={(e) => setFileNameOrder(e.value)} checked={filenameorder === 'show_name'} />
                            <label htmlFor="ingredient2" className="ml-2">
                                Show name first
                            </label>
                        </div>
                    </div>
                </div>
                <div className="card flex ">
                    <div className="flex flex-wrap gap-3">
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient1" name="show_number" value="open_new_at_top" onChange={(e) => setOpenNew(e.value)} checked={openNew === 'open_new_at_top'} />
                            <label htmlFor="ingredient1" className="ml-2">
                                Open new at the top
                            </label>
                        </div>
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient2" name="show_name" value="open_new_at_bottom" onChange={(e) => setOpenNew(e.value)} checked={openNew === 'open_new_at_bottom'} />
                            <label htmlFor="ingredient2" className="ml-2">
                                Open new at the bottom
                            </label>
                        </div>
                    </div>
                </div>
            </>
        );
    };

    const FileBarContent = renderfilebarcontent();

    const renderrelatedfilescontent = () => {
        return (
            <>
                <div className="card flex ">
                    <div className="flex flex-wrap gap-3">
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient1" name="show_number" value="show" onChange={(e) => setShowrelatedfiles(e.value)} checked={showrelatedfiles === 'show'} />
                            <label htmlFor="ingredient1" className="ml-2">
                                Show
                            </label>
                        </div>
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient2" name="show_name" value="auto_hide" onChange={(e) => setShowrelatedfiles(e.value)} checked={showrelatedfiles === 'auto_hide'} />
                            <label htmlFor="ingredient2" className="ml-2">
                                Auto Hide
                            </label>
                        </div>
                    </div>
                </div>
                <div className="card flex ">
                    <div className="flex flex-wrap gap-3">
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient1" name="show_number" value="flat_list" onChange={(e) => setListType(e.value)} checked={listtype === 'flat_list'} />
                            <label htmlFor="ingredient1" className="ml-2">
                                Flat list
                            </label>
                        </div>
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient2" name="show_name" value="group_by_type" onChange={(e) => setListType(e.value)} checked={listtype === 'group_by_type'} />
                            <label htmlFor="ingredient2" className="ml-2">
                                Group By Type
                            </label>
                        </div>
                    </div>
                </div>
            </>
        );
    };

    const RelatedFilesContent = renderrelatedfilescontent();

    const rendermarkedpages = () => {
        return (
            <>
                <div className="card flex ">
                    <div className="flex flex-wrap gap-3">
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient1" name="show_number" value="show" onChange={(e) => setShowmarkedpages(e.value)} checked={showmarkedpages === 'show'} />
                            <label htmlFor="ingredient1" className="ml-2">
                                Show
                            </label>
                        </div>
                        <div className="flex align-items-center">
                            <RadioButton inputId="ingredient2" name="show_name" value="auto_hide" onChange={(e) => setShowmarkedpages(e.value)} checked={showmarkedpages === 'auto_hide'} />
                            <label htmlFor="ingredient2" className="ml-2">
                                Auto Hide
                            </label>
                        </div>
                    </div>
                </div>
            </>
        );
    };

    const MarkedPagesContent = rendermarkedpages();
    const renderLocationConent = () => {
        return (
            <div className="flex flex-column gap-3">
                {locationData.map((data) => {
                    return (
                        <div key={data.key} className="flex align-items-center">
                            <Checkbox inputId={data.key} name="category" value={data} onChange={onLocationChange} checked={selectedLocationData.some((item) => item.key === data.key)} />
                            <label htmlFor={data.key} className="ml-2">
                                {data.name}
                            </label>
                        </div>
                    );
                })}
                <Panel headerTemplate={attributeHeaderTemplate} toggleable collapsed={locationcollape} onToggle={() => setLocationCollape(!locationcollape)}>
                    {attributeContent}
                </Panel>
            </div>
        );
    };

    const renderDrawerConent = () => {
        return (
            <div className="flex flex-column gap-3">
                {drawerData.map((data) => {
                    return (
                        <div key={data.key} className="flex align-items-center">
                            <Checkbox inputId={data.key} name="category" value={data} onChange={onDrawerChange} checked={selectedDrawerData.some((item) => item.key === data.key)} />
                            <label htmlFor={data.key} className="ml-2">
                                {data.name}
                            </label>
                        </div>
                    );
                })}
                <Panel headerTemplate={attributeHeaderTemplate} toggleable collapsed={drawercollapse} onToggle={() => setDrawerCollapse(!drawercollapse)}>
                    {attributeContent1}
                </Panel>
            </div>
        );
    };

    const renderFileConent = () => {
        return (
            <>
                <div className="flex flex-column gap-3">
                    {fileData.map((data) => {
                        return (
                            <div key={data.key} className="flex align-items-center">
                                <Checkbox inputId={data.key} name="category" value={data} onChange={onFileChange} checked={selectedFileData.some((item) => item.key === data.key)} />
                                <label htmlFor={data.key} className="ml-2">
                                    {data.name}
                                </label>
                            </div>
                        );
                    })}
                    <Panel headerTemplate={attributeHeaderTemplate} toggleable collapsed={filecollapse} onToggle={() => setFileCollapse(!filecollapse)}>
                        {attributeContent2}
                    </Panel>
                </div>
            </>
        );
    };

    const renderFileBar = () => {
        return (
            <>
                <Panel headerTemplate={FilebarheaderTemplate} toggleable collapsed={filebarcollapse} onToggle={() => setFilebarcollapse(!filebarcollapse)}>
                    {FileBarContent}
                </Panel>
                <Panel headerTemplate={RelatedFilesHeaderTemplate} toggleable collapsed={relatedfilescollapse} onToggle={() => setRelatedFilescollapse(!relatedfilescollapse)}>
                    {RelatedFilesContent}
                </Panel>
                <Panel headerTemplate={MArkedPagesHeaderTemplate} toggleable collapsed={markedpagescollapse} onToggle={() => setMarkedPagescollapse(!markedpagescollapse)}>
                    {MarkedPagesContent}
                </Panel>
            </>
        );
    };
    const handleReset = () => {
        setFileNameOrder('');
        setShowmarkedpages('');
        setOpenNew('');
        setShowrelatedfiles('');
        setListType('');
    };

    const handleSubmit = () => {
        setFormData([...selectedLocationData, ...selectedDrawerData, ...selectedFileData]);
        backToSettings();
    };

    const locationContent = renderLocationConent();
    const drawerContent = renderDrawerConent();
    const fileContent = renderFileConent();
    const filebarContent = renderFileBar();

    return (
        <>
            <Button label="Back To Settings" className="mb-2 mr-4" link icon="pi pi-arrow-left" onClick={backToSettings} />
            {/* <div className="grid"> */}
            {/* <div className="col-12">
                    <div className="card p-4 flex flex-column gap-5">
                        <div className="flex">
                            <div className="flex-auto">
                                <Panel headerTemplate={locationHeaderTemplate} toggleable>
                                    {locationContent}
                                </Panel>
                            </div>
                            <div className="flex-auto">
                                <Panel headerTemplate={drawerHeaderTemplate} toggleable>
                                    {drawerContent}
                                </Panel>
                            </div>
                            <div className="flex-auto">
                                <Panel headerTemplate={fileHeaderTemplate} toggleable>
                                    {fileContent}
                                </Panel>
                            </div>
                        </div>
                        <div className="flex">
                            <div className="flex-auto">
                                <Panel headerTemplate={FilebarTemplate} toggleable>
                                    {fileContent}
                                </Panel>
                            </div>
                        </div>
                        <div className="flex justify-content-end">
                            <Button label="Submit" className="mb-2" onClick={handleSubmit} />
                        </div>
                    </div>
                </div> */}
            <TabView className="ml-2">
                {/* <TabPanel header="Location">
                    <p className="m-0">
                        <Panel headerTemplate={locationHeaderTemplate} toggleable>
                            {locationContent}
                        </Panel>
                    </p>
                </TabPanel> */}
                {/* <TabPanel header="Drawer">
                    <p className="m-0">
                        <DrawerInfo />
                    </p>
                </TabPanel> */}
                <TabPanel header="File">
                    <p className="m-0">
                        <Panel headerTemplate={fileHeaderTemplate} toggleable>
                            <FileInfo />
                        </Panel>
                    </p>
                </TabPanel>
                <TabPanel header="File Navigator">
                    <FileNavigate />
                </TabPanel>
            </TabView>
            {/* </div> */}
        </>
    );
}
