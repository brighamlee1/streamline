<template>
    <div class="print-page">
        <div class="print-toolbar">
            <AppBreadcrumb :links="breadcrumbLinks" />
            <UButton color="red" icon="i-heroicons-printer" @click="printDocument">Print / Save as PDF</UButton>
        </div>

        <div v-if="isLoading" class="state-card">Loading day order...</div>
        <div v-else-if="!dayOrder" class="state-card">No Day Order Found.</div>

        <template v-else>
            <div v-for="page in pages" :key="page.pageIndex" class="form-sheet">
                <img src="/day-order-form.jpg?v=3" alt="" class="form-bg" draggable="false" @load="onBackgroundLoaded" />

                <template v-if="page.pageIndex === 0">
                    <span v-for="field in headerFields" :key="field.key" class="overlay field-value" :class="field.class" :style="field.style">{{ field.value }}</span>
                    <span v-if="dayOrder.coj" class="overlay coj-check" :style="cojStyle">✓</span>
                </template>

                <template v-for="row in page.rows" :key="row.key">
                    <span v-for="cell in row.cells" :key="cell.key" class="overlay table-cell" :class="[cell.align, cell.class]" :style="cell.style">{{ cell.text }}</span>
                </template>

                <template v-if="page.pageIndex === 0">
                    <span class="overlay field-value" :style="dateShippedStyle">{{ shippedDate }}</span>
                    <span class="overlay total-value" :style="totalStyle">{{ formatTotal(dayOrder.total) }}</span>
                </template>
            </div>
        </template>
    </div>
</template>

<script setup>
definePageMeta({
    layout: 'blank'
});

const route = useRoute();
const dayOrderId = route.params.id;

const { data: dayOrder, pending: dayOrderPending } = useLazyFetch(`/api/day-orders/${dayOrderId}`);
const { data: dayOrderItems, pending: dayOrderItemsPending } = useLazyFetch(`/api/day-orders/${dayOrderId}/items`);

const breadcrumbLinks = computed(() => [
    { label: 'Dashboard', to: '/' },
    { label: 'Admin', to: '/admin' },
    { label: dayOrder.value?.id ? `Day Order #${String(dayOrder.value.id).padStart(4, '0')}` : 'Day Order', to: `/day-orders/${dayOrderId}` },
    { label: 'Print' }
]);

const IMG_W = 1989;
const IMG_H = 2630;
const PAGE_ROWS = 29;

// Row line positions measured at x=300 and x=1700 in day-order-form.jpg
const ROWS_AT_300 = [694, 757, 817, 877, 937, 998, 1057, 1117, 1177, 1236, 1296, 1355, 1415, 1474, 1534, 1593, 1653, 1713, 1773, 1833, 1893, 1953, 2013, 2073, 2134, 2194, 2255, 2315, 2376, 2437];
const ROWS_AT_1700 = [694, 757, 818, 878, 938, 998, 1058, 1118, 1178, 1238, 1298, 1358, 1417, 1477, 1537, 1596, 1657, 1716, 1776, 1836, 1896, 1956, 2016, 2077, 2137, 2197, 2257, 2317, 2376, 2437];

// Vertical column line positions in day-order-form.jpg (rectified scan, all straight)
const COLUMN_X = [58, 178, 292, 410, 522, 644, 1561, 1686, 1746, 1873, 1931];

const HEADER_LINES = {
    jobName: 416,
    jobNumber: 484,
    dateIssued: 479,
    remarks: 552,
    dateShipped: 2529
};

function pctX(x) {
    return `${(x / IMG_W) * 100}%`;
}

function pctY(y) {
    return `${(y / IMG_H) * 100}%`;
}

function rowLineY(rowIndex, x) {
    const y300 = ROWS_AT_300[rowIndex];
    const y1700 = ROWS_AT_1700[rowIndex];
    return y300 + ((y1700 - y300) * (x - 300)) / (1700 - 300);
}

function fieldStyle(x0, x1, lineY, height) {
    return {
        left: pctX(x0),
        width: pctX(x1 - x0),
        bottom: pctY(IMG_H - lineY),
        height: pctY(height)
    };
}

const isLoading = computed(() => dayOrderPending.value || dayOrderItemsPending.value);
const printed = ref(false);
const backgroundLoaded = ref(false);

