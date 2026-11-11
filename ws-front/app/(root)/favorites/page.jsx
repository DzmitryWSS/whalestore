"use client"
import React from 'react'
import Link from 'next/link'
import FavoritesList from '@/components/shared/favorites-list'

const FavoritesPage = () => (
    <>
        <section className="page-head">
            <div className="wrap">
                <div className="crumbs">
                    <Link href="/">Главная</Link>
                    <span>/</span>
                    <span>Избранное</span>
                </div>
                <h1>Избранное</h1>
            </div>
        </section>

        <div className="wrap page-body">
            <FavoritesList />
        </div>
    </>
)

export default FavoritesPage
