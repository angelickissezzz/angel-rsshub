
import type { Route } from '@/types';

import { fetchItemDetail, formatItemDetail } from './util';

export const route: Route = {
    path: '/auction-item/:id',
    categories: ['shopping'],
    example: '/mercari/auction-item/m29260188085',
    parameters: {
        id: 'Mercari item ID',
    },
    features: {
        requireConfig: false,
        requirePuppeteer: false,
        antiCrawler: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: 'Individual Auction Watch',
    maintainers: ['angelickissezzz'],
    url: 'jp.mercari.com',
    handler,
};

async function handler(ctx) {
    const id = ctx.req.param('id');

    if (!/^m\d+$/.test(id)) {
        throw new Error('Invalid Mercari item ID');
    }

    const detail = await fetchItemDetail(
        id,
        'ITEM_TYPE_MERCARI'
    );

    if (!('data' in detail)) {
        throw new Error('Mercari item details unavailable');
    }

    const data = detail.data;
    const formatted = formatItemDetail(detail);

    const auctionData = JSON.stringify(data.auction ?? null)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');

    const availableFields = Object.keys(data).join(', ');

    return {
        title: `Mercari Auction Watch: ${data.name}`,
        link: `https://jp.mercari.com/item/${id}`,
        description: 'Individual Mercari auction monitoring',
        item: [
            {
                ...formatted,
                description:
                    (formatted.description ?? '') +
                    '<p>AUCTION_DATA: ' + auctionData + '</p>' +
                    '<p>ITEM_PRICE: ' + data.price + '</p>' +
                    '<p>ITEM_STATUS: ' + data.status + '</p>' +
                    '<p>AVAILABLE_FIELDS: ' + availableFields + '</p>',
            },
        ],
    };
}
