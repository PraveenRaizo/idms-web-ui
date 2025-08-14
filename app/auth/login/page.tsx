'use client';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import React, { useEffect, useState } from 'react';
import type { Page } from '@/types';
import { Dropdown } from 'primereact/dropdown';
import { Tooltip } from 'primereact/tooltip';
import { commonService } from '@/app/helpers/common.service';
import { deleteCookie, getCookie, setCookie } from '@/app/helpers/cookies';
import useForm from '@/app/hooks/useForm';
import { LoginValidation } from '@/app/hooks/validateRules';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';
import { useDispatch } from 'react-redux';
import { setUserDetails } from '@/store/slices/user.slice';

const Login: Page = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [selectedEntity, setSelectedEntity] = useState<any>('agira');
    const [isloading, setIsLoading] = useState<any>(false);
    const [entities, setEntities] = useState<any>([]);
    const initialValues = {
        username: '',
        password: ''
    };

    const handleLoginSubmit = (e: any) => {
        setIsLoading(true);
        commonService
            .postService('/auth/send-otp', {
                username: values?.username,
                password: values?.password,
                client: selectedEntity
            })
            ?.then((res) => {
                setCookie('initial_data', res?.data);
                dispatch(setUserDetails(values?.username));
                router.push('/auth/verify');
                // showSuccess(res?.message);
                setIsLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setIsLoading(false);
            });
    };

    const { errors, values, handleChange, handleSubmit } = useForm(initialValues, handleLoginSubmit, LoginValidation);
    useEffect(() => {
        getEntity();

        const token = getCookie('authToken');

        if (token) {
            router.push('/idms/dashboard');
        }
    }, []);

    const getEntity = () => {
        commonService
            .postService('/client/list', { filter: {} })
            .then((res) => {
                const results = res?.data?.results?.map((item: any) => {
                    return { name: item?.description, value: item?.client_name };
                });

                const selectedoption = results?.filter((item: any) => item?.value === 'atic');
                setSelectedEntity(selectedoption[0]?.value);
                setEntities(results);
            })
            .catch((err) => {});
    };
    const entity = [{ name: 'ATIC', code: 'AT' }];
    // const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return (
        <>
            {isloading && <Loader />} <h1 className="text-4xl font-light mt-4 text-primary-500">Login</h1>
            <form onSubmit={handleSubmit}>
                <div className="mt-5 text-left">
                    <div className="flex items-center gap-2 align-items-center">
                        <label htmlFor="username" className="block mb-2">
                            Username
                        </label>
                        <i className="pi pi-info-circle mb-2 cursor-pointer" data-pr-tooltip="Enter your VM username" data-pr-position="right" data-pr-at="right+3 top"></i>
                        <Tooltip target=".pi-info-circle" />
                    </div>
                    <span className="p-input-icon-right block">
                        <i className="pi pi-user"></i>
                        <InputText id="username" type="text" name="username" className={`w-full ${errors.username ? 'p-invalid' : ''}`} value={values?.username} onChange={handleChange} maxLength={50} />
                    </span>
                    {errors.username && <small className="p-error">{errors.username}</small>}
                    <div className="flex items-center gap-2 mt-3 align-items-center">
                        <label htmlFor="password" className="mb-2">
                            Password
                        </label>
                        <i className="pi pi-info-circle password-info mb-2 cursor-pointer" data-pr-tooltip="Enter your VM password" data-pr-position="right" data-pr-at="right+3 top"></i>
                        <Tooltip target=".password-info" />
                    </div>
                    <span className="p-input-icon-right block">
                        <i className={`pi ${showPassword ? 'pi-eye' : 'pi-eye-slash'} cursor-pointer`} onClick={() => setShowPassword(!showPassword)}></i>
                        <InputText id="password" name="password" type={showPassword ? 'text' : 'password'} value={values?.password} className={`w-full ${errors.password ? 'p-invalid' : ''}`} onChange={handleChange} maxLength={50} />
                    </span>
                    {errors.password && <small className="p-error">{errors.password}</small>}
                    <label htmlFor="entity" className="block mb-2 mt-3">
                        Entity
                    </label>
                    <span className="block">
                        <Dropdown value={selectedEntity} onChange={(e) => setSelectedEntity(e.value)} options={entities} optionLabel="name" placeholder="ATIC" className="w-full" disabled />
                    </span>
                    <div className="flex align-items-center justify-content-center mt-8 gap-3">
                        <Button label="Login" type="submit" className="w-19rem" />
                    </div>

                    <div className="mt-4" style={{ margin: '1rem -3rem' }}>
                        {/* <p className="text-center">
                            By signing in, you agree to our
                            <a style={{ cursor: 'pointer', color: 'purple' }}>Terms and Conditions</a>
                        </p> */}
                    </div>
                </div>
            </form>{' '}
        </>
    );
};

export default Login;
