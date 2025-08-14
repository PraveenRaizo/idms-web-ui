'use client';
// import { MyTaskProvider } from '@/app/(main)/idms/tasks/tasklist/context/mytaskcontext';

interface TaskProvider {
    children: React.ReactNode;
}

export default function AppLayout({ children }: TaskProvider) {
    return <div>{children}</div>;
}
