<template>
    <div class="print-page">
        <div class="print-toolbar">
            <AppBreadcrumb :links="breadcrumbLinks" />
            <UButton color="red" icon="i-heroicons-printer" @click="printDocument">Print / Save as PDF</UButton>
        </div>

        <div v-if="isLoading" class="state-card">Loading day order...</div>
        <div v-else-if="!dayOrder" class="state-card">No Day Order Found.</div>

        <div v-else class="document">
            <header class="doc-header">
                <div class="brand">
                    <img src="/efp logo.webp" alt="EFP" class="logo" />
                </div>
                <div class="doc-title">
                    <h1>DAY ORDER</h1>
                    <div class="order-number">#{{ String(dayOrder.id).padStart(4, '0') }}</div>
                </div>
            </header>

            <section class="meta-grid">
                <div class="meta-item">
                    <span class="meta-label">Job</span>
                    <span class="meta-value">
                        {{ dayOrder.job?.name ?? '-' }}
                        <span v-if="dayOrder.job?.number" class="muted">#{{ dayOrder.job.number }}</span>
                    </span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Status</span>
                    <span class="meta-value">{{ dayOrder.status ?? '-' }}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Fitter</span>
                    <span class="meta-value">{{ dayOrder.fitter?.name ?? '-' }}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Date Issued</span>
                    <span class="meta-value">{{ dayOrder.date ? niceDatetime(dayOrder.date, true) : niceDatetime(dayOrder.createdAt, true) }}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Requested Delivery Date</span>
                    <span class="meta-value">{{ dayOrder.deliveryDateRequested ? niceDatetime(dayOrder.deliveryDateRequested, true) : '-' }}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Date Shipped</span>
                    <span class="meta-value">{{ dayOrder.shipmentDate ? niceDatetime(dayOrder.shipmentDate, true) : '-' }}</span>
                </div>
            </section>

            <section v-if="dayOrder.remarks" class="section">
                <div class="section-title">Remarks</div>
                <p class="remarks-text">{{ dayOrder.remarks }}</p>
            </section>

            <section class="section">
                <div class="section-title">Items</div>
                <div class="table-wrap">
                    <table class="items-table">
                        <colgroup>
                            <col style="width: 4%" />
                            <col style="width: 8%" />
                            <col style="width: 21%" />
                            <col style="width: 8.5%" />
                            <col style="width: 9%" />
                            <col style="width: 8%" />
                            <col style="width: 9%" />
                            <col style="width: 13%" />
                            <col style="width: 9%" />
                            <col style="width: 10.5%" />
                        </colgroup>
                        <thead>
                            <tr>
                                <th class="center">#</th>
                                <th class="num">Qty Req.</th>
                                <th>Description</th>
                                <th class="num">EFP Inv.</th>
                                <th class="num">Supplier</th>
                                <th class="num">Qty B/O</th>
                                <th>BO Date</th>
                                <th>Notes</th>
                                <th class="num">Cost</th>
                                <th class="num">Total Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(item, index) in dayOrderItems" :key="item.id">
                                <td class="center">{{ index + 1 }}</td>
                                <td class="num">{{ item.quantityRequired ?? '-' }}</td>
                                <td>{{ item.description || '-' }}</td>
                                <td class="num">{{ item.efpInventory ?? '-' }}</td>
                                <td class="num">{{ item.fromVendor ?? '-' }}</td>
                                <td class="num">{{ item.quantityBackOrder ?? '-' }}</td>
                                <td>{{ item.backorderDeliveryDate ? niceDatetime(item.backorderDeliveryDate, true) : '-' }}</td>
                                <td>{{ item.notes || '-' }}</td>
                                <td class="num">{{ item.itemCost ? formatCurrency(item.itemCost) : '-' }}</td>
                                <td class="num">{{ item.totalCost ? formatCurrency(item.totalCost) : '-' }}</td>
                            </tr>
                            <tr v-if="!dayOrderItems?.length" class="empty-row">
                                <td colspan="10">No items on this day order.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="totals">
                    <div class="totals-inner">
                        <span class="totals-label">Total</span>
                        <span class="totals-value">{{ dayOrder.total ? formatCurrency(dayOrder.total) : '-' }}</span>
                    </div>
                </div>
            </section>

            <section v-if="dayOrder.notes" class="section">
                <div class="section-title">Fitter Notes</div>
                <p class="notes-text">{{ dayOrder.notes }}</p>
            </section>

            <footer class="doc-footer">
                <span>Printed {{ printedAt }}</span>
                <span>Day Order #{{ String(dayOrder.id).padStart(4, '0') }}</span>
            </footer>
        </div>
    </div>