function onBackgroundLoaded() {
    backgroundLoaded.value = true;
}

const issuedDate = computed(() => {
    if (dayOrder.value?.date) return niceDatetime(dayOrder.value.date, true);
    if (dayOrder.value?.createdAt) return niceDatetime(dayOrder.value.createdAt, true);
    return '';
});

const shippedDate = computed(() => (dayOrder.value?.shipmentDate ? niceDatetime(dayOrder.value.shipmentDate, true) : ''));

const headerFields = computed(() => [
    { key: 'jobName', value: dayOrder.value?.job?.name ?? '', style: fieldStyle(252, 1312, HEADER_LINES.jobName, 46) },
    { key: 'jobNumber', value: dayOrder.value?.job?.number ?? '', style: fieldStyle(304, 1312, HEADER_LINES.jobNumber, 46) },
    { key: 'dateIssued', value: issuedDate.value, style: fieldStyle(1593, 1936, HEADER_LINES.dateIssued, 44) },
    { key: 'remarks', value: dayOrder.value?.remarks ?? '', style: fieldStyle(242, 1936, HEADER_LINES.remarks, 46), class: 'remarks' }
]);

const dateShippedStyle = fieldStyle(344, 1352, HEADER_LINES.dateShipped, 46);
const totalStyle = {
    left: pctX(1706),
    top: pctY(2479),
    width: pctX(1926 - 1706),
    height: pctY(2549 - 2479)
};
const cojStyle = {
    left: pctX(1464),
    top: pctY(371),
    width: pctX(1510 - 1464),
    height: pctY(420 - 371)
};

function formatQuantity(value) {
    if (value === null || value === undefined || value === '') return '';
    return String(value);
}

function splitMoney(value) {
    if (value === null || value === undefined || value === '') return { whole: '', cents: '' };
    const num = Number(value);
    if (!Number.isFinite(num) || num === 0) return { whole: '', cents: '' };

    const negative = num < 0;
    const totalCents = Math.round(Math.abs(num) * 100);
    const whole = Math.floor(totalCents / 100);
    const cents = totalCents % 100;

    return {
        whole: `${negative ? '-' : ''}$${whole.toLocaleString('en-US')}`,
        cents: cents === 0 ? '' : String(cents).padStart(2, '0')
    };
}

function formatTotal(value) {
    const { whole, cents } = splitMoney(value);
    if (!whole) return '';
    return cents ? `${whole}.${cents}` : whole;
}

function getRowCells(rowIndex, item) {
    const itemCost = splitMoney(item?.itemCost);
    const totalCost = splitMoney(item?.totalCost);
    const values = [
        { text: formatQuantity(item?.quantityRequired), align: 'center' },
        { text: formatQuantity(item?.quantityBackOrder), align: 'center' },
        { text: formatQuantity(item?.filledDir), align: 'center' },
        { text: formatQuantity(item?.filledCust ?? item?.fromVendor), align: 'center' },
        { text: formatQuantity(item?.filledInv ?? item?.efpInventory), align: 'center' },
        { text: item?.description ?? '', align: 'left', class: 'description' },
        { text: itemCost.whole, align: 'right', class: 'money-whole' },
        { text: itemCost.cents, align: 'left', class: 'money-cents' },
        { text: totalCost.whole, align: 'right', class: 'money-whole' },
        { text: totalCost.cents, align: 'left', class: 'money-cents' }
    ];

    return values.map((cell, columnIndex) => {
        const x0 = COLUMN_X[columnIndex];
        const x1 = COLUMN_X[columnIndex + 1];
        const centerX = (x0 + x1) / 2;
        const top = rowLineY(rowIndex, centerX);
        const bottom = rowLineY(rowIndex + 1, centerX);
        return {
            key: `${rowIndex}-${columnIndex}`,
            ...cell,
            style: {
                left: pctX(x0),
                width: pctX(x1 - x0),
                top: pctY(top + 3),
                height: pctY(bottom - top - 6)
            }
        };
    });
}

const pages = computed(() => {
    const items = dayOrderItems.value ?? [];
    const pageCount = Math.max(1, Math.ceil(items.length / PAGE_ROWS));

    return Array.from({ length: pageCount }, (_, pageIndex) => {
        const start = pageIndex * PAGE_ROWS;
        const chunk = items.slice(start, start + PAGE_ROWS);
        return {
            pageIndex,
            rows: ROWS_AT_300.slice(0, -1).map((_, rowIndex) => ({
                key: `${pageIndex}-${rowIndex}`,
                cells: getRowCells(rowIndex, chunk[rowIndex] ?? null)
            }))
        };
    });
});

