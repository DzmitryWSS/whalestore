"use client"
import { useState } from 'react'
import './main.css'
import { useStickyBy } from '../store/sticky'

const StickBtn = () => {
    const [isOpen, setIsOpen] = useState(false)

    const { isOpen: isOpenSticky } = useStickyBy()
    return isOpenSticky && (

        <div style={{ zIndex: 999999999999999, position: 'fixed' }}>
            <div onClick={() => setIsOpen(prev => !prev)} id="leadsender_widget_messengers" className="wrapper leadsender_widget_showed" style={{ borderWidth: 2, zIndex: 10000, bottom: 30, right: 20, width: 50, height: 50 }}><div style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>

                {!isOpen ? (<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 48 48" fill="none">	<path fill="#fff" stroke="#fff" strokeMiterlimit="10" strokeWidth=".25" d="m40.9 33.4-2.2-6.5c1.2-2.1 1.8-4.4 1.8-6.7 0-7.5-6.1-13.7-13.7-13.7-5.3 0-10.2 3.1-12.4 8-4.2 2.3-7 6.8-7 11.9 0 2.4.6 4.7 1.8 6.7L7 39.8c0 .2 0 .4.2.5.1.1.3.2.4.2h.1l7.2-1.9c1.9 1 4 1.5 6.2 1.5 5.4 0 10-3.1 12.2-7.6l6.9 1.8h.1c.3 0 .6-.3.6-.6.1-.1.1-.2 0-.3Zm-19.8 5.5c-1.5 0-2.9-.3-4.3-.8-1-.4-1.3-.6-1.5-.7 0 0-.2-.1-.5 0l-6.4 1.7 2-5.9c.1-.2 0-.3-.1-.5-1.1-1.9-1.8-4.1-1.8-6.4 0-4.9 2.8-9.2 6.9-11.2.1 0 .1-.1.2-.1.1-.1.2-.1.4-.2.1 0 .2-.1.3-.1.1 0 .2-.1.3-.1.2-.1.3-.1.5-.2.1 0 .1 0 .2-.1.2-.1.5-.1.7-.2.2-.1.4-.1.7-.1h.1c.2 0 .4-.1.6-.1h.2c.2 0 .4 0 .5-.1h.9c6.9 0 12.5 5.6 12.5 12.5v2c0 .1 0 .2-.1.4 0 .1 0 .2-.1.3 0 .1-.1.2-.1.3 0 .1 0 .2-.1.3 0 .1-.1.2-.1.3 0 .1-.1.2-.1.3 0 .1-.1.2-.1.3 0 .1-.1.2-.1.4 0 .1-.1.2-.1.2 0 .1-.1.2-.1.4-1.9 4.3-6.3 7.4-11.4 7.4Zm12.7-7.5c.2-.4.3-.8.4-1.1 0-.1 0-.1.1-.2.1-.4.2-.7.3-1.1v-.2c.1-.4.1-.7.2-1.1v-.1c0-.4.1-.8.1-1.2 0-7.5-6.1-13.7-13.7-13.7-.4 0-.8 0-1.2.1h-.1c-.4 0-.8.1-1.2.2h-.1c-.4.1-.8.2-1.1.3h-.1c-.4.1-.7.2-1 .3h-.1c2.3-3.7 6.3-6 10.7-6 6.9 0 12.5 5.6 12.5 12.5 0 2.2-.6 4.5-1.8 6.4-.1.1-.1.3-.1.5l2 5.9-5.8-1.5Z"></path> <path fill="#fff" d="M17 30.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM21.5 30.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM26 30.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path> <path fill="#fff" stroke="#fff" strokeMiterlimit="10" strokeWidth=".1" d="M30.6 22c-1.8-3.2-5.1-5.5-8.7-5.9-.3 0-.6.2-.6.5s.2.6.5.6c3.3.4 6.3 2.4 7.9 5.3.1.2.3.3.5.3.1 0 .2 0 .3-.1.1 0 .2-.4.1-.7Z"></path> </svg>) : (
                    <svg width={19} height={19} viewBox="0 0 19 19" fill="#ffffff" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M9.33274 11.3695L2.46267 18.2395C1.89896 18.8032 0.98461 18.8057 0.42219 18.2433C-0.144151 17.677 -0.138549 16.7673 0.42597 16.2028L7.29603 9.33276L0.42597 2.46267C-0.137747 1.89896 -0.14023 0.984599 0.42219 0.422179C0.988531 -0.144162 1.89816 -0.138538 2.46267 0.425981L9.33274 7.29605L16.2028 0.425981C16.7666 -0.137736 17.6809 -0.140241 18.2433 0.422179C18.8097 0.98852 18.8041 1.89816 18.2395 2.46267L11.3694 9.33276L18.2395 16.2028C18.8033 16.7665 18.8057 17.6809 18.2433 18.2433C17.677 18.8097 16.7674 18.804 16.2028 18.2395L9.33274 11.3695Z" />/svg&gt;</svg>
                )}
            </div>
            </div>
            {
                isOpen && (
                    <div className='transition-all duration-300 bobble'>
                        <div id="leadsender_widget_whatsapp" className="leadsender_messenger wrapper bobble" style={{ transition: '0.3s ease-in-out', borderWidth: 2, bottom: 30, right: 20, width: 50, height: 50, opacity: 1, transform: 'translate(0px, -60px)' }}>
                            <a href="https://www.avito.ru/brands/i239533097?src=sharing" target='_blank' style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>
                                <svg width={20} height={20} viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.5945 8.5499C12.4309 8.5499 13.9195 7.06125 13.9195 5.2249C13.9195 3.38856 12.4309 1.8999 10.5945 1.8999C8.75818 1.8999 7.26953 3.38856 7.26953 5.2249C7.26953 7.06125 8.75818 8.5499 10.5945 8.5499Z" fill="#fff" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                    <path d="M22.2448 14.47C26.2405 14.47 29.4798 11.2308 29.4798 7.235C29.4798 3.23922 26.2405 0 22.2448 0C18.249 0 15.0098 3.23922 15.0098 7.235C15.0098 11.2308 18.249 14.47 22.2448 14.47Z" fill="#fff" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                    <path d="M8.9 27.5002C13.8153 27.5002 17.8 23.5155 17.8 18.6002C17.8 13.6849 13.8153 9.7002 8.9 9.7002C3.98467 9.7002 0 13.6849 0 18.6002C0 23.5155 3.98467 27.5002 8.9 27.5002Z" fill="#fff" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                    <path d="M24.3242 26.3799C27.2927 26.3799 29.6992 23.9734 29.6992 21.0049C29.6992 18.0364 27.2927 15.6299 24.3242 15.6299C21.3557 15.6299 18.9492 18.0364 18.9492 21.0049C18.9492 23.9734 21.3557 26.3799 24.3242 26.3799Z" fill="#fff" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                </svg>

                            </a>
                        </div>
                        <div id="leadsender_widget_telegram" className="leadsender_messenger wrapper bobble" style={{ transition: '0.3s ease-in-out', borderWidth: 2, bottom: 30, right: 20, width: 50, height: 50, opacity: 1, transform: 'translate(0px, -120px)' }}>
                            <a href="https://t.me/Whale_Store_manager" target="_blank" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12ZM12.43 8.85893C11.2628 9.3444 8.93014 10.3492 5.43189 11.8733C4.86383 12.0992 4.56626 12.3202 4.53917 12.5363C4.49339 12.9015 4.95071 13.0453 5.57347 13.2411C5.65818 13.2678 5.74595 13.2954 5.83594 13.3246C6.44864 13.5238 7.27283 13.7568 7.70129 13.766C8.08994 13.7744 8.52373 13.6142 9.00264 13.2853C12.2712 11.079 13.9584 9.96381 14.0643 9.93977C14.139 9.92281 14.2426 9.90148 14.3128 9.96385C14.3829 10.0262 14.376 10.1443 14.3686 10.176C14.3233 10.3691 12.5281 12.0381 11.5991 12.9018C11.3095 13.171 11.1041 13.362 11.0621 13.4056C10.968 13.5033 10.8721 13.5958 10.78 13.6846C10.2108 14.2333 9.78391 14.6448 10.8036 15.3168C11.2936 15.6397 11.6858 15.9067 12.077 16.1731C12.5042 16.4641 12.9303 16.7543 13.4816 17.1157C13.6221 17.2077 13.7562 17.3034 13.8869 17.3965C14.3841 17.751 14.8307 18.0694 15.3826 18.0186C15.7032 17.9891 16.0345 17.6876 16.2027 16.7884C16.6002 14.6631 17.3816 10.0585 17.5622 8.16097C17.578 7.99473 17.5581 7.78197 17.5422 7.68857C17.5262 7.59518 17.4928 7.46211 17.3714 7.3636C17.2276 7.24694 17.0056 7.22234 16.9064 7.22408C16.455 7.23203 15.7626 7.47282 12.43 8.85893Z" fill="white" />
                                </svg>

                            </a>
                        </div>
                        <div id="leadsender_widget_vk" className="leadsender_messenger wrapper bobble" style={{ transition: '0.3s ease-in-out', borderWidth: 2, bottom: 30, right: 20, width: 50, height: 50, opacity: 1, transform: 'translate(0px, -180px)' }}>
                            <a href="https://vk.com/whalestoreru" target="_blank" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>

                                <svg width={20} height={20} viewBox="0 0 30 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M16.3398 20C6.08991 20 0.243612 12.4925 0 0H5.1343C5.30295 9.16915 9.088 13.053 12.0861 13.8538V0H16.9207V7.90784C19.8814 7.56752 22.9915 3.96396 24.0409 0H28.8755C28.0698 4.8849 24.6969 8.48846 22.2984 9.96992C24.6969 11.1711 28.5384 14.3143 30 20H24.6782C23.5351 16.1962 20.6871 13.2532 16.9207 12.8528V20H16.3398Z" fill="#fff" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                </svg>

                            </a>
                        </div>
                    </div>
                )
            }
        </div>

    )
}

export default StickBtn