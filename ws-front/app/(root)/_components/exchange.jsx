"use client"
import Link from 'next/link'
import React from 'react'

const Exchange = () => {
    return (
        <Link href="/tradein" className="ti-banner">
            <div className="ti-copy">
                <h2>Обменяйте старый смартфон<br/>на новый — с выгодой</h2>
                <p>Доплата минимальная. Оценим ваше устройство за 5 минут и вычтем его стоимость из цены нового.</p>
                <div className="btn btn-accent" style={{width: 'fit-content', marginTop: 'auto'}}>Оценить устройство</div>
            </div>
            <div className="ti-phones">
                <div className="ph-old" style={{backgroundImage: 'url(/images/ex3.svg)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', width: '200px', height: '350px'}}></div>
                <div className="ph-new" style={{backgroundImage: 'url(/images/ex1.svg)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', width: '200px', height: '350px'}}></div>
            </div>
        </Link>
    )
}

export default Exchange