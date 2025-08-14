// src/components/TaskDashboard.tsx
'use client';
import React, { useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Chart } from 'primereact/chart';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Badge } from 'primereact/badge';
import { InputText } from 'primereact/inputtext';
import 'primeflex/primeflex.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css'; // Light theme
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

import { commonService } from '@/app/helpers/common.service';
import { Skeleton } from 'primereact/skeleton';

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ExportFilesDateLocale } from '../../utilities/DateConverter';
import { useRouter } from 'next/navigation';

// --------------------
// 1) Define TypeScript interfaces for data
// --------------------

interface MetricCard {
    title: string;
    icon: string;
    value: number | string;
    subtitle: string;
    change: {
        text: string;
        positive: boolean;
    };
}

interface BarChartCategory {
    category: string;
    averageTime: number;
    slaTarget: number;
}

interface ExceptionLog {
    taskId: string;
    documentName: string;
    assignedTo: string;
    issueType: string;
    deadlineMissed: boolean;
    currentStatus: string;
    timeDelayed: string;
}

// --------------------
// 2) Sample HARD‐CODED DATA (replace with your API/data source as needed)
// --------------------

const metricCardsData: MetricCard[] = [
    {
        title: 'Tasks Not Started',
        icon: 'pi pi-clock',
        value: 48,
        subtitle: 'within 8 hours',
        change: { text: '↑ 15% vs last week', positive: true }
    },
    {
        title: 'Tasks Pending',
        icon: 'pi pi-hourglass',
        value: 12,
        subtitle: '> 7 days',
        change: { text: '↑ 5% vs last week', positive: true }
    },
    {
        title: 'Tasks Reassigned',
        icon: 'pi pi-info-circle',
        value: 3,
        subtitle: 'more than twice',
        change: { text: '↓ 10% vs last week', positive: false }
    },
    {
        title: 'High-Priority Open',
        icon: 'pi pi-check-circle',
        value: 7,
        subtitle: 'critical tasks.',
        change: { text: '- no change', positive: true }
    }
];

const barChartDataRaw: BarChartCategory[] = [
    { category: 'NF', averageTime: 2, slaTarget: 1 },
    { category: 'CUS', averageTime: 3, slaTarget: 2 },
    { category: 'BI', averageTime: 4, slaTarget: 3 },
    { category: 'PD', averageTime: 7, slaTarget: 5 }
];

const exceptionLogData: ExceptionLog[] = [
    { taskId: '#DOC-9876', documentName: 'MV104.pdf', assignedTo: 'Bob Smith', issueType: 'Delayed', deadlineMissed: true, currentStatus: 'To Do', timeDelayed: '5 days' },
    { taskId: '#DOC-9875', documentName: 'Form5.pdf', assignedTo: 'Alice Johnson', issueType: 'Upload Error', deadlineMissed: true, currentStatus: 'In Review', timeDelayed: '12 hours' },
    { taskId: '#DOC-9874', documentName: 'W9.pdf', assignedTo: 'Charlie Brown', issueType: 'Missing File Number', deadlineMissed: true, currentStatus: 'Unassigned', timeDelayed: '2 days' },
    { taskId: '#DOC-9873', documentName: 'Police Report.pdf', assignedTo: 'Diana Prince', issueType: 'Validation Pending', deadlineMissed: false, currentStatus: 'In Review', timeDelayed: '-' },
    { taskId: '#DOC-9872', documentName: 'Deposition Report.pdf', assignedTo: 'Eve Adams', issueType: 'Delayed', deadlineMissed: true, currentStatus: 'Completed', timeDelayed: '4 days' },
    { taskId: '#DOC-9871', documentName: 'BI Estimate.pdf', assignedTo: 'Alice Johnson', issueType: 'Upload Error', deadlineMissed: true, currentStatus: 'To Do', timeDelayed: '1 day' },
    { taskId: '#DOC-9870', documentName: 'EUO.pdf', assignedTo: 'Bob Smith', issueType: 'Missing File Number', deadlineMissed: false, currentStatus: 'In Review', timeDelayed: '-' },
    { taskId: '#DOC-9869', documentName: 'Medical Bill - BR187264.pdf', assignedTo: 'Charlie Brown', issueType: 'Overdue', deadlineMissed: true, currentStatus: 'Unassigned', timeDelayed: '3 days' },
    { taskId: '#DOC-9868', documentName: 'Legal Compliance Audit.pdf', assignedTo: 'Diana Prince', issueType: 'Delayed', deadlineMissed: false, currentStatus: 'Completed', timeDelayed: '-' },
    { taskId: '#DOC-9867', documentName: 'Affidavit.pdf', assignedTo: 'Eve Adams', issueType: 'Content Error', deadlineMissed: true, currentStatus: 'Pending Review', timeDelayed: '18 hours' }
];

