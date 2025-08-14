import React from 'react';
import { Avatar } from 'primereact/avatar';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';

interface HistoryItem {
    initials: string;
    name: string;
    action: string;
    date: string;
    detail?: string;
}

interface ActivityHistoryProps {
    historyData: HistoryItem[];
}

const ActivityHistory: React.FC<ActivityHistoryProps> = ({ historyData }) => {
    return (
        <div className="activity-history">
            {historyData.map((item: any, index) => (
                <div key={index} className="flex gap-3 mb-5">
                    <Avatar label={item?.created_by?.account_name?.charAt(0)?.toUpperCase() || ''} shape="circle" className="bg-primary text-white" style={{ minWidth: '2.5rem', height: '2.5rem', fontSize: '1rem' }} />
                    <div style={{ padding: '5px' }}>
                        <div style={{ display: 'flex' }}>
                            <div style={{ marginRight: '5px' }}>{`${item?.created_by?.account_name?.toUpperCase()}:`}</div>
                            <div dangerouslySetInnerHTML={{ __html: item?.action }} />
                        </div>

                        <div className="text-sm text-gray-500 mb-1">
                            {/* {new Date(item?.created_at).toLocaleString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                            })} */}
                            {convertDateFormat(item?.created_at)}
                        </div>

                        <div className="text-sm flex flex-wrap items-center">
                            <React.Fragment>
                                {item?.old_value !== undefined && item?.old_value !== null && (
                                    <>
                                        <span className="bg-gray-100 px-2 py-1 border text-sm inline-block mr-1 rounded">{item?.old_value}</span>
                                        <i className="pi pi-arrow-right text-gray-400 px-2 py-1" />
                                    </>
                                )}
                                {item?.new_value !== undefined && item?.new_value !== null && <span className="bg-gray-100 px-2 py-1 border text-sm inline-block mr-1 rounded">{item?.new_value}</span>}
                            </React.Fragment>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ActivityHistory;
