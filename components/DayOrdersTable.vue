<template>
    <div>
        <UTable
            :ui="{
                wrapper: 'relative overflow-x-auto bg-gray-200 dark:bg-gray-900 rounded-md',
                divide: 'divide-y divide-gray-400 dark:divide-gray-700',
                tbody: 'divide-y divide-gray-300 dark:divide-gray-800',
                td: { color: 'text-black dark:text-gray-300' }
            }"
            :loading="dayOrdersPending"
            :rows="pagedItems"
            :columns="columns"
            :sort="sort"
            sort-mode="manual"
            @update:sort="onSort"
        >
            <template #job.name-data="{ row }">
                <div>{{ row.job?.name }}</div>
            </template>
            <template #date-data="{ row }">
                <div>{{ row.date ? niceDatetime(row.date, true) : niceDatetime(row.createdAt, true) }}</div>
            </template>
            <template #createdAt-data="{ row }">
                <div>{{ niceDatetime(row.createdAt, true) }}</div>
            </template>
            <template #remarks-data="{ row }">
                <div>{{ row.remarks ?? '-' }}</div>
            </template>
            <template #deliveryDateRequested-data="{ row }">
                <div>{{ row.deliveryDateRequested ? niceDatetime(row.deliveryDateRequested, true) : '-' }}</div>
            </template>
            <template #shipmentDate-data="{ row }">
                <div>{{ row.shipmentDate ? niceDatetime(row.shipmentDate, true) : '-' }}</div>
            </template>
            <template #total-data="{ row }">
                <div>{{ row.total ? formatCurrency(row.total) : '-' }}</div>
            </template>
            <template #actions-data="{ row }">
                <div class="flex gap-1">
                    <UTooltip text="Open Day Order">
                        <UButton icon="i-heroicons-clipboard-document-list" color="black" @click="navigateTo(`/day-orders/${row.id}`)" />
                    </UTooltip>
                    <UTooltip text="Print Day Order">
                        <UButton icon="i-heroicons-printer" color="black" @click="navigateTo(`/day-orders/print/${row.id}`)" />
                    </UTooltip>
                </div>
                <!-- <LazyDayOrderItemsModal :day-order-id="row.id" /> -->
            </template>
        </UTable>

        <div class="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div class="text-sm text-gray-600 dark:text-gray-400">Showing {{ rangeStart }}–{{ rangeEnd }} of {{ total }}</div>
            <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2 text-sm">
                    Per page
                    <USelect v-model="perPage" :options="perPageOptions" color="red" size="sm" :ui="inputUi" />
                </div>
                <UPagination v-model="page" :total="total" :page-count="perPage" :max="7" />
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    dayOrders: {
        type: Array
    },
    dayOrdersPending: {
        type: Boolean,
        required: true
    },
    sort: {
        type: Object,
        default: () => ({ column: 'createdAt', direction: 'desc' })
    },
    resetKey: {
        type: [String, Number],
        default: null
    }
});

const emit = defineEmits(['update:sort']);

const columns = [
    {
        key: 'job.name',
        label: 'Job Name',
        sortable: true
    },
    {
        key: 'date',
        label: 'Date Issued',
        sortable: true
    },
    {
        key: 'createdAt',
        label: 'Created',
        sortable: true
    },
    {
        key: 'remarks',
        label: 'Remarks',
        sortable: true
    },
    {
        key: 'status',
        label: 'Status',
        sortable: true
    },
    {
        key: 'deliveryDateRequested',
        label: 'Requested Delivery Date',
        sortable: true
    },
    {
        key: 'shipmentDate',
        label: 'Shipment Date',
        sortable: true
    },
    {
        key: 'total',
        label: 'Total',
        sortable: true
    },
    {
        key: 'actions',
        label: 'Actions'
    }
];

function onSort(value) {
    emit('update:sort', value);
}

const { page, perPage, perPageOptions, total, pagedItems, rangeStart, rangeEnd } = usePagination(
    computed(() => props.dayOrders ?? []),
    'day-orders-per-page',
    25
);

watch(
    () => [props.resetKey, props.sort?.column, props.sort?.direction],
    () => {
        page.value = 1;
    }
);

const inputUi = { color: { red: { outline: 'bg-white focus:ring-red-400 dark:bg-gray-900 ring-1 ring-inset ring-gray-900 dark:ring-gray-500' } } };
</script>
