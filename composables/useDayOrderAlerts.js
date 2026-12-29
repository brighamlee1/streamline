function parseWebSocketPayload(message) {
    if (typeof message !== 'string') return message;

    try {
        return JSON.parse(message);
    } catch {
        return message;
    }
}

export function getCreatedDayOrderFromMessage(message) {
    const data = parseWebSocketPayload(message);

    if (!data) return null;

    if (typeof data === 'string') {
        return /(new|created).*day[\s_-]*order|day[\s_-]*order.*(new|created)/i.test(data) ? {} : null;
    }

    if (typeof data !== 'object') return null;

    const type = String(data.type ?? data.event ?? data.eventType ?? data.event_type ?? '').toLowerCase();
    const candidate = data.dayOrder ?? data.day_order ?? data.order ?? data.payload ?? data.data ?? data;
    const looksLikeDayOrder =
        candidate && typeof candidate === 'object' && candidate.id != null && (candidate.job || candidate.jobId != null || candidate.job_id != null || candidate.fitter || candidate.fitterId != null || candidate.fitter_id != null);

    if (type) {
        if (!/(created|new)/.test(type)) return null;
        return looksLikeDayOrder ? candidate : {};
    }

    return looksLikeDayOrder ? candidate : null;
}

export function useDayOrderAlerts() {
    const toast = useToast();
    const soundEnabled = useLocalStorage('day-order-sound-enabled', true);
    const { play } = useNotificationSound();

    function announceNewDayOrder(dayOrder = {}) {
        const dayOrderNumber = dayOrder?.id != null ? `Day Order #${String(dayOrder.id).padStart(4, '0')}` : '';
        const job = dayOrder?.job ?? null;
        const jobLabel = job ? `${job.name} #${job.number}` : dayOrder?.jobId != null ? `Job #${dayOrder.jobId}` : '';
        const fitterLabel = dayOrder?.fitter?.name ? `Fitter: ${dayOrder.fitter.name}` : '';
        const description = [dayOrderNumber, jobLabel, fitterLabel].filter(Boolean).join(' • ');

        toast.add({
            title: 'New Day Order Just In!',
            description: description || 'A new day order was just created.',
            icon: 'i-heroicons-bell-alert-20-solid',
            color: 'red',
            timeout: 15000,
            actions:
                dayOrder?.id != null
                    ? [
                          {
                              label: 'View Day Order',
                              click: () => navigateTo(`/day-orders/${dayOrder.id}`)
                          }
                      ]
                    : undefined
        });

        if (soundEnabled.value) play();
    }

    return {
        soundEnabled,
        announceNewDayOrder
    };
}

export default useDayOrderAlerts;
