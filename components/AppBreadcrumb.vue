<template>
    <UBreadcrumb :links="links" :ui="{ active: 'text-red-600 dark:text-red-500', inactive: 'hover:text-gray-700 dark:hover:text-gray-200' }" />
</template>

<script setup>
defineProps({
    links: {
        type: Array,
        required: true
    }
});
</script>
