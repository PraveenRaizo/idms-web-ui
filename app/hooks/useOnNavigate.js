'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

let clickTime = 0;
let pathWhenClicked = '';

export function useOnNavigate() {
    const curPath = usePathname();

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        clickTime = 0;
        if (curPath !== pathWhenClicked) {
            setLoading(false);
        }
    }, [curPath]);

    useEffect(() => {
        if (typeof navigator === 'undefined') return;

        const onMessage = ({ data }) => {
            if (Date.now() - clickTime > 1000) return;

            const url = toURL(data.fetchUrl);
            if (url?.search.startsWith('?_rsc=') && data.dest === '') {
                clickTime = 0;
                setLoading(true);
            }
        };

        const sw = navigator.serviceWorker;
        sw?.addEventListener('message', onMessage);

        const onClick = (e) => {
            clickTime = Date.now();
            pathWhenClicked = location.pathname;
        };

        addEventListener('click', onClick, true);

        return () => {
            sw?.removeEventListener('message', onMessage);
            removeEventListener('click', onClick, true);
        };
    }, []);
    return loading;
}

function toURL(url) {
    try {
        if (url) return new URL(url);
    } catch (e) {}
    return null;
}

// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/router';

// export function useOnNavigate() {
//     const [loading, setLoading] = useState(false);
//     const router = useRouter();

//     useEffect(() => {
//         const handleStart = () => setLoading(true);
//         const handleComplete = () => setLoading(false);

//         router.events.on('routeChangeStart', handleStart);
//         router.events.on('routeChangeComplete', handleComplete);
//         router.events.on('routeChangeError', handleComplete);

//         return () => {
//             router.events.off('routeChangeStart', handleStart);
//             router.events.off('routeChangeComplete', handleComplete);
//             router.events.off('routeChangeError', handleComplete);
//         };
//     }, [router]);

//     return loading;
// }
