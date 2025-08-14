// // middleware.js
// import { NextResponse } from 'next/server';
// import { getCookie } from './app/helpers/cookies';

// export function middleware(request: any) {
//     // Access cookies from the request object
//     // const token = getCookie('authToken');
//     const token = request.cookies.get('authToken');
//     const userRole = request.cookies.get('role');
//     const isAdmin = userRole?.value === '"admin"' ? true : false;

//     // Define protected routes
//     const protectedRoutes = [
//         '/dashboard',
//         '/profile',
//         '/settings',
//         '/idms/documents',
//         '/idms/dashboard',
//         '/idms/tasks/my_tasks',
//         '/idms/tasks',
//         '/idms/tasks/completed_tasks',
//         '/idms/tasks/task_history',
//         '/idms/admin/users_management',
//         '/idms/admin/roles_permission',
//         '/idms/teams/list',
//         '/idms/departments/list',
//         '/idms/admin/user_groups/list',
//         '/idms/admin/settings',
//         '/idms/general_settings/workflow_management',
//         '/idms/create_workflow',
//         '/idms/admin/settings/notification-management',
//         '/idms/admin/settings/notification-management/create_notification',
//         '/idms/admin/settings/entity',
//         '/idms/admin/settings/entity/create-entity',
//         '/idms/admin/settings/folder_structure_settings',
//         '/idms/admin/settings/folder_structure_settings/create-structure',
//         '/idms/admin/task-description',
//         '/idms/admin/settings/file_info_configuration',
//         '/idms/admin/settings/advanced-settings/file_marker',
//         '/idms/admin/settings/advanced-settings/page_marker',
//         '/idms/admin/settings/advanced-settings/file_tree_options',
//         '/idms/admin/role_edit'
//     ];

//     const adminOnlyRoutes = [
//         '/idms/tasks/my_tasks',
//         '/idms/tasks',
//         '/idms/tasks/completed_tasks',
//         '/idms/tasks/task_history',
//         '/idms/admin/users_management',
//         '/idms/admin/roles_permission',
//         '/idms/teams/list',
//         '/idms/departments/list',
//         '/idms/admin/user_groups/list',
//         '/idms/admin/settings',
//         '/idms/general_settings/workflow_management',
//         '/idms/create_workflow',
//         '/idms/admin/settings/notification-management',
//         '/idms/admin/settings/notification-management/create_notification',
//         '/idms/admin/settings/entity',
//         '/idms/admin/settings/entity/create-entity',
//         '/idms/admin/settings/folder_structure_settings',
//         '/idms/admin/settings/folder_structure_settings/create-structure',
//         '/idms/admin/task-description',
//         '/idms/admin/settings/file_info_configuration',
//         '/idms/admin/settings/advanced-settings/file_marker',
//         '/idms/admin/settings/advanced-settings/page_marker',
//         '/idms/admin/settings/advanced-settings/file_tree_options',
//         '/idms/admin/role_edit'
//     ];

//     const url = request.nextUrl.pathname;

//     // Check if the route is protected and the user is not authenticated
//     if (protectedRoutes.some((route) => url.startsWith(route)) && !token) {
//         // Redirect to the login page
//         return NextResponse.redirect(new URL('/auth/login', request.url));
//     }
//     if (adminOnlyRoutes.some((route) => url.startsWith(route)) && !isAdmin) {
//         return NextResponse.redirect(new URL('/pages/notfound2', request.url));
//     }

//     // Allow the request to proceed
//     return NextResponse.next();
// }

