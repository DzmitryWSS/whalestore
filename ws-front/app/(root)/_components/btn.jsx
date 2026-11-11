"use client"
import { styles } from '@/components/helpers/helpers'
import CustomImage from '@/components/shared/image'
import Link from 'next/link'

export const PhoneBtn = () => {

    const handlePhone = () => {
        if (typeof window !== 'undefined')
            window.location.href = 'tel:+79675368903'
    }
    return (
        <div onClick={handlePhone} className={`w-full h-[60px] bg-white rounded-[15px] group flex items-center xl:px-2 hover:bg-[#106FFF] transition-all duration-200 ease-in ${styles.active} overflow-visible`}>
            <div>
                <svg width={66} height={66} className='xl:block hidden' viewBox="0 0 66 66" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g filter="url(#filter0_f_74_2711)">
                        <circle cx="32.5714" cy="32.5714" r="8.57143" fill="white" className='group-hover:fill-[#FF0B66] fill-[#FF0B66]' />
                    </g>
                    <foreignObject x="17.4287" y="17.4282" width="25.1431" height="29.1431"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_74_2711_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_74_2711)" data-figma-bg-blur-radius={4}>
                        <circle cx="30.0001" cy="29.9997" r="8.57143" fill="#FF0B66" className='group-hover:fill-[#FF0B66]' />
                    </g>
                    <foreignObject x="13.1431" y="16.5713" width={32} height={36}><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_1_74_2711_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter2_d_74_2711)" data-figma-bg-blur-radius={4}>
                        <path d="M41.1291 38.7008C40.9151 40.3269 40.1165 41.8194 38.8825 42.8997C37.6485 43.98 36.0635 44.5742 34.4234 44.5713C24.8952 44.5713 17.1431 36.8192 17.1431 27.2911C17.1401 25.651 17.7343 24.066 18.8146 22.832C19.8949 21.598 21.3875 20.7994 23.0136 20.5854C23.4248 20.5352 23.8412 20.6194 24.2006 20.8253C24.5601 21.0311 24.8433 21.3478 25.008 21.7279L27.5395 27.3792C27.5414 27.3836 27.5425 27.3884 27.5425 27.3932C27.5425 27.3979 27.5434 27.4025 27.5453 27.4068C27.6693 27.696 27.7204 28.0113 27.694 28.3249C27.6675 28.6409 27.563 28.9454 27.3901 29.2111C27.3685 29.2435 27.3457 29.2735 27.3217 29.3035L25.034 32.0153C24.9059 32.1671 24.8785 32.3807 24.9739 32.5549C25.8712 34.1931 27.5334 35.8403 29.1924 36.7371C29.3671 36.8315 29.5806 36.8032 29.7319 36.6745L32.4037 34.4012C32.4324 34.3771 32.4625 34.3546 32.4937 34.334C32.7593 34.1569 33.0648 34.0487 33.3827 34.0194C33.7005 33.9901 34.0207 34.0405 34.3142 34.166L34.3298 34.1732L39.9831 36.7064C40.3638 36.8705 40.6812 37.1535 40.8878 37.513C41.0944 37.8725 41.179 38.2892 41.1291 38.7008Z" fill="url(#paint0_linear_74_2711)" shapeRendering="crispEdges" />
                        <path d="M17.6431 27.29C17.6404 25.7715 18.1907 24.3037 19.1909 23.1611C20.1899 22.0201 21.5695 21.2803 23.0728 21.0811L23.0737 21.082C23.3777 21.0449 23.6859 21.1067 23.9517 21.2588C24.2175 21.4111 24.4275 21.6457 24.5493 21.9268L24.5513 21.9326L27.0679 27.5498L27.0854 27.6045C27.1771 27.8183 27.2153 28.0514 27.1958 28.2832C27.1763 28.5149 27.1001 28.7382 26.9741 28.9336L26.9312 28.9912L24.6519 31.6934C24.3992 31.9931 24.335 32.4286 24.5356 32.7949C25.4798 34.5186 27.2119 36.2347 28.9546 37.1768C29.3216 37.3752 29.7573 37.3099 30.0562 37.0557L32.7271 34.7812C32.7403 34.7702 32.7547 34.7605 32.769 34.751L32.771 34.75C32.9673 34.6191 33.1933 34.5393 33.4282 34.5176C33.6633 34.4959 33.9006 34.5331 34.1177 34.626V34.625L34.1206 34.627L34.1255 34.6299L39.7788 37.1631L39.7847 37.166C40.0662 37.2874 40.3018 37.4959 40.4546 37.7617C40.6074 38.0276 40.6693 38.3362 40.6323 38.6406C40.4332 40.1442 39.6945 41.5243 38.5532 42.5234C37.4106 43.5237 35.9429 44.074 34.4243 44.0713H34.4233C25.1713 44.0713 17.6431 36.5429 17.6431 27.291V27.29Z" stroke="url(#paint1_linear_74_2711)" shapeRendering="crispEdges" />
                    </g>
                    <defs>
                        <filter id="filter0_f_74_2711" x={0} y={0} width="65.1431" height="65.1431" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                            <feGaussianBlur stdDeviation={12} result="effect1_foregroundBlur_74_2711" />
                        </filter>
                        <filter id="filter1_d_74_2711" x="17.4287" y="17.4282" width="25.1431" height="29.1431" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2711" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2711" result="shape" />
                        </filter>
                        <clipPath id="bgblur_0_74_2711_clip_path" transform="translate(-17.4287 -17.4282)"><circle cx="30.0001" cy="29.9997" r="8.57143" />
                        </clipPath><filter id="filter2_d_74_2711" x="13.1431" y="16.5713" width={32} height={36} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2711" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2711" result="shape" />
                        </filter>
                        <clipPath id="bgblur_1_74_2711_clip_path" transform="translate(-13.1431 -16.5713)"><path d="M41.1291 38.7008C40.9151 40.3269 40.1165 41.8194 38.8825 42.8997C37.6485 43.98 36.0635 44.5742 34.4234 44.5713C24.8952 44.5713 17.1431 36.8192 17.1431 27.2911C17.1401 25.651 17.7343 24.066 18.8146 22.832C19.8949 21.598 21.3875 20.7994 23.0136 20.5854C23.4248 20.5352 23.8412 20.6194 24.2006 20.8253C24.5601 21.0311 24.8433 21.3478 25.008 21.7279L27.5395 27.3792C27.5414 27.3836 27.5425 27.3884 27.5425 27.3932C27.5425 27.3979 27.5434 27.4025 27.5453 27.4068C27.6693 27.696 27.7204 28.0113 27.694 28.3249C27.6675 28.6409 27.563 28.9454 27.3901 29.2111C27.3685 29.2435 27.3457 29.2735 27.3217 29.3035L25.034 32.0153C24.9059 32.1671 24.8785 32.3807 24.9739 32.5549C25.8712 34.1931 27.5334 35.8403 29.1924 36.7371C29.3671 36.8315 29.5806 36.8032 29.7319 36.6745L32.4037 34.4012C32.4324 34.3771 32.4625 34.3546 32.4937 34.334C32.7593 34.1569 33.0648 34.0487 33.3827 34.0194C33.7005 33.9901 34.0207 34.0405 34.3142 34.166L34.3298 34.1732L39.9831 36.7064C40.3638 36.8705 40.6812 37.1535 40.8878 37.513C41.0944 37.8725 41.179 38.2892 41.1291 38.7008Z" />
                        </clipPath><linearGradient id="paint0_linear_74_2711" x1="13.5431" y1="46.9713" x2="41.1431" y2="20.5713" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity="0.2" />
                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                        </linearGradient>
                        <linearGradient id="paint1_linear_74_2711" x1="38.7431" y1="46.9713" x2="17.1431" y2="21.1713" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity={0} />
                            <stop offset={1} stopColor="white" />
                        </linearGradient>
                    </defs>
                </svg>
                <div className='w-16 h-16 relative xl:hidden'>
                    <CustomImage image='/images/Group 199.svg' title='tg' fill />
                </div>
            </div>
            <p className='text-[16px] w-full leading-[100%] text-[#26486C] group-hover:text-white transition-all duration-300 ease-in'>+7 (967) 536-89-03</p>
        </div>
    )
}

