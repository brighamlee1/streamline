import prisma from '@/utils/prisma';
import { H3Event } from 'h3';
import dayjs from 'dayjs';

const dateFields = ['date', 'createdAt', 'deliveryDateRequested', 'shipmentDate'];
const deliveredStatuses = ['Delivered', 'Pricing Completed (If applicable)'];
const sortableFields = ['date', 'createdAt', 'deliveryDateRequested', 'shipmentDate', 'status', 'total', 'remarks'];
const nullableSortFields = ['date', 'deliveryDateRequested', 'shipmentDate', 'total', 'remarks'];

function buildOrderBy(query: Record<string, any>) {
    const sortBy = String(query.sortBy ?? 'createdAt');
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    if (sortBy === 'job.name') return { job: { name: sortOrder } };
    if (!sortableFields.includes(sortBy)) return { createdAt: 'desc' };

    if (nullableSortFields.includes(sortBy)) return { [sortBy]: { sort: sortOrder, nulls: 'last' } } as any;

    return { [sortBy]: sortOrder } as any;
}

function buildDateFilter(query: Record<string, any>) {
    const from = query.dateFrom ? dayjs(String(query.dateFrom)) : null;
    const to = query.dateTo ? dayjs(String(query.dateTo)) : null;

    const gte = from?.isValid() ? from.startOf('day').toDate() : undefined;
    const lte = to?.isValid() ? to.endOf('day').toDate() : undefined;

    if (!gte && !lte) return undefined;

    const range = {
        ...(gte && { gte }),
        ...(lte && { lte })
    };
    const dateField = dateFields.includes(String(query.dateField)) ? String(query.dateField) : 'date';

    // Date Issued falls back to the created date when no issue date is set
    if (dateField === 'date') {
        return {
            OR: [{ date: range }, { date: null, createdAt: range }]
        };
    }

    return { [dateField]: range };
}

// const inProgressStatuses = ['Pending', 'Filled', 'Order Checked'];

// function parseStringToArray(string: string): undefined | string[] {
//     if (!string) return undefined;
//     const trimmedArray: any[] = [];
//     const productArray: string[] = string.split(',');
//
//     for (const item of productArray) {
//         const trimmedItem = item.trim();
//         trimmedArray.push(trimmedItem);
//     }
//
//     return trimmedArray;
// }

async function getAllDayOrders(event: H3Event) {
    const query = getQuery(event);
    const dateFilter = buildDateFilter(query);
    const andFilters: any[] = [];

    if (query.status) andFilters.push({ status: String(query.status) });

    // Active day orders are not delivered yet; delivered day orders are inactive
    if (query.active === 'true') andFilters.push({ status: { notIn: deliveredStatuses } });
    if (query.active === 'false') andFilters.push({ status: { in: deliveredStatuses } });

    // Fitter view: complete=true is strictly Delivered, complete=false is everything not delivered
    if (query.complete === 'true') andFilters.push({ status: 'Delivered' });
    if (query.complete === 'false') andFilters.push({ status: { notIn: deliveredStatuses } });

    if (dateFilter) andFilters.push(dateFilter);

    // get all day orders
    const dayOrders = await prisma.dayOrder.findMany({
        where: {
            ...(query.fitter && { fitterId: Number(query.fitter) }),
            ...(query.job && { jobId: Number(query.job) }),
            ...(andFilters.length > 0 && { AND: andFilters })
        },
        include: { items: true, job: true },
        orderBy: buildOrderBy(query)
    });
    return dayOrders;
}

export default defineEventHandler((event: H3Event) => {
    return getAllDayOrders(event);
});
