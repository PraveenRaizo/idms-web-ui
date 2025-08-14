'use client';
// import { TaskProvider } from '@/app/(main)/idms/tasks/tasklist/context/taskcontext';

interface TaskProvider {
    children: React.ReactNode;
}

export default function AppLayout({ children }: TaskProvider) {
    return <div>{children}</div>;
}