export const EmailBtn = () => {
    return (
        <Link href='mailto:whalestorespb@yandex.ru' target='_blank' className={`w-full h-[60px] bg-white rounded-[15px] group flex items-center md:justify-start hover:bg-[#106FFF] transition-all duration-200 ease-in ${styles.active}`}>
            <div>
                <svg width={100} height={98} className='relative left-[-9px] xl:flex hidden' viewBox="0 0 100 98" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <foreignObject x="40.1782" y="39.6387" width="25.1436" height="25.7139"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_74_2728_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter0_d_74_2728)" data-figma-bg-blur-radius={4}>
                        <path d="M58.7505 43.6387C59.4324 43.6387 60.0867 43.9094 60.5688 44.3916C61.051 44.8738 61.3217 45.528 61.3218 46.21V54.7812C61.3218 55.4631 61.0509 56.1174 60.5688 56.5996C60.0867 57.0818 59.4324 57.3525 58.7505 57.3525H46.7505C46.0685 57.3525 45.4144 57.0818 44.9321 56.5996C44.4499 56.1174 44.1782 55.4632 44.1782 54.7812V46.21C44.1783 45.528 44.4499 44.8738 44.9321 44.3916C45.4143 43.9095 46.0686 43.6387 46.7505 43.6387H58.7505Z" fill="#FF0B66" className='group-hover:fill-[#FF0B66]' />
                    </g>
                    <g filter="url(#filter1_f_74_2728)">
                        <path d="M53.9697 44C54.4362 44 54.884 44.1849 55.2139 44.5146C55.5437 44.8445 55.7294 45.2923 55.7295 45.7588V51.624C55.7295 52.0906 55.5438 52.5382 55.2139 52.8682C54.8839 53.198 54.4362 53.3838 53.9697 53.3838H45.7598C45.2932 53.3838 44.8456 53.198 44.5156 52.8682C44.1857 52.5382 44 52.0906 44 51.624V45.7588C44.0001 45.2923 44.1858 44.8445 44.5156 44.5146C44.8455 44.1849 45.2933 44 45.7598 44H53.9697Z" fill="#26486C" />
                    </g>
                    <foreignObject x="33.3223" y="43.6089" width="25.1431" height="25.7144"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_1_74_2728_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter2_d_74_2728)" data-figma-bg-blur-radius={4}>
                        <path fillRule="evenodd" clipRule="evenodd" d="M39.8937 61.3233C39.2117 61.3233 38.5577 61.0524 38.0754 60.5701C37.5932 60.0879 37.3223 59.4338 37.3223 58.7518V50.1803C37.3223 49.4983 37.5932 48.8443 38.0754 48.362C38.5577 47.8798 39.2117 47.6089 39.8937 47.6089H51.8938C52.5758 47.6089 53.2299 47.8798 53.7121 48.362C54.1944 48.8443 54.4653 49.4983 54.4653 50.1803V58.7518C54.4653 59.4338 54.1944 60.0879 53.7121 60.5701C53.2299 61.0524 52.5758 61.3233 51.8938 61.3233H39.8937ZM42.1437 51.2261C42.0564 51.1515 41.955 51.0952 41.8455 51.0606C41.7361 51.026 41.6208 51.0138 41.5065 51.0246C41.3922 51.0354 41.2812 51.069 41.1801 51.1235C41.0791 51.1781 40.99 51.2523 40.9182 51.3419C40.8464 51.4315 40.7934 51.5346 40.7622 51.6451C40.731 51.7556 40.7224 51.8713 40.7367 51.9852C40.7511 52.0991 40.7882 52.209 40.8458 52.3083C40.9035 52.4076 40.9805 52.4943 41.0723 52.5632L44.2866 55.1355C44.7427 55.5007 45.3095 55.6996 45.8938 55.6996C46.478 55.6996 47.0449 55.5007 47.5009 55.1355L50.7152 52.5641C50.8032 52.4937 50.8764 52.4067 50.9307 52.3081C50.9849 52.2095 51.0193 52.1011 51.0317 51.9892C51.0441 51.8773 51.0344 51.764 51.003 51.6559C50.9717 51.5477 50.9193 51.4468 50.849 51.3589C50.7786 51.271 50.6916 51.1978 50.593 51.1435C50.4944 51.0892 50.386 51.0549 50.2741 51.0425C50.1622 51.0301 50.0489 51.0398 49.9408 51.0712C49.8326 51.1025 49.7317 51.1549 49.6438 51.2252L46.4295 53.7967C46.2775 53.9184 46.0885 53.9847 45.8938 53.9847C45.699 53.9847 45.5101 53.9184 45.3581 53.7967L42.1437 51.2261Z" fill="url(#paint0_linear_74_2728)" shapeRendering="crispEdges" />
                        <path d="M39.8936 48.1089H51.8936C52.4428 48.1089 52.9699 48.327 53.3584 48.7153C53.7468 49.1038 53.9648 49.6309 53.9648 50.1802V58.7515C53.9648 59.3008 53.7468 59.8278 53.3584 60.2163C52.9699 60.6048 52.4429 60.8237 51.8936 60.8237H39.8936C39.3442 60.8237 38.8171 60.6047 38.4287 60.2163C38.0404 59.8279 37.8223 59.3007 37.8223 58.7515V50.1802C37.8223 49.6309 38.0403 49.1038 38.4287 48.7153C38.8171 48.3269 39.3442 48.1089 39.8936 48.1089ZM41.459 50.5269C41.2781 50.544 41.1023 50.5969 40.9424 50.6831C40.7826 50.7693 40.6419 50.8872 40.5283 51.0288C40.4147 51.1706 40.3306 51.3344 40.2812 51.5093C40.2319 51.6841 40.2176 51.8671 40.2402 52.0474C40.263 52.2276 40.3219 52.4019 40.4131 52.5591C40.5017 52.7117 40.62 52.8451 40.7598 52.9526V52.9536L43.9736 55.5249V55.5259C44.5183 55.962 45.1958 56.1997 45.8936 56.1997C46.5042 56.1997 47.0994 56.0179 47.6035 55.6802L47.8135 55.5259L51.0273 52.9546C51.1665 52.8432 51.2832 52.7055 51.3691 52.5493C51.455 52.3932 51.5087 52.2215 51.5283 52.0444C51.548 51.8674 51.5329 51.6882 51.4834 51.5171C51.4338 51.3459 51.3506 51.1856 51.2393 51.0464C51.1279 50.9073 50.9901 50.7915 50.834 50.7056C50.6778 50.6196 50.5062 50.5651 50.3291 50.5454C50.152 50.5258 49.9729 50.5417 49.8018 50.5913C49.6306 50.6409 49.4702 50.7231 49.3311 50.8345L46.1172 53.4058V53.4067C46.0539 53.4574 45.9747 53.4849 45.8936 53.4849C45.8127 53.4848 45.7341 53.4572 45.6709 53.4067L45.6699 53.4058L42.4551 50.8354C42.3198 50.7228 42.1641 50.6366 41.9961 50.5835C41.8228 50.5288 41.6399 50.5098 41.459 50.5269Z" stroke="url(#paint1_linear_74_2728)" shapeRendering="crispEdges" />
                    </g>
                    <defs>
                        <filter id="filter0_d_74_2728" x="40.1782" y="39.6387" width="25.1436" height="25.7139" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2728" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2728" result="shape" />
                        </filter>
                        <clipPath id="bgblur_0_74_2728_clip_path" transform="translate(-40.1782 -39.6387)"><path d="M58.7505 43.6387C59.4324 43.6387 60.0867 43.9094 60.5688 44.3916C61.051 44.8738 61.3217 45.528 61.3218 46.21V54.7812C61.3218 55.4631 61.0509 56.1174 60.5688 56.5996C60.0867 57.0818 59.4324 57.3525 58.7505 57.3525H46.7505C46.0685 57.3525 45.4144 57.0818 44.9321 56.5996C44.4499 56.1174 44.1782 55.4632 44.1782 54.7812V46.21C44.1783 45.528 44.4499 44.8738 44.9321 44.3916C45.4143 43.9095 46.0686 43.6387 46.7505 43.6387H58.7505Z" />
                        </clipPath><filter id="filter1_f_74_2728" x={0} y={0} width="99.7295" height="97.3838" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                            <feGaussianBlur stdDeviation={22} result="effect1_foregroundBlur_74_2728" />
                        </filter>
                        <filter id="filter2_d_74_2728" x="33.3223" y="43.6089" width="25.1431" height="25.7144" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2728" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2728" result="shape" />
                        </filter>
                        <clipPath id="bgblur_1_74_2728_clip_path" transform="translate(-33.3223 -43.6089)"><path fillRule="evenodd" clipRule="evenodd" d="M39.8937 61.3233C39.2117 61.3233 38.5577 61.0524 38.0754 60.5701C37.5932 60.0879 37.3223 59.4338 37.3223 58.7518V50.1803C37.3223 49.4983 37.5932 48.8443 38.0754 48.362C38.5577 47.8798 39.2117 47.6089 39.8937 47.6089H51.8938C52.5758 47.6089 53.2299 47.8798 53.7121 48.362C54.1944 48.8443 54.4653 49.4983 54.4653 50.1803V58.7518C54.4653 59.4338 54.1944 60.0879 53.7121 60.5701C53.2299 61.0524 52.5758 61.3233 51.8938 61.3233H39.8937ZM42.1437 51.2261C42.0564 51.1515 41.955 51.0952 41.8455 51.0606C41.7361 51.026 41.6208 51.0138 41.5065 51.0246C41.3922 51.0354 41.2812 51.069 41.1801 51.1235C41.0791 51.1781 40.99 51.2523 40.9182 51.3419C40.8464 51.4315 40.7934 51.5346 40.7622 51.6451C40.731 51.7556 40.7224 51.8713 40.7367 51.9852C40.7511 52.0991 40.7882 52.209 40.8458 52.3083C40.9035 52.4076 40.9805 52.4943 41.0723 52.5632L44.2866 55.1355C44.7427 55.5007 45.3095 55.6996 45.8938 55.6996C46.478 55.6996 47.0449 55.5007 47.5009 55.1355L50.7152 52.5641C50.8032 52.4937 50.8764 52.4067 50.9307 52.3081C50.9849 52.2095 51.0193 52.1011 51.0317 51.9892C51.0441 51.8773 51.0344 51.764 51.003 51.6559C50.9717 51.5477 50.9193 51.4468 50.849 51.3589C50.7786 51.271 50.6916 51.1978 50.593 51.1435C50.4944 51.0892 50.386 51.0549 50.2741 51.0425C50.1622 51.0301 50.0489 51.0398 49.9408 51.0712C49.8326 51.1025 49.7317 51.1549 49.6438 51.2252L46.4295 53.7967C46.2775 53.9184 46.0885 53.9847 45.8938 53.9847C45.699 53.9847 45.5101 53.9184 45.3581 53.7967L42.1437 51.2261Z" />
                        </clipPath><linearGradient id="paint0_linear_74_2728" x1="34.7508" y1="62.6947" x2="50.2892" y2="44.1162" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity="0.2" />
                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                        </linearGradient>
                        <linearGradient id="paint1_linear_74_2728" x1="52.751" y1="62.6947" x2="41.1566" y2="45.3836" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity={0} />
                            <stop offset={1} stopColor="white" />
                        </linearGradient>
                    </defs>
                </svg>
                <div className='w-24 h-24 relative left-[-15px] xl:hidden'>
                    <CustomImage image='/images/Group 289.svg' title='tg' fill />
                </div>
            </div>
            <p className='text-[16px] leading-[100%] relative right-[27px] text-[#26486C] group-hover:text-white transition-all duration-300 ease-in'>
                whalestorespb@yandex.ru
            </p>
        </Link>
    )
}

