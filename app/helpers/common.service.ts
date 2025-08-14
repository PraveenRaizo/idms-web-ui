import fetchWrapper from './interceptor';

const getServiceWithParams = async (url: string, param: any, isCustom?: boolean): Promise<any> => {
    // changeBaseUrl(isCustom ? isCustom : false);

    const queryString = new URLSearchParams(param).toString();
    return fetchWrapper(`${url}?${queryString}`);
};

const getServices = async (url: string, isCustom?: boolean): Promise<any> => {
    // changeBaseUrl(isCustom ? isCustom : false);
    return fetchWrapper(url);
};

const postService = async (url: string, body: any, isCustom: boolean = true, URLName?: any, headers?: any): Promise<any> => {
    // IsBaseURL(isCustom, URLName);
    return fetchWrapper(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify(body)
    });
};

const postServiceWithParams = async (url: string, body: any, params: any, isCustom: boolean = true, URLName?: any, headers?: any): Promise<any> => {
    // IsBaseURL(isCustom, URLName);

    const queryString = new URLSearchParams(params).toString();
    return fetchWrapper(`${url}?${queryString}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify(body)
    });
};
const exportService = async (
    url: string,
    body: any,
    isCustom: boolean = true,
    URLName?: any,
    headers?: any,
    responseType: 'json' | 'blob' = 'blob' // Default to JSON, but allow blob
): Promise<any> => {
    return fetchWrapper(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify(body),
        responseType // Pass responseType to fetchWrapper
    });
};

const patchService = async (url: string, body: any, isCustom?: boolean, URLName?: any, headers?: any): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom, URLName);

    return fetchWrapper(url, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify(body)
    });
};

const patchServiceWithParams = async (url: string, body: any, params: any, isCustom?: boolean, URLName?: any, headers?: any): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom, URLName);

    const queryString = new URLSearchParams(params).toString();
    return fetchWrapper(`${url}?${queryString}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify(body)
    });
};

const fileUploadService = async (url: string, file: any, isCustom?: boolean): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom);

    return fetchWrapper(url, {
        method: 'POST',
        headers: {
            // 'Content-Type': 'multipart/form-data'
        },
        body: file
    });
};

const putService = async (url: string, body: any, isCustom?: boolean, token?: string): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom);

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return fetchWrapper(url, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body)
    });
};

const formDataService = async (url: string, body: any, isCustom?: boolean): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom);

    return fetchWrapper(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        body
    });
};

const deleteService = async (url: string, body?: any): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom);

    return fetchWrapper(url, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
};

const postPutService = async (url: string, body: any, method: 'POST' | 'PUT' | 'PATCH', isCustom?: boolean): Promise<any> => {
    // IsBaseURL(isCustom === undefined ? true : isCustom);

    return fetchWrapper(url, {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
};

export const commonService = {
    getServiceWithParams,
    postService,
    patchService,
    patchServiceWithParams,
    getServices,
    fileUploadService,
    formDataService,
    deleteService,
    putService,
    postPutService,
    postServiceWithParams,
    exportService
};
