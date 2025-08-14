import React, { useContext } from 'react';
import { Button } from 'primereact/button';
import { LayoutContext } from './context/layoutcontext';
import Link from 'next/link';
const AppFooter = () => {
    const { layoutConfig } = useContext(LayoutContext);
    const footerLogoSrc = `/layout/images/logo/footer-${layoutConfig.colorScheme === 'light' ? 'avalon' : 'avalon-dark'}.svg`;

    return (
        <div className="layout-footer">
            <div className="">&copy; 2025 American Transit Insurance Company</div>
            <div className="flex gap-3">
                {/* <Link href="javascript:void(0)">Terms</Link>
                <Link href="javascript:void(0)">Privacy</Link>
                <Link href="javascript:void(0)">Version 1.0</Link> */}
            </div>
        </div>
    );
};

export default AppFooter;