export const AdressBtn = () => {
    return (
        <div className={`w-full h-[60px] gap-[15px] bg-white rounded-[15px] group flex items-center md:justify-center px-4 hover:bg-[#106FFF] transition-all duration-200 ease-in ${styles.active}`}>
            {/* <div>
                <svg width={38} height={35} className='xl:flex hidden' viewBox="0 0 38 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g filter="url(#filter0_f_84_1714)">
                        <path d="M22.4962 13.9999C23.0488 13.9993 23.4971 14.4472 23.4971 14.9999L23.4971 19.7802C23.4971 20.3325 23.0494 20.7802 22.4971 20.7802L14.9998 20.7802C14.4474 20.7802 13.9997 20.3323 13.9998 19.78L14.0008 15.0068C14.0009 14.455 14.448 14.0075 14.9998 14.007L22.4962 13.9999Z" fill="#26486C" />
                    </g>
                    <path d="M17.4061 18.9565C17.9775 18.6553 18.6591 18.6485 19.2364 18.9384L27.569 23.1226C28.9413 23.8117 29.0572 25.7263 27.778 26.5759L21.3181 30.8665C20.7203 31.2635 19.9555 31.3098 19.3141 30.9878L10.1219 26.3719C8.66816 25.6419 8.64768 23.5741 10.0867 22.8154L17.4061 18.9565Z" fill="#26486C" className='group-hover:fill-[#71829A]' />
                    <foreignObject x="6.98633" y="3.66699" width="23.8623" height="30.4863"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_84_1714_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_84_1714)" data-figma-bg-blur-radius={4}>
                        <path d="M20.4456 25.5704C22.7496 23.5426 26.8487 19.3999 26.8487 15.5982C26.8487 13.4947 26.0131 11.4774 24.5257 9.98999C23.0384 8.5026 21.021 7.66699 18.9175 7.66699C16.814 7.66699 14.7967 8.5026 13.3093 9.98999C11.8219 11.4774 10.9863 13.4947 10.9863 15.5982C10.9863 19.3999 15.0841 23.5426 17.3895 25.5704C17.81 25.9457 18.3539 26.1531 18.9175 26.1531C19.4812 26.1531 20.0251 25.9457 20.4456 25.5704ZM16.2738 15.5982C16.2738 14.897 16.5523 14.2246 17.0481 13.7288C17.5439 13.233 18.2164 12.9545 18.9175 12.9545C19.6187 12.9545 20.2911 13.233 20.7869 13.7288C21.2827 14.2246 21.5613 14.897 21.5613 15.5982C21.5613 16.2994 21.2827 16.9718 20.7869 17.4676C20.2911 17.9634 19.6187 18.2419 18.9175 18.2419C18.2164 18.2419 17.5439 17.9634 17.0481 17.4676C16.5523 16.9718 16.2738 16.2994 16.2738 15.5982Z" fill="url(#paint0_linear_84_1714)" shapeRendering="crispEdges" />
                        <path d="M18.918 8.0166C20.9284 8.01672 22.8567 8.81569 24.2783 10.2373C25.7001 11.6591 26.499 13.588 26.499 15.5986C26.4989 17.3842 25.53 19.2945 24.2305 21.041C22.9384 22.7775 21.3578 24.3017 20.2148 25.3076L20.2129 25.3096C19.8566 25.6276 19.3955 25.8026 18.918 25.8027C18.4403 25.8027 17.9784 25.6277 17.6221 25.3096L17.6211 25.3076L17.1729 24.9062C16.0866 23.917 14.735 22.5605 13.6045 21.041C12.3052 19.2945 11.3361 17.3842 11.3359 15.5986C11.3359 13.588 12.1349 11.6591 13.5566 10.2373C14.9784 8.81555 16.9073 8.0166 18.918 8.0166ZM18.918 12.6045C18.124 12.6045 17.3622 12.92 16.8008 13.4814C16.2393 14.0429 15.9238 14.8046 15.9238 15.5986C15.9239 16.3924 16.2395 17.1535 16.8008 17.7148C17.3622 18.2763 18.124 18.5918 18.918 18.5918C19.7118 18.5917 20.4728 18.2762 21.0342 17.7148C21.5955 17.1535 21.911 16.3925 21.9111 15.5986C21.9111 14.8046 21.5956 14.0429 21.0342 13.4814C20.4729 12.9201 19.7118 12.6046 18.918 12.6045Z" stroke="url(#paint1_linear_84_1714)" strokeWidth="0.7" shapeRendering="crispEdges" />
                    </g>
                    <defs>
                        <filter id="filter0_f_84_1714" x={0} y={0} width="37.4971" height="34.7803" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                            <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur_84_1714" />
                        </filter>
                        <filter id="filter1_d_84_1714" x="6.98633" y="3.66699" width="23.8623" height="30.4863" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_84_1714" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_84_1714" result="shape" />
                        </filter>
                        <clipPath id="bgblur_0_84_1714_clip_path" transform="translate(-6.98633 -3.66699)"><path d="M20.4456 25.5704C22.7496 23.5426 26.8487 19.3999 26.8487 15.5982C26.8487 13.4947 26.0131 11.4774 24.5257 9.98999C23.0384 8.5026 21.021 7.66699 18.9175 7.66699C16.814 7.66699 14.7967 8.5026 13.3093 9.98999C11.8219 11.4774 10.9863 13.4947 10.9863 15.5982C10.9863 19.3999 15.0841 23.5426 17.3895 25.5704C17.81 25.9457 18.3539 26.1531 18.9175 26.1531C19.4812 26.1531 20.0251 25.9457 20.4456 25.5704ZM16.2738 15.5982C16.2738 14.897 16.5523 14.2246 17.0481 13.7288C17.5439 13.233 18.2164 12.9545 18.9175 12.9545C19.6187 12.9545 20.2911 13.233 20.7869 13.7288C21.2827 14.2246 21.5613 14.897 21.5613 15.5982C21.5613 16.2994 21.2827 16.9718 20.7869 17.4676C20.2911 17.9634 19.6187 18.2419 18.9175 18.2419C18.2164 18.2419 17.5439 17.9634 17.0481 17.4676C16.5523 16.9718 16.2738 16.2994 16.2738 15.5982Z" />
                        </clipPath><linearGradient id="paint0_linear_84_1714" x1="8.60697" y1="28.0018" x2="29.4786" y2="10.8711" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity="0.2" />
                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                        </linearGradient>
                        <linearGradient id="paint1_linear_84_1714" x1="25.2625" y1="28.0018" x2="8.36676" y2="10.685" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity={0} />
                            <stop offset={1} stopColor="white" />
                        </linearGradient>
                    </defs>
                </svg>
                <div className='w-12 h-12 relative xl:hidden ml-2'>
                    <CustomImage image='/images/Group 174.svg' title='tg' fill />
                </div>
            </div> */}
            <p className='text-[16px] leading-[100%] text-[#26486C] group-hover:text-white transition-all duration-300 ease-in'>
                Санкт-Петербург, Бухарестская 94к1
            </p>
        </div>
    )
}

