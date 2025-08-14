import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Panel } from 'primereact/panel';
import { RadioButton } from 'primereact/radiobutton';
import useForm from '@/app/hooks/useForm';
import { FileNavigateValidation } from '@/app/hooks/validateRules';
import IDMSLoader from '@/layout/IDMSLoader';
import { commonService } from '@/app/helpers/common.service';
import { showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@/store/page';
import Loader from '@/app/(main)/utilities/Loader';
const FileNavigate = () => {
    const [filebarcollapse, setFilebarcollapse] = useState<boolean>(false);
    const [relatedfilescollapse, setRelatedFilescollapse] = useState<boolean>(false);
    const [markedpagescollapse, setMarkedPagescollapse] = useState<boolean>(false);
    const [isloading, setisLoading] = useState<any>(true);
    const router = useRouter();
    const dispatch = useAppDispatch();
    const initialValue = {
        filebar_show: '',
        filebar_open: '',
        related_files: '',
        relatedfiles_type: '',
        marked_pages: ''
    };
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    useEffect(() => {
        getFileNavigate();
    }, []);

    const getFileNavigate = () => {
        setisLoading(true);
        commonService
            .getServices('/file-navigator-options')
            .then((res) => {
                setPatchValue({
                    ...res.data
                });
            })
            .catch((err) => {})
            .finally(() => {
                setisLoading(false);
            });
    };

    const formSubmit = () => {
        if (!checkPermission('edit_general_settings')) {
            showWarning("You don't have the required access to edit");
            return;
        }
        setisLoading(true);
        const bodyData = { ...values };
        if (bodyData.id) delete bodyData.id;
        commonService
            .postPutService(values?.id ? `/file-navigator-options/${values.id}` : `/file-navigator-options`, { ...bodyData }, values?.id ? 'PATCH' : 'POST')
            .then((res: any) => {
                showSuccess(res?.message);
                router.push('/idms/documents');
            })
            .catch((err: any) => {})
            .finally(() => {
                setisLoading(false);
            });
    };

    const { errors, values, setPatchValue, setUpdateValue, handleSubmit } = useForm(initialValue, formSubmit, FileNavigateValidation);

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
    return (
        <form onSubmit={(e) => handleSubmit(e)} noValidate>
            {isloading && <Loader />}
            <p className="m-0">
                <>
                    <Panel headerTemplate={FilebarheaderTemplate} toggleable collapsed={filebarcollapse} onToggle={() => setFilebarcollapse(!filebarcollapse)}>
                        <>
                            <div className="card flex ">
                                <div className="flex flex-wrap gap-3">
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.filebar_show ? 'p-invalid' : ''}
                                            inputId="show_number_first"
                                            name="show_number_first"
                                            value="show_number_first"
                                            onChange={(e: any) => setUpdateValue('filebar_show', e.value)}
                                            checked={values.filebar_show === 'show_number_first'}
                                        />
                                        <label htmlFor="show_number_first" className="ml-2">
                                            Show number first
                                        </label>
                                    </div>
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.filebar_show ? 'p-invalid' : ''}
                                            inputId="show_name_first"
                                            name="show_name_first"
                                            value="show_name_first"
                                            onChange={(e: any) => setUpdateValue('filebar_show', e.value)}
                                            checked={values.filebar_show === 'show_name_first'}
                                        />
                                        <label htmlFor="show_name_first" className="ml-2">
                                            Show name first
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="card flex ">
                                <div className="flex flex-wrap gap-3">
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.filebar_open ? 'p-invalid' : ''}
                                            inputId="open_new_at_the_top"
                                            name="open_new_at_the_top"
                                            value="open_new_at_the_top"
                                            onChange={(e: any) => setUpdateValue('filebar_open', e.value)}
                                            checked={values.filebar_open === 'open_new_at_the_top'}
                                        />
                                        <label htmlFor="open_new_at_the_top" className="ml-2">
                                            Open new at the top
                                        </label>
                                    </div>
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.filebar_open ? 'p-invalid' : ''}
                                            inputId="open_new_at_the_bottom"
                                            name="open_new_at_the_bottom"
                                            value="open_new_at_the_bottom"
                                            onChange={(e: any) => setUpdateValue('filebar_open', e.value)}
                                            checked={values.filebar_open === 'open_new_at_the_bottom'}
                                        />
                                        <label htmlFor="open_new_at_the_bottom" className="ml-2">
                                            Open new at the bottom
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </>
                    </Panel>
                    <Panel headerTemplate={RelatedFilesHeaderTemplate} toggleable collapsed={relatedfilescollapse} onToggle={() => setRelatedFilescollapse(!relatedfilescollapse)}>
                        <>
                            <div className="card flex ">
                                <div className="flex flex-wrap gap-3">
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.related_files ? 'p-invalid' : ''}
                                            inputId="show"
                                            name="show"
                                            value="show"
                                            onChange={(e: any) => setUpdateValue('related_files', e.value)}
                                            checked={values.related_files === 'show'}
                                        />
                                        <label htmlFor="show" className="ml-2">
                                            Show
                                        </label>
                                    </div>
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.related_files ? 'p-invalid' : ''}
                                            inputId="auto_hide"
                                            name="auto_hide"
                                            value="auto_hide"
                                            onChange={(e: any) => setUpdateValue('related_files', e.value)}
                                            checked={values.related_files === 'auto_hide'}
                                        />
                                        <label htmlFor="auto_hide" className="ml-2">
                                            Auto Hide
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="card flex ">
                                <div className="flex flex-wrap gap-3">
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.relatedfiles_type ? 'p-invalid' : ''}
                                            inputId="flat_list"
                                            name="flat_list"
                                            value="flat_list"
                                            onChange={(e: any) => setUpdateValue('relatedfiles_type', e.value)}
                                            checked={values.relatedfiles_type === 'flat_list'}
                                        />
                                        <label htmlFor="flat_list" className="ml-2">
                                            Flat list
                                        </label>
                                    </div>
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.relatedfiles_type ? 'p-invalid' : ''}
                                            inputId="group_by_type"
                                            name="group_by_type"
                                            value="group_by_type"
                                            onChange={(e: any) => setUpdateValue('relatedfiles_type', e.value)}
                                            checked={values.relatedfiles_type === 'group_by_type'}
                                        />
                                        <label htmlFor="group_by_type" className="ml-2">
                                            Group By Type
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </>
                    </Panel>
                    <Panel headerTemplate={MArkedPagesHeaderTemplate} toggleable collapsed={markedpagescollapse} onToggle={() => setMarkedPagescollapse(!markedpagescollapse)}>
                        <>
                            <div className="card flex ">
                                <div className="flex flex-wrap gap-3">
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.marked_pages ? 'p-invalid' : ''}
                                            inputId="marked_show"
                                            name="marked_show"
                                            value="show"
                                            onChange={(e: any) => setUpdateValue('marked_pages', e.value)}
                                            checked={values.marked_pages === 'show'}
                                        />
                                        <label htmlFor="marked_show" className="ml-2">
                                            Show
                                        </label>
                                    </div>
                                    <div className="flex align-items-center">
                                        <RadioButton
                                            className={errors.marked_pages ? 'p-invalid' : ''}
                                            inputId="marked_auto_hide"
                                            name="marked_auto_hide"
                                            value="auto_hide"
                                            onChange={(e: any) => setUpdateValue('marked_pages', e.value)}
                                            checked={values.marked_pages === 'auto_hide'}
                                        />
                                        <label htmlFor="marked_auto_hide" className="ml-2">
                                            Auto Hide
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </>
                    </Panel>
                </>
            </p>
            <div className="flex gap-2 justify-content-end mt-5">
                {/* <Button outlined onClick={handleReset}>
                            Reset
                        </Button> */}

                <Button type="submit">Apply</Button>
            </div>
        </form>
    );
};

export default FileNavigate;
