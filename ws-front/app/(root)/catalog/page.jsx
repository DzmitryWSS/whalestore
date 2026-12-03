import React, { Suspense } from 'react'
import { axiosClient } from '@/http/axios'
import CatalogClient from './CatalogClient'
import { pageMeta } from '@/lib/seo-server'
import { getStaticAcc } from '@/lib/static-acc'
import { staticWithout } from '@/lib/accessories-data'

const baseMeta = {
    title: 'Каталог техники Apple, Samsung и электроники в СПб | Whale Store',
    description: 'Смартфоны, планшеты, ноутбуки, наушники и аксессуары в Санкт-Петербурге: оригинал, гарантия 1 год, трейд-ин и рассрочка 0-0-36. Самовывоз сегодня.',
}

async function getCatalogData() {
    try {
        const [categoriesRes, brandsRes, productsRes, smartFilterRes, sectionsRes, statics] = await Promise.all([
            axiosClient.get('/category').catch(() => ({ data: [] })),
            axiosClient.get('/brand').catch(() => ({ data: [] })),
            axiosClient.get('/product/all/1/100000').catch(() => ({ data: { data: [] } })),
            axiosClient.get('/filtr/filter-data/smartfony').catch(() => ({ data: { model: [] } })),
            axiosClient.get('/sections/public').catch(() => ({ data: [] })), // tabs (subgroups) set in the admin
            getStaticAcc(), // ready-made accessories (trackers, styluses, glasses…): the same ones as on /accessories
        ]);

        const categories = categoriesRes.data || [];
        const sections = Array.isArray(sectionsRes.data) ? sectionsRes.data : [];
        const hiddenIds = new Set(categories.filter(c => c.hidden).map(c => c.id)); // a section hidden in the admin is hidden with its products
        const brands = brandsRes.data || [];
        const rawProducts = productsRes.data?.data || [];
        const officialModels = smartFilterRes.data?.model || [];

        const catMap = new Map(categories.map(c => [c.id, c]));
        const brandMap = new Map(brands.map(b => [b.id, b]));

        // everything passed to the client component is serialized into the HTML (~1.9 MB): the long texts and dates are not used by the catalog cards
        const lean = ({ description, createdAt, updatedAt, variants, ...rest }) => ({
            ...rest,
            variants: (variants || []).map(({ description: d, createdAt: c, updatedAt: u, ...v }) => v),
        })
        const products = rawProducts.filter(p => !hiddenIds.has(p.categoryId)).map(lean).map(p => ({
            ...p,
            category: catMap.get(p.categoryId) || p.category || null,
            brand: brandMap.get(p.brandId) || p.brand || null,
        }));

        // ready-made accessories belong to the «Аксессуары» section; skipped when the admin hid it
        const accCat = categories.find(c => c.slug === 'aksessuary')
        const accProducts = products.filter(p => p.category?.slug === 'aksessuary')
        const extra = accCat?.hidden ? [] : staticWithout(accProducts, statics).map(s => ({ ...s, category: accCat || s.category, categoryId: accCat?.id ?? s.categoryId }))
        products.push(...extra)

        return {
            categories,
            sections,
            brands,
            products,
            officialModels,
        };
    } catch (e) {
        console.error('Failed to load catalog data:', e);
        return { categories: [], sections: [], brands: [], products: [], officialModels: [] };
    }
}

export default async function CatalogPage({ searchParams }) {
    const sp = await searchParams;
    const { categories, sections, brands, products, officialModels } = await getCatalogData();

    return (
        <Suspense fallback={
            <div className="w-full min-h-[60vh] flex items-center justify-center">
                <div style={{ color: 'var(--muted)', fontSize: '15px' }}>Загрузка каталога...</div>
            </div>
        }>
            <CatalogClient
                initialProducts={products}
                categories={categories}
                sections={sections}
                brands={brands}
                officialModels={officialModels}
                searchParams={sp || {}}
            />
        </Suspense>
    );
}

// the admin «SEO» → «Страницы» wins over the template above
export const generateMetadata = () => pageMeta('catalog', baseMeta, '/catalog')
