<template>
    <div>
        <AppBreadcrumb class="mb-4" :links="[{ label: 'Dashboard', to: '/' }, { label: 'My Day Orders' }]" />

        <div class="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div class="text-xl font-medium">{{ complete ? 'Delivered' : 'In Progress' }} Day Orders</div>

            <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-1">
                    Sort by
                    <USelectMenu v-model="sortBy" :options="sortOptions" value-attribute="value" option-attribute="label" clear-search-on-close color="red" :ui="inputUi" />
                    <UButton :icon="sortOrder === 'asc' ? 'i-heroicons-arrow-up' : 'i-heroicons-arrow-down'" color="gray" variant="outline" @click="sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'" />
                </div>

                <div class="flex items-center gap-1">
                    Delivered?
                    <UToggle v-model="complete"></UToggle>
                </div>
            </div>
        </div>

        <UserDayOrders v-if="complete" :complete="complete" :sort-by="sortBy" :sort-order="sortOrder" />
        <UserDayOrders v-if="!complete" :complete="complete" :sort-by="sortBy" :sort-order="sortOrder" />
    </div>
</template>

<script setup>
const complete = ref(false);
const sortBy = ref('createdAt');
const sortOrder = ref('desc');

const sortOptions = [
    { label: 'Created Date', value: 'createdAt' },
    { label: 'Requested Delivery Date', value: 'deliveryDateRequested' }
];

const inputUi = { color: { red: { outline: 'bg-white focus:ring-red-400 dark:bg-gray-900 ring-1 ring-inset ring-gray-900 dark:ring-gray-500' } } };
</script>
