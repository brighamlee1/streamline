export function useWebSocket(onMessage, options = {}) {
    const { url: customUrl, reconnect = true, reconnectDelay = 2000, maxReconnectDelay = 30000, debounce = 250, onRawMessage } = options;

    const config = useRuntimeConfig();
    const url = customUrl ?? config.public.websocketUrl ?? '';
    const status = ref('disconnected');

    if (typeof window === 'undefined' || !url) {
        return {
            status,
            isConnected: computed(() => false),
            connect: () => {},
            close: () => {}
        };
    }

    let socket = null;
    let reconnectTimer = null;
    let debounceTimer = null;
    let reconnectAttempts = 0;
    let manuallyClosed = false;

    function emitMessage(data) {
        if (!onMessage) return;

        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            debounceTimer = null;
            onMessage(data);
        }, debounce);
    }

    function scheduleReconnect() {
        if (reconnectTimer || manuallyClosed) return;

        const delay = Math.min(reconnectDelay * 2 ** reconnectAttempts, maxReconnectDelay);
        reconnectAttempts += 1;
        reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            connect();
        }, delay);
    }

    function connect() {
        if (manuallyClosed || !url) return;
        if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return;

        status.value = 'connecting';

        try {
            socket = new WebSocket(url);
        } catch (error) {
            console.error('[websocket] Failed to connect', error);
            scheduleReconnect();
            return;
        }

        socket.onopen = () => {
            status.value = 'connected';
            reconnectAttempts = 0;
        };

        socket.onmessage = (event) => {
            let data = event.data;

            try {
                data = JSON.parse(event.data);
            } catch {
                // keep the raw text payload
            }

            if (typeof onRawMessage === 'function') {
                try {
                    onRawMessage(data);
                } catch (error) {
                    console.error('[websocket] onRawMessage failed', error);
                }
            }

            emitMessage(data);
        };

        socket.onerror = () => {
            if (socket?.readyState !== WebSocket.CLOSED) socket?.close();
        };

        socket.onclose = () => {
            status.value = 'disconnected';
            socket = null;
            if (reconnect && !manuallyClosed) scheduleReconnect();
        };
    }

    function close() {
        manuallyClosed = true;
        if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
        }
        if (debounceTimer) {
            clearTimeout(debounceTimer);
            debounceTimer = null;
        }
        if (socket) {
            socket.onclose = null;
            socket.onerror = null;
            socket.onmessage = null;
            socket.close();
            socket = null;
        }
        status.value = 'disconnected';
    }

    onMounted(() => {
        manuallyClosed = false;
        connect();
    });

    onBeforeUnmount(close);

    return {
        status,
        isConnected: computed(() => status.value === 'connected'),
        connect,
        close
    };
}

export default useWebSocket;
