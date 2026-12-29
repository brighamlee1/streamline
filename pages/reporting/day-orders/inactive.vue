<template>
    <div v-if="currentUser?.group !== 'Admin'" class="text-xl font-medium">You do not have permission to view this page.</div>

    <template v-else>
        <AppBreadcrumb class="mb-4" :links="[{ label: 'Dashboard', to: '/' }, { label: 'Admin', to: '/admin' }, { label: 'Inactive Day Orders' }]" />
        <LazyReportingDayOrders :active="false" />
    </template>
</template>

<script setup>
const { user: currentUser } = useUser();
</script>