useHead(() => ({
    title: dayOrder.value ? `Day Order #${String(dayOrder.value.id).padStart(4, '0')} | EFP Day Orders` : 'Day Order | EFP Day Orders'
}));

async function updateStatusAfterPrint() {
    if (!dayOrder.value || dayOrder.value.status !== 'New') return;

    try {
        const response = await $fetch(`/api/day-orders/${dayOrderId}`, {
            method: 'PATCH',
            body: { status: 'Pending' }
        });
        if (dayOrder.value) dayOrder.value.status = response?.dayOrder?.status ?? 'Pending';
    } catch (error) {
        console.error(error);
    }
}

function printDocument() {
    nextTick(() => {
        window.print();
        updateStatusAfterPrint();
    });
}

watchEffect(() => {
    if (printed.value || isLoading.value || !dayOrder.value || !backgroundLoaded.value) return;
    printed.value = true;
    setTimeout(() => printDocument(), 200);
});
</script>

<style>
@page {
    size: letter portrait;
    margin: 0;
    background: #fff;
}
</style>

<style scoped>
.print-page {
    min-height: 100vh;
    background: #f3f4f6;
    padding: 24px;
}

.print-toolbar {
    max-width: 8.5in;
    margin: 0 auto 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
}

.state-card {
    max-width: 8.5in;
    margin: 0 auto;
    background: #fff;
    padding: 40px 44px;
    border-radius: 6px;
    font-size: 14px;
    color: #374151;
}

.form-sheet {
    position: relative;
    width: 8.5in;
    max-width: 100%;
    aspect-ratio: 8.5 / 11;
    margin: 0 auto 24px;
    background: #fff;
    overflow: hidden;
    container-type: inline-size;
    box-shadow:
        0 1px 3px rgba(0, 0, 0, 0.12),
        0 8px 24px rgba(0, 0, 0, 0.08);
}

.form-bg {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    user-select: none;
    pointer-events: none;
}

.overlay {
    position: absolute;
    box-sizing: border-box;
    color: #111827;
    font-family: Arial, Helvetica, sans-serif;
    line-height: 1.1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.field-value {
    display: flex;
    align-items: flex-end;
    padding: 0 0.12cqw 0.05cqw;
    font-size: 12px;
    font-size: 1.6cqw;
}

.field-value.remarks {
    font-size: 11px;
    font-size: 1.45cqw;
}

.coj-check {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-size: 2.4cqw;
    font-weight: 700;
    line-height: 1;
}

.table-cell {
    display: flex;
    align-items: center;
    padding: 0 0.2cqw;
    font-size: 11px;
    font-size: 1.45cqw;
    line-height: 1.05;
}

.table-cell.center {
    justify-content: center;
}

.table-cell.left {
    justify-content: flex-start;
}

.table-cell.right {
    justify-content: flex-end;
}

.table-cell.money-whole {
    justify-content: flex-end;
    padding-right: 0.25cqw;
}

.table-cell.money-cents {
    justify-content: flex-start;
    padding-left: 0.45cqw;
}

.table-cell.description {
    padding: 0 0.4cqw;
    white-space: normal;
    overflow-wrap: anywhere;
    font-size: 10px;
    font-size: 1.3cqw;
}

.total-value {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 0 0.8cqw;
    font-size: 12px;
    font-size: 1.6cqw;
    font-weight: 700;
}

@media print {
    :global(:root),
    :global(html),
    :global(body) {
        color-scheme: light !important;
        background: #fff !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .print-page {
        min-height: 0;
        background: #fff !important;
        padding: 0 !important;
    }

    .print-toolbar {
        display: none !important;
    }

    .state-card {
        max-width: none;
        padding: 0.25in;
    }

    .form-sheet {
        width: 8.5in;
        height: 11in;
        max-width: none;
        margin: 0;
        aspect-ratio: auto;
        border-radius: 0;
        box-shadow: none;
        break-after: page;
        page-break-after: always;
    }

    .form-sheet:last-child {
        break-after: auto;
        page-break-after: auto;
    }
}
</style>