export const TgBtn = () => {
    return (
        <Link href='https://t.me/whalestoreru' target='_blank' className={`min-w-[76px] h-[60px] bg-white ${styles.active} rounded-[15px] group hover:bg-[#106FFF] transition-all duration-200 ease-in flex items-center justify-center`}>
            <svg width={30} height={30} viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M25.8308 4.64627L3.66826 13.1925C2.15576 13.8 2.16451 14.6438 3.39076 15.02L9.08076 16.795L22.2458 8.48877C22.8683 8.11002 23.437 8.31377 22.9695 8.72877L12.3033 18.355H12.3008L12.3033 18.3563L11.9108 24.2213C12.4858 24.2213 12.7395 23.9575 13.062 23.6463L15.8258 20.9588L21.5745 25.205C22.6345 25.7888 23.3958 25.4888 23.6595 24.2238L27.4333 6.43877C27.8195 4.89002 26.842 4.18877 25.8308 4.64627Z" fill="#FF0B66" className='group-hover:fill-white transition-all duration-200 ease-in' />
            </svg>
        </Link>
    )
}

export const VkBtn = () => {
    return (
        <Link href='https://vk.com/whalestoreru' target='_blank' className={`min-w-[76px] h-[60px] bg-white ${styles.active} rounded-[15px] group hover:bg-[#106FFF] transition-all duration-200 ease-in flex items-center justify-center`}>
            <svg width={30} height={20} viewBox="0 0 30 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.3398 20C6.08991 20 0.243612 12.4925 0 0H5.1343C5.30295 9.16915 9.088 13.053 12.0861 13.8538V0H16.9207V7.90784C19.8814 7.56752 22.9915 3.96396 24.0409 0H28.8755C28.0698 4.8849 24.6969 8.48846 22.2984 9.96992C24.6969 11.1711 28.5384 14.3143 30 20H24.6782C23.5351 16.1962 20.6871 13.2532 16.9207 12.8528V20H16.3398Z" fill="#FF0B66" className='group-hover:fill-white transition-all duration-200 ease-in' />
            </svg>
        </Link>
    )
}

