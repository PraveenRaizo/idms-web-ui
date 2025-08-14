import { getCookie } from '@/app/helpers/cookies';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (token?: string): Socket => {
    const authToken = token || getCookie('authToken');
    const browser_id = getCookie('browser_id');
    if (!socket) {
        socket = io(`${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/socket`, {
            transports: ['websocket'],
            path: '/api/v1/socket',
            auth: {
                authorization: `Bearer ${authToken}`,
                browser_id: browser_id
            },
            autoConnect: false // We manually call .connect()
        });

        // Setup listeners once
        socket.on('connect', () => {});

        socket.on('disconnect', (reason) => {});
    }

    if (!socket.connected) {
        socket.auth = { authorization: `Bearer ${authToken}`, browser_id: browser_id }; // ensure latest token
        socket.connect();
    }

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
        socket = null;
    }
};

export const SOCKET_MESSAGE = {
    ACCOUNT_DEACTIVATED: 'Account Deactivated',
    CLOSE_PDF_VIEWER_LOADER: 'Close Loader',
    LOG_OUT: 'Log Out'
};
