'use client';

import React, { ReactElement, useRef } from 'react';
import { ContextMenu } from 'primereact/contextmenu'; // Import PrimeReact ContextMenu
import 'primereact/resources/themes/saga-blue/theme.css'; // Theme
import 'primereact/resources/primereact.min.css'; // Core CSS
import 'primeicons/primeicons.css'; // Icons

interface BreadcrumbItem {
    label: string;
    id: string;
    onClick: () => void;
}

interface BreadcrumbProps {
    items: BreadcrumbItem[];
    maxVisibleItems?: number;
}

const CustomBreadcrumb: React.FC<BreadcrumbProps> = ({ items, maxVisibleItems = 3 }: BreadcrumbProps): ReactElement | null => {
    const contextMenuRef = useRef<ContextMenu>(null);

    if (!items || items.length === 0) {
        return null;
    }

    const firstItem = items[0];
    const lastItem = items[items.length - 1];
    const middleItems = items.slice(1, -1);

    const shouldTruncate = middleItems.length > maxVisibleItems - 2;
    const visibleMiddle = shouldTruncate ? [] : middleItems;
    const breadcrumbItems = items.length === 1 ? [firstItem] : items.length > 2 ? [firstItem, ...(shouldTruncate ? [{ label: '...', id: 'ellipsis', onClick: () => {} }] : middleItems), lastItem] : [firstItem, lastItem];

    const handleEllipsisClick = (event: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
        contextMenuRef.current?.show(event);
    };

    const contextMenuModel = middleItems.map((item) => ({
        label: item.label,
        command: () => item.onClick()
    }));

    return (
        <div className="flex items-center gap-2 mt-4 ml-5">
            {breadcrumbItems.map((item, index) => {
                const isEllipsis = item.label === '...';

                return (
                    <React.Fragment key={item.id}>
                        {isEllipsis ? (
                            <span className="text-gray-500 cursor-pointer" onClick={handleEllipsisClick} title="View hidden items">
                                ...
                            </span>
                        ) : (
                            <a
                                className="text-blue-500 hover:underline cursor-pointer"
                                onClick={item.onClick}
                                title={item.label}
                                style={{
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                            >
                                {item?.label?.length > 20 ? `${item?.label?.slice(0, 20)}...` : item?.label}
                            </a>
                        )}
                        {index < breadcrumbItems.length - 1 && <span className="mx-1">/</span>}
                    </React.Fragment>
                );
            })}

            {/* ContextMenu for hidden items */}
            <ContextMenu model={contextMenuModel} ref={contextMenuRef} />
        </div>
    );
};

export default CustomBreadcrumb;