// --------------------
// 3) Build the component
// --------------------

const TaskDashboard: React.FC = () => {
    // State for dropdown filters
    const today = new Date(); // 2025-08-08
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    oneMonthAgo.setDate(today.getDate() + 1);
    const startDateObj = new Date(oneMonthAgo);
    const endDateObj = new Date(today);
    const formattedStart = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
    const formattedEnd = endDateObj.toLocaleDateString('en-CA');
    const [selectedDateRange, setSelectedDateRange] = useState<string>('Last 30 Days');
    const [startDate, setStartDate] = useState<string | null>(formattedStart);
    const [endDate, setEndDate] = useState<string | null>(formattedEnd);
    const [selectedPriority, setSelectedPriority] = useState<string>('All Priorities');
    const [globalFilter, setGlobalFilter] = useState<string>('');
    const [taskAnalysisCards, setTaskAnalysisCards] = useState<any>([]);
    const [barChartDataDetails, setBarChartData] = useState<any>([]);
    const [pieChartDataDetails, setPieChartData] = useState<any>([]);
    const router = useRouter();
    const [barchartLoading, setBarchartLoading] = useState<boolean>(false);
    const [piechartLoading, setPiechartLoading] = useState<boolean>(false);
    // Bar Chart data & options
    const datasetLabelMap: any = {
        completed_within_due_date: 'Completed within due date',
        breached_due_date: 'Breached due date'
    };

    const keys = barChartDataDetails && barChartDataDetails.length > 0 ? Object.keys(barChartDataDetails[0]).filter((key) => key !== 'division_name') : [];
    const barChartData = {
        labels: barChartDataDetails?.map((d: any) => d.division_name) || [],
        datasets: keys.map((key, idx) => ({
            label: datasetLabelMap[key] || key,
            backgroundColor: idx === 0 ? '#4F46E5' : '#A5B4FC',
            data: barChartDataDetails?.map((d: any) => Number(d[key])) || []
        }))
    };

    const barChartOptions = {
        plugins: {
            legend: {
                labels: {
                    usePointStyle: true,
                    color: '#000000'
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#000000'
                },
                grid: {
                    display: false
                }
            },
            y: {
                ticks: {
                    color: '#000000'
                },
                grid: {
                    color: 'rgba(0,0,0,0.1)'
                }
            }
        }
    };

    // Pie Chart data & options
    const totalTasks = 100;
    const breachedSLA = 20;
    const withinSLA = totalTasks - breachedSLA;

    const pieChartData = {
        labels: ['Completed Within Due Date', 'Breached Due Date'],
        datasets: [
            {
                data: [pieChartDataDetails?.completed_within_due_date, pieChartDataDetails?.breached_due_date],
                backgroundColor: ['#4F46E5', '#A5B4FC'],
                hoverBackgroundColor: ['#6B7280', '#D1D5DB']
            }
        ]
    };

    const pieChartOptions = {
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    color: '#000000'
                }
            }
        }
    };

    useEffect(() => {
        getTaskAnalysisDashboard();
        fetchBarChartData();
        fetchPieChartData();
    }, [startDate, endDate, selectedPriority]);

    const getTaskAnalysisDashboard = async () => {
        try {
            const response = await commonService.postService('/dashboard/task-analysis-counts', {
                start_date: startDate,
                end_date: endDate,
                // priority: selectedPriority,
                ...(selectedPriority !== 'All Priorities' && { priority: selectedPriority })
            });

            const titleMap: any = {
                tasks_not_started: 'Task Not Started',
                tasks_pending: 'Tasks Pending',
                tasks_reassigned: 'Tasks Reassigned',
                high_priority_open_count: 'High Priority Open Count'
            };

            const subtitleMap: Record<string, string> = {
                tasks_not_started: 'Not started within 8 Hours.',
                tasks_pending: 'Pending more than 7 days.',
                tasks_reassigned: 'Reassigned to others more than twice.',
                high_priority_open_count: 'Critical tasks'
            };
            // Convert to array of objects with title and value
            const formatted = Object.entries(response?.data).map(([key, value]) => ({
                title: titleMap[key] || key,
                subtitle: subtitleMap[key] || '',
                value
            }));
            // console.log('formatted', formatted);
            setTaskAnalysisCards(formatted);
        } catch (error: any) {}
    };

    const fetchBarChartData = async () => {
        setBarchartLoading(true);
        let params;

        if (startDate && endDate && selectedPriority) {
            params = { start_date: startDate, end_date: endDate, ...(selectedPriority !== 'All Priorities' && { priority: selectedPriority }) };
        }

        try {
            const res = await commonService.getServiceWithParams(`/dashboard/division-wise-due-date-stats`, params);
            // console.log('res data barchart', res?.data);
            setBarChartData(res?.data);
            setBarchartLoading(false);
        } catch (error) {
            console.error('Error fetching bar chart data:', error);
            setBarchartLoading(false);
        }
    };

    const fetchPieChartData = async () => {
        setPiechartLoading(true);
        let params;

        if (startDate && endDate && selectedPriority) {
            params = { start_date: startDate, end_date: endDate, ...(selectedPriority !== 'All Priorities' && { priority: selectedPriority }) };
        }

        try {
            const res = await commonService.getServiceWithParams(`/dashboard/overall_due_date_stats`, params);
            // console.log('res data pie chartZZZ', res?.data);
            setPieChartData(res?.data[0]);
            setPiechartLoading(false);
        } catch (error) {
            console.error('Error fetching bar chart data:', error);
            setPiechartLoading(false);
        }
    };

    const isLoading = taskAnalysisCards.length === 0;
    const isBarChartLoading: any = barChartDataDetails.Length === 0;
    const isPieChartLoading: any = pieChartDataDetails.Length === 0;

    const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleDateRangeChange = (value: string) => {
        setSelectedDateRange(value);

        const today = new Date();
        let start: Date;
        let end: Date;

        switch (value) {
            case 'Last 7 Days':
                start = new Date();
                start.setDate(today.getDate() - 7);
                end = today;
                break;

            case 'Last 30 Days':
                start = new Date();
                start.setDate(today.getDate() - 30);
                end = today;
                break;

            case 'This Month':
                start = new Date(today.getFullYear(), today.getMonth(), 1); // 1st of this month
                end = today; // today (dynamic)
                break;

            case 'Last Month':
                const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                start = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth(), 1); // 1st of last month
                end = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0); // last day of last month (30/31 depending on the month)
                break;

            default:
                start = today;
                end = today;
        }

        setStartDate(formatDate(start));
        setEndDate(formatDate(end));
    };

    // --------------------
    // 4) JSX Layout
    // --------------------
    const handleExportDashboardSSAsPDF = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const element = document.getElementById('dashboard-content-taskanalysis');

        if (!element) {
            console.warn('No dashboard element found to export');
            return;
        }

        try {
            // Take a screenshot of just the visible area of the element
            const canvas = await html2canvas(element, {
                useCORS: true,
                scale: 2,
                scrollY: -window.scrollY, // capture what’s visible without scrolling
                ignoreElements: (el) => {
                    return el.classList.contains('p-button') || el.classList.contains('p-dropdown');
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');

            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);

            const date_now = ExportFilesDateLocale();
            pdf.save(`Task_Analysis_${date_now}.pdf`);
        } catch (error) {
            console.error('PDF generation failed', error);
        } finally {
            // setLoading(false);
        }
    };

    return (
        <div
            className="p-p-4"
            style={{
                backgroundColor: 'transparent',
                color: '#000000',
                padding: '10px'
            }}
            id="dashboard-content-taskanalysis"
        >
            {/* Page Title and Filters */}
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0 1rem' }}>
                <div>
                    {' '}
                    <h2 className="p-m-0" style={{ color: '#000000' }}>
                        Task Analysis Dashboard
                    </h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Dropdown
                        value={selectedDateRange}
                        options={['Last 7 Days', 'Last 30 Days', 'This Month', 'Last Month']}
                        onChange={(e) => handleDateRangeChange(e.value!)}
                        placeholder="Select Date Range"
                        className="p-mr-2"
                        style={{
                            width: '180px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #c6c6cbff',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            color: '#000000'
                        }}
                    />

                    <Dropdown
                        value={selectedPriority}
                        options={['All Priorities', '1', '2', '3', '4']}
                        onChange={(e) => setSelectedPriority(e.value!)}
                        placeholder="All Priorities"
                        className="p-mr-2"
                        style={{
                            width: '160px',
                            backgroundColor: '#FFFFFF',

                            border: '1px solid #c6c6cbff',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            color: '#000000'
                        }}
                    />

                    {/* <Button label="Export / Share" icon="pi pi-share-alt" className="p-button-outlined p-button-rounded" style={{ borderColor: '#6B7280', color: '#000000', backgroundColor: '#FFFFFF' }} onClick={handleExportDashboardSSAsPDF} /> */}
                    <Button type="button" outlined label="Export as pdf" icon="pi pi-upload" onClick={handleExportDashboardSSAsPDF} />

                    {/* <Button label="Export" icon="pi pi-share-alt" className="p-button-outlined p-button-rounded" style={{ borderColor: '#6B7280', color: '#000000', backgroundColor: '#FFFFFF' }} onClick={handleExportDashboardSSAsPDF} /> */}
                </div>
            </div>

            {/* ----------------------------
                    First Row: 4 Metric Cards
                ---------------------------- */}
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0.5rem' }}>
                {(isLoading ? Array(4).fill(null) : taskAnalysisCards).map((card: any, idx: number) => (
                    <div key={idx} style={{ flex: '1', margin: '0 0.5rem' }}>
                        <Card
                            className="p-p-3"
                            style={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #c6c6cbff',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                height: '100%',
                                position: 'relative',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                width: '100%'
                            }}
                            onClick={() => {
                                if (card?.value == '0') return;
                                if (!isLoading) {
                                    router.push(`/idms/tasks/all_tasks`);
                                }
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <Skeleton width="80%" height="1.25rem" />
                                    <Skeleton width="40%" height="1.25rem" style={{ marginTop: '0.5rem' }} />
                                    <Skeleton width="60%" height="1rem" style={{ marginTop: '1rem' }} />
                                </>
                            ) : (
                                <>
                                    {/* Title + Icon row */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <h4 style={{ color: '#000', fontSize: '1rem', margin: 0 }}>{card.title}</h4>
                                        <i className={card.icon} style={{ fontSize: '1rem', color: '#6B7280' }} />
                                    </div>

                                    {/* Value in the center */}
                                    <div style={{ marginTop: '1rem' }}>
                                        <span style={{ fontSize: '1.5rem', fontWeight: 600, color: '#000' }}>{card.value}</span>
                                    </div>

                                    {/* Subtitle / Description */}
                                    <div style={{ marginTop: '0.5rem', color: '#6B7280', fontSize: '0.85rem' }}>{card.subtitle}</div>
                                </>
                            )}
                        </Card>

                        {/* <Card
                            className="p-p-3"
                            style={{
                                backgroundColor: '#FFFFFF',
                                border: 'none',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}
                        >
                            <div style={{ display: 'flex', gap: '10px' }}>
                                {isLoading ? (
                                    <>
                                        <Skeleton width="80%" height="1.25rem" />
                                        <Skeleton shape="circle" size="1.25rem" />
                                    </>
                                ) : (
                                    <>
                                        <h4 className="p-m-0" style={{ color: '#000000', fontSize: '1rem' }}>
                                            {card.title}
                                        </h4>
                                        <div style={{ color: '#6B7280', fontSize: '0.85rem', marginTop: '0.25rem' }}>{card.subtitle}</div>
                                        <i className={card.icon} style={{ fontSize: '1.25rem', color: '#4B5563' }} />
                                    </>
                                )}
                            </div>

                            <div className="p-mt-2">
                                {isLoading ? (
                                    <Skeleton width="60%" height="1rem" />
                                ) : (
                                    <span className="p-text-xl" style={{ color: '#000000', fontWeight: 600, fontSize: '1rem' }}>
                                        {card.value}
                                    </span>
                                )}
                            </div>
                        </Card> */}
                    </div>
                ))}
            </div>

            {/* ----------------------------
                    Second Row: Bar Chart & Pie Chart
                ---------------------------- */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    margin: '1rem',
                    flexWrap: 'wrap' // Enable wrapping on small screens
                }}
            >
                {/* Bar Chart */}
                <div
                    style={{
                        flex: '2 1 60%',
                        minWidth: '300px',
                        boxSizing: 'border-box',
                        border: '1px solid #c6c6cbff'
                    }}
                >
                    <Card
                        style={{
                            backgroundColor: '#FFFFFF',
                            border: 'none',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            height: '100%',
                            boxSizing: 'border-box'
                        }}
                    >
                        <h4 style={{ color: '#000000', fontSize: '1rem' }}>Completed within due date vs Breached due time </h4>

                        {barchartLoading ? (
                            <>
                                <Skeleton height="2rem" width="40%" style={{ marginBottom: '1rem' }} />
                                <Skeleton height="200px" width="100%" />
                            </>
                        ) : (
                            <Chart type="bar" data={barChartData} options={barChartOptions} style={{ flex: 1, marginTop: '0.5rem', minHeight: '250px' }} />
                        )}
                    </Card>
                </div>
                {/* Pie Chart */}
                <div
                    style={{
                        flex: '1 1 35%',
                        minWidth: '250px',
                        boxSizing: 'border-box',
                        display: 'flex',
                        flexDirection: 'column',
                        backgroundColor: '#FFFFFF',

                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        padding: '1rem',
                        alignItems: 'center',
                        border: '1px solid #c6c6cbff'
                    }}
                >
                    <h4
                        style={{
                            color: '#000000',
                            fontSize: '1rem',
                            marginBottom: '3rem',
                            textAlign: 'center'
                        }}
                    >
                        Completed within due date vs Breached due time
                    </h4>
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                        {piechartLoading ? (
                            <Skeleton shape="circle" width="400px" height="400px" />
                        ) : (
                            <Chart
                                type="pie"
                                data={pieChartData}
                                options={pieChartOptions}
                                style={{
                                    width: '100%',
                                    maxWidth: '400px',
                                    height: 'auto',
                                    aspectRatio: '1 / 1'
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* ----------------------------
                    Third Row: Detailed Exception Log Table
                ---------------------------- */}
            {/* <div className="p-mt-5">
                <Card
                    className="p-p-4"
                    style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D1D5DB',
                        boxShadow: 'none'
                    }}
                >
                    <div className="p-d-flex p-jc-between p-ai-center p-mb-3">
                        <h4 style={{ color: '#000000' }}>Detailed Exception Log</h4>
                        <span className="p-input-icon-left">
                            <i className="pi pi-search" style={{ color: '#4B5563' }} />
                            <InputText
                                placeholder="Global Search"
                                value={globalFilter}
                                onChange={(e) => setGlobalFilter(e.currentTarget.value)}
                                style={{
                                    width: '200px',
                                    backgroundColor: '#FFFFFF',
                                    border: '1px solid #D1D5DB',
                                    color: '#000000'
                                }}
                            />
                        </span>
                    </div>
                    <DataTable
                        value={exceptionLogData}
                        scrollable
                        scrollHeight="300px"
                        paginator
                        rows={5}
                        rowsPerPageOptions={[5, 10]}
                        tableStyle={{ minWidth: '100%' }}
                        className="p-datatable-sm p-datatable-responsive p-datatable-gridlines"
                        globalFilter={globalFilter}
                    >
                        <Column field="taskId" header="Task ID" style={{ color: '#4B5563', width: '10%' }} bodyStyle={{ color: '#000000' }} />
                        <Column field="documentName" header="Document Name" style={{ color: '#4B5563', width: '20%' }} bodyStyle={{ color: '#000000' }} />
                        <Column field="assignedTo" header="Assigned To" style={{ color: '#4B5563', width: '15%' }} bodyStyle={{ color: '#000000' }} />
                        <Column header="Issue Type" body={issueTypeBody} style={{ width: '15%' }} />
                        <Column header="Deadline Missed?" body={deadlineMissedBody} style={{ width: '10%' }} />
                        <Column header="Current Status" body={currentStatusBody} style={{ width: '15%' }} />
                        <Column field="timeDelayed" header="Time Delayed" style={{ color: '#4B5563', width: '10%' }} bodyStyle={{ color: '#000000' }} />
                        <Column header="Actions" body={actionsBody} style={{ width: '5%', textAlign: 'center' }} />
                    </DataTable>
                </Card>
            </div> */}
        </div>
    );
};
export default TaskDashboard;
