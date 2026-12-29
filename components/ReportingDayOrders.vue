<template>
    <div class="mb-4 flex items-center justify-between gap-2">
        <h1 class="text-2xl font-medium">{{ active ? 'Active' : 'Inactive' }} Day Orders</h1>
        <div v-if="wsEnabled" class="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <div class="flex items-center gap-1.5">
                <span :class="[wsStatus === 'connected' ? 'bg-green-500' : wsStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500', 'h-2 w-2 rounded-full']"></span>
                {{ wsStatus === 'connected' ? 'Live' : wsStatus === 'connecting' ? 'Connecting...' : 'Offline' }}
            </div>
            <UButton
                :icon="soundEnabled ? 'i-heroicons-speaker-wave-20-solid' : 'i-heroicons-speaker-x-mark-20-solid'"
                color="gray"
                variant="ghost"
                size="xs"
                square
                :title="soundEnabled ? 'Mute new day order sound' : 'Unmute new day order sound'"
                :aria-label="soundEnabled ? 'Mute new day order sound' : 'Unmute new day order sound'"
                @click="soundEnabled = !soundEnabled"
            />
        </div>
    </div>

    <div class="mb-5 grid items-end gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        <div class="flex flex-col gap-1">
            Status
            <USelectMenu v-model="filters.status" :options="statuses" clear-search-on-close color="red" :ui="{ ...inputUi, icon: { trailing: { pointer: '' } } }">
                <template #trailing>
                    <UButton v-show="filters.status" color="gray" variant="link" :padded="false" icon="i-heroicons-x-mark-20-solid" @click.prevent="filters.status = undefined" />
                </template>
            </USelectMenu>
        </div>
        <div class="flex flex-col gap-1">
            Fitter
            <USelectMenu
                v-model="filters.fitter"
                :options="fitters || []"
                :loading="fittersPending"
                clear-search-on-close
                searchable
                color="red"
                :ui="{ ...inputUi, icon: { trailing: { pointer: '' } } }"
                option-attribute="name"
                value-attribute="id"
            >
                <template #trailing>
                    <UButton v-show="filters.fitter" color="gray" variant="link" :padded="false" icon="i-heroicons-x-mark-20-solid" @click.prevent="filters.fitter = undefined" />
                </template>
            </USelectMenu>
        </div>
        <div class="flex flex-col gap-1">
            Job
            <USelectMenu
                v-model="filters.job"
                :options="jobs || []"
                :loading="jobsPending"
                clear-search-on-close
                searchable
                :search-attributes="['name', 'number']"
                color="red"
                :ui="{ ...inputUi, icon: { trailing: { pointer: '' } } }"
                option-attribute="name"
                value-attribute="id"
            >
                <template #trailing>
                    <UButton v-show="filters.job" color="gray" variant="link" :padded="false" icon="i-heroicons-x-mark-20-solid" @click.prevent="filters.job = undefined" />
                </template>
                <template #option="{ option: job }">
                    <span>{{ job.name }}</span>
                    <span class="text-gray-600 dark:text-gray-300">#{{ job.number }}</span>
                </template>
            </USelectMenu>
        </div>

        <div class="flex flex-col gap-1">
            Date Field
            <USelectMenu v-model="filters.dateField" :options="dateFields" clear-search-on-close color="red" :ui="{ ...inputUi, icon: { trailing: { pointer: '' } } }" option-attribute="label" value-attribute="value" />
        </div>

        <div class="flex flex-col gap-1">
            Date Range
            <UPopover :popper="{ placement: 'bottom-start' }">
                <UInput :model-value="hasDateRange ? dateRangeLabel : ''" placeholder="Select date range" readonly color="red" :ui="{ ...inputUi, icon: { trailing: { pointer: '' } } }" input-class="cursor-pointer">
                    <template #trailing>
                        <UButton v-show="hasDateRange" color="gray" variant="link" :padded="false" icon="i-heroicons-x-mark-20-solid" @click.stop.prevent="clearDateRange" />
                        <UIcon v-show="!hasDateRange" name="i-heroicons-calendar-days" class="h-4 w-4 text-gray-400 dark:text-gray-500" />
                    </template>
                </UInput>
                <template #panel="{ close }">
                    <div class="p-3">
                        <DateRangePicker v-model="filters.dateRange" />
                        <div class="mt-2 flex justify-end">
                            <UButton
                                size="xs"
                                color="gray"
                                variant="ghost"
                                @click="
                                    clearDateRange();
                                    close();
                                "
                                >Clear Range</UButton
                            >
                        </div>
                    </div>
                </template>
            </UPopover>
        </div>

        <div class="flex gap-1">
            <UButton class="w-1/2" block color="red" variant="outline" @click="clearFilters">Clear</UButton>
            <UButton class="w-1/2" block variant="outline" @click="applyFilters">Apply</UButton>
        </div>
    </div>

    <DayOrdersTable :day-orders="data" :day-orders-pending="pending" :reset-key="appliedFiltersKey" :sort="sort" @update:sort="sort = $event" />