// // Optionally specify which routes the middleware should apply to
// export const config = {
//     matcher: [
//         '/dashboard',
//         '/profile',
//         '/settings',
//         '/idms/documents',
//         '/idms/dashboard',
//         '/idms/tasks/my_tasks',
//         '/idms/tasks',
//         '/idms/tasks/completed_tasks',
//         '/idms/tasks/task_history',
//         '/idms/admin/users_management',
//         '/idms/admin/roles_permission',
//         '/idms/teams/list',
//         '/idms/departments/list',
//         '/idms/admin/user_groups/list',
//         '/idms/admin/settings',
//         '/idms/general_settings/workflow_management',
//         '/idms/create_workflow',
//         '/idms/admin/settings/notification-management',
//         '/idms/admin/settings/notification-management/create_notification',
//         '/idms/admin/settings/entity',
//         '/idms/admin/settings/entity/create-entity',
//         '/idms/admin/settings/folder_structure_settings',
//         '/idms/admin/settings/folder_structure_settings/create-structure',
//         '/idms/admin/task-description',
//         '/idms/admin/settings/file_info_configuration',
//         '/idms/admin/settings/advanced-settings/file_marker',
//         '/idms/admin/settings/advanced-settings/page_marker',
//         '/idms/admin/settings/advanced-settings/file_tree_options',
//         '/idms/admin/role_edit'
//     ] // Protect these routes
// };

// middleware.js
import { NextResponse } from 'next/server';
import { getCookie } from './app/helpers/cookies';

export function middleware(request: any) {
    // Access cookies from the request object
    // const token = getCookie('authToken');
    const token = request.cookies.get('authToken');

    // Define protected routes
    const protectedRoutes = [
        '/dashboard',
        '/profile',
        '/settings',
        '/idms/documents',
        '/idms/dashboard',
        '/idms/tasks',
        '/idms/tasks/my_tasks',
        '/idms/tasks/all_tasks',
        '/idms/tasks/create_task',
        '/idms/tasks/completed_tasks',
        '/idms/tasks/task_history',
        '/idms/users_management',
        '/idms/roles_permission',
        '/idms/teams/list',
        '/idms/departments/list',
        '/idms/user_groups/list',
        '/idms/settings',
        '/idms/dashboard/step-wise',
        '/idms/general_settings/workflow_management',
        '/idms/create_workflow',
        '/idms/settings/notification-management',
        '/idms/settings/notification-management/create_notification',
        '/idms/settings/entity',
        '/idms/settings/entity/create-entity',
        '/idms/settings/folder_structure_settings',
        '/idms/settings/folder_structure_settings/create-structure',
        '/idms/settings/task-description',
        '/idms/settings/file_info_configuration',
        '/idms/settings/advanced-settings/file_marker',
        '/idms/settings/advanced-settings/page_marker',
        '/idms/settings/advanced-settings/file_tree_options',
        '/idms/role_edit'
    ];

    // Check if the route is protected and the user is not authenticated
    if (protectedRoutes.some((route) => request.url.includes(route)) && !token) {
        // Redirect to the login page
        return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    // Allow the request to proceed
    return NextResponse.next();
}

// Optionally specify which routes the middleware should apply to
export const config = {
    matcher: [
        '/dashboard',
        '/profile',
        '/settings',
        '/idms/documents',
        '/idms/dashboard',
        '/idms/tasks',
        '/idms/tasks/my_tasks',
        '/idms/tasks/all_tasks',
        '/idms/tasks/create_task',
        '/idms/tasks/completed_tasks',
        '/idms/tasks/task_history',
        '/idms/users_management',
        '/idms/roles_permission',
        '/idms/teams/list',
        '/idms/departments/list',
        '/idms/user_groups/list',
        '/idms/settings',
        '/idms/dashboard/step-wise',
        '/idms/general_settings/workflow_management',
        '/idms/create_workflow',
        '/idms/settings/notification-management',
        '/idms/settings/notification-management/create_notification',
        '/idms/settings/entity',
        '/idms/settings/entity/create-entity',
        '/idms/settings/folder_structure_settings',
        '/idms/settings/folder_structure_settings/create-structure',
        '/idms/settings/task-description',
        '/idms/settings/file_info_configuration',
        '/idms/settings/advanced-settings/file_marker',
        '/idms/settings/advanced-settings/page_marker',
        '/idms/settings/advanced-settings/file_tree_options',
        '/idms/role_edit'
    ] // Protect these routes
};
