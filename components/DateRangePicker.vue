<template>
    <VCalendarDatePicker v-model.range="range" mode="date" :columns="2" v-bind="attrs" />
</template>

<script setup>
import { DatePicker as VCalendarDatePicker } from 'v-calendar';
import 'v-calendar/dist/style.css';

const props = defineProps({
    modelValue: {
        type: Object,
        default: () => ({ start: null, end: null })
    }
});

const emit = defineEmits(['update:model-value']);

const range = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:model-value', value)
});

const attrs = {
    transparent: true,
    borderless: true,
    color: 'red',
    'is-dark': { selector: 'html', darkClass: 'dark' },
    'first-day-of-week': 2
};
</script>
