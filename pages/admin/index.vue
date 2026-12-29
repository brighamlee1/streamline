<template>
    <div v-if="currentUser?.group === 'Admin'">
        <AppBreadcrumb class="mb-6" :links="breadcrumbLinks" />
        <div class="flex flex-wrap gap-5">
            <div class="w-[400px] h-fit rounded-md bg-gray-200 p-2 dark:bg-gray-900">
                <UVerticalNavigation :links="jobLinks" :ui="{ padding: 'py-2.5' }">
                    <template #default="{ link }">
                        <span class="relative font-medium">{{ link.label }}</span>
                    </template>
                </UVerticalNavigation>
            </div>
            <div class="w-[400px] h-fit rounded-md bg-gray-200 p-2 dark:bg-gray-900">
                <UVerticalNavigation :links="dayOrderLinks" :ui="{ padding: 'py-2.5' }">
                    <template #default="{ link }">
                        <span class="relative font-medium">{{ link.label }}</span>
                    </template>
                </UVerticalNavigation>
            </div>
            <div class="w-[400px] h-fit rounded-md bg-gray-200 p-2 dark:bg-gray-900">
                <UVerticalNavigation :links="userLinks" :ui="{ padding: 'py-2.5' }">
                    <template #default="{ link }">
                        <span class="relative font-medium">{{ link.label }}</span>
                    </template>
                </UVerticalNavigation>
            </div>
        </div>
    </div>

    <div v-else class="text-2xl font-medium">You do not have permission to view this page.</div>
</template>

<script setup>
const { user: currentUser } = useUser();

const breadcrumbLinks = [{ label: 'Dashboard', to: '/' }, { label: 'Admin', icon: 'i-heroicons-user-group' }];

const userLinks = [{ label: 'Users', icon: 'i-heroicons-users', to: '/admin/users' }];

const jobLinks = [
    { label: 'Active Jobs', icon: 'i-heroicons-briefcase', to: '/admin/jobs/active' },
    { label: 'Inactive Jobs', icon: 'i-heroicons-briefcase', to: '/admin/jobs/inactive' },
];

const dayOrderLinks = [
    { label: 'Active Day Orders', icon: 'i-heroicons-clipboard-document-list', to: '/reporting/day-orders/active' },
    { label: 'Inactive Day Orders', icon: 'i-heroicons-clipboard-document-list', to: '/reporting/day-orders/inactive' }
]
</script>
