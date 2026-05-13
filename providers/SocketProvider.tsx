'use client';

import { useCallback, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

function getSocket() {
    if (!socket) {
        socket = io({ path: '/api/socket', autoConnect: true, transports: ['websocket', 'polling'] });
    }
    return socket;
}

export function useSocket() {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const s = getSocket();

        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        setIsConnected(s.connected);
        s.on('connect', onConnect);
        s.on('disconnect', onDisconnect);

        return () => {
            s.off('connect', onConnect);
            s.off('disconnect', onDisconnect);
        };
    }, []);

    const sendMessage = useCallback((receiverId: string, content: string) => {
        const s = getSocket();
        s.emit('message:send', { receiverId, content });
    }, []);

    const onNewMessage = useCallback((handler: (data: any) => void) => {
        const s = getSocket();
        s.on('message:new', handler);
        return () => {
            s.off('message:new', handler);
        };
    }, []);

    return {
        isConnected,
        sendMessage,
        onNewMessage,
    };
}