</template>

<script setup>
import dayjs from 'dayjs';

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

const isLoading = computed(() => dayOrderPending.value || dayOrderItemsPending.value);
const printed = ref(false);
const printedAt = ref(dayjs().format('MMM D, YYYY h:mm A'));

useHead(() => ({
    title: dayOrder.value ? `Day Order #${String(dayOrder.value.id).padStart(4, '0')} | EFP Day Orders` : 'Day Order | EFP Day Orders'
}));

function printDocument() {
    printedAt.value = dayjs().format('MMM D, YYYY h:mm A');
    nextTick(() => {
        window.print();
    });
}

watchEffect(() => {
    if (printed.value || isLoading.value || !dayOrder.value) return;
    printed.value = true;
    setTimeout(() => printDocument(), 200);
});
</script>

<style>
@page {
    size: letter;
    margin: 0.25in;
    background: #fff;
}
</style>

<style scoped>
.print-page {
    min-height: 100vh;
    background: #f3f4f6;
    padding: 24px;
    color: #111827;
    font-family:
        ui-sans-serif,
        system-ui,
        -apple-system,
        'Segoe UI',
        Roboto,
        Helvetica,
        Arial,
        sans-serif;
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

.document {
    width: 100%;
    max-width: 8.5in;
    margin: 0 auto;
    background: #fff;
    padding: 40px 44px;
    border-radius: 6px;
    box-shadow:
        0 1px 3px rgba(0, 0, 0, 0.12),
        0 8px 24px rgba(0, 0, 0, 0.08);
    box-sizing: border-box;
}

.doc-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-middle;
    border-bottom: 3px solid #b91c1c;
    padding-bottom: 16px;
    margin-bottom: 24px;
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
}

.logo {
    width: 205px;
    height: 88px;
    object-fit: contain;
}

.brand-name {
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.02em;
}

.brand-sub {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #6b7280;
}

.doc-title {
    text-align: right;
}

.doc-title h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #111827;
}

.order-number {
    font-size: 14px;
    color: #6b7280;
    margin-top: 2px;
}

.meta-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px 24px;
    margin-bottom: 24px;
}

.meta-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.meta-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #6b7280;
    font-weight: 600;
}

.meta-value {
    font-size: 13px;
    color: #111827;
    word-wrap: break-word;
}

.muted {
    color: #6b7280;
}

.section {
    margin-top: 22px;
}

.section-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #b91c1c;
    margin-bottom: 8px;
}

.remarks-text,
.notes-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    white-space: pre-wrap;
}

.table-wrap {
    overflow-x: auto;
}

.items-table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-size: 9pt;
}

.items-table th {
    background: #f3f4f6;
    border-bottom: 1.5px solid #d1d5db;
    padding: 6px 4px;
    text-align: left;
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: #374151;
    vertical-align: bottom;
    overflow-wrap: anywhere;
    word-break: break-word;
    white-space: normal;
}

.items-table td {
    padding: 6px 4px;
    border-bottom: 1px solid #e5e7eb;
    vertical-align: top;
    color: #111827;
    overflow-wrap: anywhere;
    word-break: break-word;
    white-space: normal;
}

.items-table tbody tr:nth-child(even) td {
    background: #fafafa;
}

.items-table .num {
    text-align: right;
    white-space: normal;
}

.items-table .center {
    text-align: center;
}

.items-table .empty-row td {
    text-align: center;
    color: #6b7280;
    padding: 16px;
}

.totals {
    display: flex;
    justify-content: flex-end;
    margin-top: 10px;
}

.totals-inner {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 24px;
    min-width: 220px;
    padding: 8px 10px;
    border-top: 2px solid #111827;
}

.totals-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #374151;
}

.totals-value {
    font-size: 16px;
    font-weight: 700;
}

.doc-footer {
    margin-top: 32px;
    padding-top: 10px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #9ca3af;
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

    .document {
        max-width: none;
        width: auto;
        margin: 0;
        padding: 0.25in;
        box-sizing: border-box;
        border-radius: 0;
        box-shadow: none;
    }

    .state-card {
        max-width: none;
        padding: 0.25in;
    }

    .table-wrap {
        overflow: visible !important;
    }

    .items-table {
        width: 100%;
        table-layout: fixed;
    }

    .items-table tr {
        break-inside: avoid;
    }

    .items-table thead {
        display: table-header-group;
    }

    .section {
        break-inside: avoid;
    }

    .meta-grid {
        break-inside: avoid;
    }
}
</style>
