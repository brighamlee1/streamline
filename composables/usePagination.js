const PER_PAGE_OPTIONS = [25, 50, 100, 200];
const DEFAULT_PER_PAGE = 25;

export function usePagination(items, storageKey, defaultPerPage = DEFAULT_PER_PAGE) {
    const storedPerPage = useLocalStorage(storageKey, defaultPerPage);

    if (!PER_PAGE_OPTIONS.includes(Number(storedPerPage.value))) {
        storedPerPage.value = defaultPerPage;
    }

    const perPage = computed({
        get: () => {
            const value = Number(storedPerPage.value);
            return PER_PAGE_OPTIONS.includes(value) ? value : defaultPerPage;
        },
        set: (value) => {
            const next = Number(value);
            storedPerPage.value = PER_PAGE_OPTIONS.includes(next) ? next : defaultPerPage;
        }
    });

    const page = ref(1);
    const total = computed(() => items.value?.length ?? 0);
    const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage.value)));

    const pagedItems = computed(() => {
        const start = (page.value - 1) * perPage.value;
        return (items.value ?? []).slice(start, start + perPage.value);
    });

    const rangeStart = computed(() => (total.value === 0 ? 0 : (page.value - 1) * perPage.value + 1));
    const rangeEnd = computed(() => Math.min(page.value * perPage.value, total.value));

    watch(totalPages, (value) => {
        if (page.value > value) page.value = value;
    });

    watch(perPage, () => {
        page.value = 1;
    });

    const perPageOptions = PER_PAGE_OPTIONS.map((value) => ({ label: String(value), value }));

    return { page, perPage, perPageOptions, total, totalPages, pagedItems, rangeStart, rangeEnd };
}

export default usePagination;