</template>

<script setup>
import dayjs from 'dayjs';

const props = defineProps({
    active: {
        type: Boolean,
        required: true
    }
});

const statusFilter = ref();
const fitterFilter = ref();
const jobFilter = ref();
const dateFieldFilter = ref();
const dateFromFilter = ref();
const dateToFilter = ref();
const appliedFiltersKey = ref(0);
const sort = ref({ column: 'createdAt', direction: 'desc' });
const sortBy = computed(() => sort.value?.column || 'createdAt');
const sortOrder = computed(() => sort.value?.direction || 'desc');

const filters = useLocalStorage('day-order-filters', {
    status: undefined,
    fitter: undefined,
    job: undefined,
    dateField: 'date',
    dateRange: { start: null, end: null }
});

if (filters.value) {
    if (!filters.value.dateField) filters.value.dateField = 'date';
    if (!filters.value.dateRange) filters.value.dateRange = { start: null, end: null };
}

const { data, pending, refresh } = useLazyFetch(`/api/day-orders`, {
    query: {
        status: statusFilter,
        fitter: fitterFilter,
        job: jobFilter,
        active: props.active,
        dateField: dateFieldFilter,
        dateFrom: dateFromFilter,
        dateTo: dateToFilter,
        sortBy,
        sortOrder
    }
});
const { data: jobs, pending: jobsPending } = useLazyFetch('/api/jobs');
const { data: fitters, pending: fittersPending } = useLazyFetch('/api/users/fitters');

const config = useRuntimeConfig();
const wsEnabled = computed(() => !!config.public.websocketUrl);
const { soundEnabled, announceNewDayOrder } = useDayOrderAlerts();

function handleWebSocketMessage(message) {
    const createdDayOrder = getCreatedDayOrderFromMessage(message);
    if (createdDayOrder) announceNewDayOrder(createdDayOrder);
}

const { status: wsStatus } = useWebSocket(() => refresh(), { onRawMessage: handleWebSocketMessage });

const hasDateRange = computed(() => {
    const range = filters.value?.dateRange;
    return !!(range?.start && range?.end);
});

const dateRangeLabel = computed(() => {
    const range = filters.value?.dateRange;
    if (!range?.start || !range?.end) return '';
    return `${dayjs(range.start).format('MMM D, YYYY')} – ${dayjs(range.end).format('MMM D, YYYY')}`;
});

function clearDateRange() {
    filters.value.dateRange = { start: null, end: null };
}

function applyFilters() {
    statusFilter.value = filters.value.status;
    fitterFilter.value = filters.value.fitter;
    jobFilter.value = filters.value.job;
    dateFieldFilter.value = filters.value.dateField || 'date';
    dateFromFilter.value = filters.value.dateRange?.start ? dayjs(filters.value.dateRange.start).format('YYYY-MM-DD') : undefined;
    dateToFilter.value = filters.value.dateRange?.end ? dayjs(filters.value.dateRange.end).format('YYYY-MM-DD') : undefined;
    appliedFiltersKey.value += 1;
}

function clearFilters() {
    statusFilter.value = undefined;
    fitterFilter.value = undefined;
    jobFilter.value = undefined;
    dateFieldFilter.value = 'date';
    dateFromFilter.value = undefined;
    dateToFilter.value = undefined;
    filters.value.status = undefined;
    filters.value.fitter = undefined;
    filters.value.job = undefined;
    filters.value.dateField = 'date';
    filters.value.dateRange = { start: null, end: null };
    appliedFiltersKey.value += 1;
}

onMounted(() => {
    applyFilters();
});

const statuses = ['New', 'Pending', 'Partially Filled', 'Filled', 'Order Checked', 'Delivered (Partial)', 'Delivered', 'Pricing Completed (If applicable)'];
const dateFields = [
    { label: 'Date Issued', value: 'date' },
    { label: 'Created Date', value: 'createdAt' },
    { label: 'Requested Delivery Date', value: 'deliveryDateRequested' },
    { label: 'Date Shipped', value: 'shipmentDate' }
];
const inputUi = { color: { red: { outline: 'bg-white focus:ring-red-400 dark:bg-gray-900 ring-1 ring-inset ring-gray-900 dark:ring-gray-500' } } };
</script>
