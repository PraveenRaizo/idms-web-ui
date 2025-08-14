'use client';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ListBox } from 'primereact/listbox';
import { useEffect, useState } from 'react';
import type { CustomEvent } from '@/types';
import { Timeline } from 'primereact/timeline';
import { Divider } from 'primereact/divider';
import { SplitButton } from 'primereact/splitbutton';
import { Menubar } from 'primereact/menubar';
import { SelectButton } from 'primereact/selectbutton';
import { Calendar } from 'primereact/calendar';
import { commonService } from '@/app/helpers/common.service';
import { showError } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';
import { Skeleton } from 'primereact/skeleton';
import { DateFormatUtc } from '@/app/(main)/utilities/DateConverter';
import AuditTrail from '../../documents/audit-trail/page';
import { debounce } from '@/app/helpers/debounce';
import { Dropdown } from 'primereact/dropdown';
import colorCode from './ColorCode.json';

// const message = auditData.audit["task_reassigned"].message;
// console.log(message); // "Task {task_name} reassigned to {reassigned_user} from {from}"

const DashboardTimeline = () => {
    const [searchvalue, setSearchvalue] = useState<any>('');
    const [panellist, setPanellist] = useState<any>();
    const [chronologicalTree, setChronologicalTreeData] = useState<any>();
    const [loading, setLoading] = useState<boolean>(false);
    const [chronoloading, setChronoLoading] = useState<boolean>(false);
    const [auditloading, setAuditLoading] = useState<boolean>(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [timelinePage, setTimelinePage] = useState(1);
    const [timelineHasMore, setTimelineHasMore] = useState(true);

    const [selectedClaim, setSelectedClaim] = useState<any>();
    const [selecteddocument, setSelectedDocument] = useState<any>();
    const [auditList, setAuditList] = useState<any>();
    const [selectedFileType, setSelectedFileType] = useState<any>(null);
    const [fileType, setFileType] = useState<any>([]);

    type SeverityType = 'success' | 'info' | 'warning' | 'error' | 'neutral';
    const severityColors: Record<SeverityType, string> = {
        success: '#4caf50',
        info: '#2196f3',
        warning: '#ff9800',
        error: '#f44336',
        neutral: '#9c27b0'
    };

    const severityIcons: Record<SeverityType, string> = {
        success: 'pi-check',
        info: 'pi-info-circle',
        warning: 'pi-exclamation-triangle',
        error: 'pi-times-circle',
        neutral: 'pi-circle'
    };
    type CustomEventGet = {
        date: string;
        description: string;
        color?: SeverityType; // optional if backend might not send it
        actor?: string;
    };

    const customizedMarker = (item: CustomEventGet) => {
        const colorKey: SeverityType = item.color || 'neutral';

        return (
            <span className="flex z-1 w-1rem h-1rem align-items-center justify-content-center text-white border-circle shadow-2" style={{ backgroundColor: severityColors[colorKey] }}>
                <i className={`pi ${severityIcons[colorKey]}`}></i>
            </span>
        );
    };

    const highlightText = (text: string) => {
        // Replace <b> tags with a span that has a yellow background
        const highlightedText = text?.replace(/<b>(.*?)<\/b>/g, '<span style="font-weight: bold;">$1</span>');

        // Sanitize to prevent XSS attacks
        return highlightedText;
    };
    const [selectedTimePeriod, setSelectedTimePeriod] = useState({ name: 'All', code: 'all' });
    const timePeriod = [
        { name: 'All', code: 'all' },
        { name: '12m', value: '12m' },
        { name: '30d', value: '30d' },
        { name: '7d', value: '7d' },
        { name: '24h', value: '24h' }
    ];

    const [activeButton, setActiveButton] = useState('24 Hours');
    const [time, setTime] = useState(null);

    const handleClick = (label: any) => {
        setActiveButton(label);
        // Add any logic for filtering based on selected time range
    };

    const fetchClaim = (pageParam = 1, append = false) => {
        setLoading(true);
        const body = {
            filter: { folder_type: selectedFileType?.id }
        };

        commonService
            .postServiceWithParams(`/timeline/list`, body, {
                per_page: 10,
                page: pageParam,
                sort_by: 'created_at',
                sort_order: 'desc',
                search: searchvalue || ''
            })
            .then((response) => {
                const result = response?.data?.results?.filter((item: any) => !item?.folder_name?.startsWith('Temp'));
                setHasMore(result.length === 10);
                // setPanellist(result);

                if (append) {
                    setPanellist((prev: any) => [...(prev || []), ...result]);
                } else {
                    setPanellist(result);
                }
                setLoading(false);
                setChronologicalTreeData([]);
                setAuditList([]);
            })
            .catch((err) => {
                setLoading(false);
            });
    };

    const handleChronologicalView = async (data: any) => {
        setChronoLoading(true);

        try {
            const res = await commonService.getServices(`/folder/chronological-order/${data?.id}`);
            const allDocs = res.data;

            const filteredDocs: any[] = [];

            setChronologicalTreeData(allDocs);
            setChronoLoading(false);
        } catch (err: any) {
            showError(err.message || 'Error fetching chronological view');
            setChronoLoading(false);
        } finally {
            // await delay(500);
            // setisLoading(false);
        }
    };
    useEffect(() => {
        getFileType();
    }, []);

    const getFileType = async () => {
        const queryParams = {
            per_page: 10,
            sort_by: 'created_at',
            sort_order: 'desc',
            search: ''
        };
        const body = { filter: {} };

        commonService
            .postServiceWithParams(`/folder-type/list`, body, queryParams)
            .then((res: any) => {
                setFileType(res?.data.results);
            })
            .catch((err: any) => {});
        // await Promise.all([awaitPromise, delay(500)]);
    };
    const fetchAuditTrail = async (data: any, pageParam = 1, append = false) => {
        const queryParams = {
            per_page: 10,
            page: pageParam,
            sort_by: 'created_at',
            sort_order: 'desc'
        };
        setAuditLoading(true);

        commonService
            .postServiceWithParams(
                `/audit/list`,
                {
                    filter: {
                        folderId: data?.id,
                        temp_id: data?.temp_id
                    }
                },
                queryParams
            )
            .then((res: any) => {
                const formattedResults = res?.data?.results?.map((item: any) => {
                    return {
                        date: DateFormatUtc(item?.created_at),
                        description: item?.action,
                        color: item?.color_code,
                        actor: item?.created_by?.account_name
                    };
                });
                // {
                //     // status: 'Task Completed',
                //     // date: '08/16/2024 10:30 AM',
                //     // description: 'The task was marked as complete, and the document was moved to the Approved Claims folder.',
                //     // icon: 'pi pi-stop-circle',
                //     // color: '#9C27B0',
                //     // image: 'game-controller.jpg'
                // }

                // setAuditList(formattedResults);
                // setAuditLoading(false);

                setTimelineHasMore(formattedResults.length === 10);

                if (append) {
                    setAuditList((prev: any) => [...(prev || []), ...formattedResults]);
                } else {
                    setAuditList(formattedResults);
                }
                setAuditLoading(false);
            })
            .catch((err: any) => {
                showError(err?.message);
                setAuditLoading(false);
            });
        // await Promise.all([awaitPromise, delay(500)]);
    };
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            // if (initialLoad) return;
            // if (pageNo == 1) fetchList();
            // else {
            //     setPageNo(1);
            //     // setCurrentPage(1);
            //     setPageInput('1');
            // }
            fetchClaim();
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchvalue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchvalue]);

    useEffect(() => {
        if (selectedFileType?.id) {
            fetchClaim();
        }
    }, [selectedFileType?.id]);

    const handlePanellistScroll = (e: any) => {
        const bottom = e.target.scrollHeight - e.target.scrollTop === e.target.clientHeight;
        if (bottom && hasMore && !loading) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchClaim(nextPage, true);
        }
    };
    useEffect(() => {
        setPage(1);
        fetchClaim(1, false);
    }, [selectedFileType?.id, searchvalue]);
    const onDocumentSelect = (item: any) => {
        setSelectedDocument(item);
        setTimelinePage(1);
        setTimelineHasMore(true);
        fetchAuditTrail(item, 1, false);
    };

    // const handleTimelineScroll = (e: any) => {
    //     const bottom =
    //         e.target.scrollHeight - e.target.scrollTop === e.target.clientHeight;
    //     if (bottom && timelineHasMore && !auditloading) {
    //         const nextPage = timelinePage + 1;
    //         setTimelinePage(nextPage);
    //         fetchAuditTrail(selecteddocument, nextPage, true);
    //     }
    // };

    const handleTimelineScroll = (e: any) => {
        const { scrollTop, scrollHeight, clientHeight } = e.target;
        const bottomThreshold = 50; // pixels from bottom

        if (scrollHeight - (scrollTop + clientHeight) < bottomThreshold && timelineHasMore && !auditloading) {
            const nextPage = timelinePage + 1;
            setTimelinePage(nextPage);
        }
    };

    useEffect(() => {
        if (selecteddocument) {
            fetchAuditTrail(selecteddocument, timelinePage, timelinePage !== 1);
        }
    }, [timelinePage, selecteddocument]);

    return (
        <div className="grid h-full" style={{ minHeight: 'calc(100vh - 100px)' }}>
            {/* {loading && <Loader />} */}
            <div className="col-3 mb-1">
                <div className="card h-full flex flex-column">
                    <div className="text-900 text-xl font-semibold mb-3">File </div>
                    <Divider />
                    <div className="field mt-0">
                        {/* Teams Dropdown */}
                        <div>
                            <label className="text-900 text-l font-semibold mb-3">File Type </label>

                            <div style={{ width: '100%' }} className="mt-3">
                                {' '}
                                <Dropdown
                                    value={selectedFileType}
                                    options={fileType}
                                    optionLabel="name"
                                    onChange={(e: any) => {
                                        setSelectedFileType(e.value);
                                        setSearchvalue('');
                                    }}
                                    placeholder="Select a File Type"
                                    className="w-full md:w-[100%]"
                                    filter
                                    onFilter={(event) => {}}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="w-full mb-3 flex flex-column surface-border">
                        <span className="p-input-icon-left w-full">
                            <i className="pi pi-search"></i>
                            <InputText id="search" value={searchvalue} type="text" placeholder="Search" className="w-full md:w-[100%]" onChange={(e) => setSearchvalue(e?.target?.value)} />
                        </span>
                    </div>
                    {loading ? (
                        <>
                            {[...Array(6)].map((_, i) => (
                                <Skeleton key={i} height="2rem" className="mb-2" />
                            ))}
                        </>
                    ) : panellist?.length ? (
                        <div style={{ maxHeight: '450px', overflowY: 'auto' }} onScroll={handlePanellistScroll}>
                            <ul className="list-none p-0 m-0">
                                {panellist?.map((item: any, index: number) => {
                                    const isSelected = item?.id === selectedClaim?.id;

                                    return (
                                        <li
                                            key={index}
                                            className={`
          transition-all duration-200 cursor-pointer p-3 mb-3 rounded-2xl border flex items-center gap-3
          ${isSelected ? 'surface-300 border-blue-500  font-semibold' : 'bg-white border-gray-200 text-gray-800 hover:surface-200'}
          hover:shadow-md
        `}
                                            onClick={() => {
                                                setSelectedClaim(item);
                                                setAuditList([]);
                                                handleChronologicalView(item);
                                                setSelectedDocument(null);
                                            }}
                                        >
                                            <i className="pi pi-folder text-xl text-yellow-600"></i>
                                            <div className="flex flex-col">
                                                <span className="text-base">{item?.file_number}</span>
                                                {/* You can add subtext here if needed */}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                            {loading && <Skeleton height="2rem" className="mb-2" />}
                            {/* {!hasMore && <div className="p-2 text-sm text-center text-gray-500">No more files</div>} */}
                        </div>
                    ) : (
                        <div style={{ marginTop: '19rem' }}>
                            {' '}
                            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
                                <i className="pi pi-info-circle text-4xl text-primary mb-1"></i>
                                <h5 className="text-900 mb-2">No Files Found</h5>
                                <p className="text-600">There are no files available at this time.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="col-4">
                <div className="card h-full flex flex-column">
                    <div className="text-900 text-xl font-semibold mb-3">Documents</div>
                    <Divider />

                    {chronoloading ? (
                        <>
                            {[...Array(6)].map((_, i) => (
                                <Skeleton key={i} height="2rem" className="mb-2" />
                            ))}
                        </>
                    ) : chronologicalTree?.length ? (
                        <ul className="list-none p-0 m-0">
                            {chronologicalTree.map((item: any, index: number) => {
                                const isSelected = item.id === selecteddocument?.id;

                                return (
                                    <li
                                        key={index}
                                        className={`
          transition-all duration-200 cursor-pointer p-3 mb-3 rounded-2xl border flex items-center gap-3
          ${isSelected ? 'surface-300 border-green-500 text-green-900 font-semibold' : 'bg-white border-gray-200 text-gray-800'}
          hover:surface-200 hover:shadow-md
        `}
                                        onClick={() => {
                                            // fetchAuditTrail(item);
                                            // setSelectedDocument(item);
                                            fetchAuditTrail(item, 1, false);
                                            setSelectedDocument(item);
                                            setTimelinePage(1);
                                            setTimelineHasMore(true);
                                        }}
                                    >
                                        <i className="pi pi-file-pdf text-xl text-red-500"></i>
                                        <div className="flex flex-col">
                                            {/* <span className="text-base">{item.display_folder_name } - {item.created_at}</span> */}
                                            <span className="text-base">
                                                {item.display_folder_name} -{' '}
                                                {(() => {
                                                    const d = new Date(item.created_at);
                                                    const pad = (n: any) => n.toString().padStart(2, '0');
                                                    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
                                                })()}
                                            </span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="flex flex-column align-items-center justify-content-center text-center flex-grow-1">
                            <i className="pi pi-info-circle text-4xl text-primary mb-1"></i>
                            <h5 className="text-900 mb-2">No Records Found</h5>
                            <p className="text-600">There are no documents available at this time.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* )} */}
            <div className="col-5">
                <div className="card h-full flex flex-column">
                    {/* First component */}
                    <div className="flex justify-content-between align-items-center flex-wrap gap-3">
                        {/* Left */}
                        <div>
                            <div className=" mb-3">
                                <>
                                    <span className="text-900 text-xl font-semibold mb-3"> Timeline</span> {selectedClaim && selecteddocument && <span> - {`${selectedClaim?.folder_name}`}</span>}
                                </>
                            </div>
                        </div>
                        {/* Right */}
                        <div className="flex justify-content-between align-items-center flex-wrap gap-3">{/* Calendar or other controls can go here */}</div>
                    </div>
                    <Divider />

                    {auditloading && !auditList?.length ? (
                        // Skeleton loading when data is loading and no existing data
                        <div className="flex flex-column gap-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="flex gap-3">
                                    <Skeleton width="2rem" height="2rem" shape="circle" className="mt-1" />
                                    <div className="flex flex-column flex-grow-1 gap-2">
                                        <Skeleton width="30%" height="1rem" />
                                        <Skeleton width="100%" height="3rem" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : auditList?.length ? (
                        // Actual timeline content when data is loaded
                        <div style={{ overflowY: 'auto', maxHeight: '680px', height: '660px', position: 'relative' }} onScroll={handleTimelineScroll}>
                            <Timeline
                                align="alternate"
                                value={auditList}
                                marker={customizedMarker}
                                opposite={(item) => (
                                    <small className="p-text-secondary" style={{ fontSize: '13px', display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontWeight: 'bold' }}>{(item?.actor ?? '').charAt(0).toUpperCase() + (item?.actor ?? '').slice(1)}</span>
                                        <span>{item?.date}</span>
                                    </small>
                                )}
                                content={(item) => (
                                    <div className="flex flex-column">
                                        <small
                                            className="p-text-secondary"
                                            style={{
                                                wordWrap: 'break-word',
                                                wordBreak: 'break-word',
                                                whiteSpace: 'normal',
                                                fontSize: '15px'
                                            }}
                                        >
                                            <p dangerouslySetInnerHTML={{ __html: highlightText(item?.description) }} />
                                        </small>
                                    </div>
                                )}
                                style={{ marginTop: '15px' }}
                            />
                            {/* Loading indicator for infinite scroll */}
                            {auditloading && (
                                <div className="flex flex-column gap-3 mt-3">
                                    {[...Array(2)].map((_, i) => (
                                        <div key={i} className="flex gap-3">
                                            <Skeleton width="2rem" height="2rem" shape="circle" className="mt-1" />
                                            <div className="flex flex-column flex-grow-1 gap-2">
                                                <Skeleton width="30%" height="1rem" />
                                                <Skeleton width="100%" height="3rem" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {/* {!timelineHasMore && <div className="p-2 text-sm text-center text-gray-500">No more timeline events</div>} */}
                        </div>
                    ) : (
                        // Empty state when no data is available
                        <div className="flex flex-column align-items-center justify-content-center text-center flex-grow-1">
                            <i className="pi pi-clock text-4xl text-700 " />
                            <h5 className="text-900 mb-2">No Timeline Events</h5>
                            <p className="text-600">There are no events recorded for this claim yet.</p>
                        </div>
                    )}
                </div>
            </div>
            <div></div>
        </div>
    );
};

export default DashboardTimeline;