export const AvitoBtn = () => {
    return (
        <Link href={"https://www.avito.ru/brands/i239533097?src=sharing"} target='_blank' className={`min-w-[76px] h-[60px] bg-white ${styles.active} rounded-[15px] group hover:bg-[#106FFF] transition-all duration-200 ease-in flex items-center justify-center`}>
            <svg width={30} height={30} viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.5945 8.5499C12.4309 8.5499 13.9195 7.06125 13.9195 5.2249C13.9195 3.38856 12.4309 1.8999 10.5945 1.8999C8.75818 1.8999 7.26953 3.38856 7.26953 5.2249C7.26953 7.06125 8.75818 8.5499 10.5945 8.5499Z" fill="#FF0B66" className='group-hover:fill-white transition-all duration-200 ease-in' />
                <path d="M22.2448 14.47C26.2405 14.47 29.4798 11.2308 29.4798 7.235C29.4798 3.23922 26.2405 0 22.2448 0C18.249 0 15.0098 3.23922 15.0098 7.235C15.0098 11.2308 18.249 14.47 22.2448 14.47Z" fill="#FF0B66" className='group-hover:fill-white transition-all duration-200 ease-in' />
                <path d="M8.9 27.5002C13.8153 27.5002 17.8 23.5155 17.8 18.6002C17.8 13.6849 13.8153 9.7002 8.9 9.7002C3.98467 9.7002 0 13.6849 0 18.6002C0 23.5155 3.98467 27.5002 8.9 27.5002Z" fill="#FF0B66" className='group-hover:fill-white transition-all duration-200 ease-in' />
                <path d="M24.3242 26.3799C27.2927 26.3799 29.6992 23.9734 29.6992 21.0049C29.6992 18.0364 27.2927 15.6299 24.3242 15.6299C21.3557 15.6299 18.9492 18.0364 18.9492 21.0049C18.9492 23.9734 21.3557 26.3799 24.3242 26.3799Z" fill="#FF0B66" className='group-hover:fill-white transition-all duration-200 ease-in' />
            </svg>
        </Link>
    )
}
