// // /app/api/product/search/[query]/route.js
// import { PrismaClient } from '@prisma/client';
// import { NextResponse } from 'next/server';

// const prisma = new PrismaClient();

// // Ruscha harflarni lotinchaga o‘girish uchun oddiy funksiya
// function transliterate(text) {
//   const map = {
//     'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
//     'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
//     'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
//     'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
//     'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
//   };
//   return text.toLowerCase().split('').map(ch => map[ch] || ch).join('');
// }

// export async function GET(req, { params }) {
//   const { query } = params;
//   if (!query || query.length < 3) {
//     return NextResponse.json([]);
//   }

//   const latinQuery = transliterate(query);
//   // Ikkala variantda ham qidirish: asl query va transliteratsiya
//   const products = await prisma.product.findMany({
//     where: {
//       OR: [
//         { title: { contains: query, mode: 'insensitive' } },
//         { title: { contains: latinQuery, mode: 'insensitive' } },
//         // Qo‘shimcha: slug yoki boshqa maydonlar
//         { slug: { contains: query, mode: 'insensitive' } },
//         { slug: { contains: latinQuery, mode: 'insensitive' } },
//       ]
//     },
//     include: {
//       variants: {
//         include: { images: true, memory: true, color: true }
//       }
//     },
//     take: 10 // cheklash
//   });

//   return NextResponse.json(products);
// }