"use client"
import CustomImage from '@/components/shared/image'
import { axiosClient } from '@/http/axios';
import React, { useEffect, useState } from 'react'
import { useMediaQuery } from 'usehooks-ts';

const Steps = () => {
    const [data, setData] = useState()
    const isMob = useMediaQuery('(max-width: 768px)');

    const getData = async () => {
        try {
            const { data } = await axiosClient.get('/info')
            setData(data)
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        getData()
    }, [])
    return (
        <div className='w-full flex flex-col min-h-[410px] xl:min-h-[232px] relative'>
            <CustomImage image={!isMob ? "/images/step.svg" : "/images/mstep.svg"} title="step" fill={true} priority={true} className='w-full h-full object-cover rounded-[20px] xl:rounded-[40px]' />
            <div className='absolute inset-0 w-full h-full flex items-center'>
                <div className='w-[94%] laptop:w-[1296px] mx-auto grid grid-cols-2 xl:grid-cols-4 gap-[9px] xl:gap-6 z-2'>
                    {data?.slice(0, 4).map((item) => (
                        <div key={item.id} className='w-full group pb-1 xl:pb-6 min-h-[145px] xl:min-h-[164px] bg-[#71829A33] rounded-[10px] xl:rounded-[15px]'>
                            <div>
                                <svg width={63} height={72} className='xl:flex hidden' viewBox="0 0 63 72" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g filter="url(#filter0_f_74_2500)">
                                        <path d="M37.9531 47.5665L31.7171 42.1745C31.5293 42.0121 31.2508 42.0121 31.063 42.1745L24.827 47.5665C24.5031 47.8465 24 47.6165 24 47.1883V24.5C24 24.2239 24.2239 24 24.5 24H31.39H38.2801C38.5562 24 38.7801 24.2239 38.7801 24.5V47.1883C38.7801 47.6165 38.277 47.8465 37.9531 47.5665Z" fill="#71829A" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                    </g>
                                    <g filter="url(#filter1_di_74_2500)">
                                        <path d="M26.3842 49.7624L24.9955 45.9065C24.9129 45.677 24.6767 45.5406 24.4366 45.5838L20.4029 46.3091C19.9841 46.3844 19.6687 45.9355 19.8814 45.567L25.957 35.0437C26.0951 34.8046 26.4009 34.7226 26.64 34.8607L29.9101 36.7487L33.1802 38.6367C33.4194 38.7748 33.5013 39.0806 33.3632 39.3197L27.2876 49.843C27.0749 50.2115 26.5284 50.1627 26.3842 49.7624Z" fill="#26486C" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                    </g>
                                    <g filter="url(#filter2_di_74_2500)">
                                        <path d="M41.2601 46.3163L37.2265 45.591C36.9864 45.5478 36.7502 45.6842 36.6675 45.9137L35.2788 49.7696C35.1347 50.17 34.5882 50.2187 34.3754 49.8502L28.2998 39.3269C28.1617 39.0878 28.2437 38.782 28.4828 38.6439L31.7529 36.7559L35.023 34.8679C35.2622 34.7299 35.568 34.8118 35.706 35.051L41.7816 45.5742C41.9944 45.9427 41.6789 46.3916 41.2601 46.3163Z" fill="#26486C" className='group-hover:fill-white transition-all duration-200 ease-in' />
                                    </g>
                                    <foreignObject x="15.3604" y="14.6107" width={32} height={36}><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_74_2500_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter3_d_74_2500)" data-figma-bg-blur-radius={4}>
                                        <path d="M41.207 26.6122C41.0365 26.4996 40.9385 26.3033 40.9512 26.0993C40.9573 26.003 40.9604 25.9067 40.9604 25.8107C40.9604 23.0693 38.5889 20.8479 35.8735 21.0191C35.6689 21.032 35.4712 20.9338 35.3582 20.7627C34.4907 19.4486 33.0018 18.6107 31.3604 18.6107C29.7189 18.6107 28.2299 19.4486 27.3624 20.7628C27.2495 20.9339 27.0519 21.032 26.8473 21.0191C24.1267 20.8475 21.7604 23.069 21.7604 25.8107C21.7604 25.9067 21.7634 26.003 21.7695 26.0993C21.7822 26.3033 21.6842 26.4996 21.5137 26.6122C20.1988 27.4805 19.3604 28.9698 19.3604 30.6107C19.3604 32.2514 20.1986 33.7406 21.5133 34.609C21.684 34.7217 21.7821 34.9184 21.7695 35.1226C21.7635 35.2185 21.7605 35.3146 21.7604 35.4107C21.7604 38.1527 24.1271 40.3688 26.8479 40.2016C27.0522 40.1891 27.2493 40.2872 27.362 40.458C28.2295 41.7725 29.7186 42.6107 31.3604 42.6107C33.0021 42.6107 34.4912 41.7726 35.3586 40.4581C35.4714 40.2873 35.6685 40.1891 35.8728 40.2016C38.5885 40.3684 40.9604 38.1524 40.9604 35.4107C40.9604 35.3147 40.9573 35.2185 40.9512 35.1221C40.9385 34.9182 41.0365 34.7219 41.207 34.6093C42.5219 33.7409 43.3604 32.2516 43.3604 30.6107C43.3604 28.9698 42.5219 27.4805 41.207 26.6122Z" fill="url(#paint0_linear_74_2500)" shapeRendering="crispEdges" />
                                        <path d="M31.3604 19.1107C32.8298 19.1107 34.1642 19.8612 34.9414 21.0385C35.1535 21.3593 35.5225 21.5421 35.9053 21.5179C38.3319 21.3651 40.46 23.3574 40.46 25.8109C40.46 25.896 40.4575 25.9817 40.4521 26.0677C40.4282 26.4508 40.612 26.8186 40.9316 27.0297C42.1098 27.8078 42.8604 29.142 42.8604 30.6107C42.8604 32.0794 42.1098 33.4136 40.9316 34.1918C40.612 34.4028 40.4282 34.7706 40.4521 35.1537C40.4575 35.2397 40.46 35.3254 40.46 35.4105C40.46 37.8634 38.3319 39.8516 35.9033 39.7025C35.5209 39.6791 35.1529 39.8625 34.9414 40.183C34.1643 41.3605 32.83 42.1107 31.3604 42.1107C29.8907 42.1107 28.5564 41.3605 27.7793 40.183C27.5678 39.8625 27.1998 39.6791 26.8174 39.7025C24.3842 39.852 22.2612 37.8647 22.2607 35.4115C22.2609 35.3255 22.2633 35.2395 22.2686 35.1537C22.2922 34.7709 22.1089 34.4031 21.7891 34.1918C20.611 33.4136 19.8604 32.0793 19.8604 30.6107C19.8604 29.142 20.6109 27.8078 21.7891 27.0297C22.1087 26.8186 22.2926 26.4508 22.2686 26.0677C22.2632 25.9817 22.2607 25.896 22.2607 25.8109C22.2607 23.3568 24.3841 21.3647 26.8154 21.5179C27.1983 21.5421 27.5673 21.3593 27.7793 21.0385C28.5565 19.8612 29.8908 19.1107 31.3604 19.1107Z" stroke="url(#paint1_linear_74_2500)" shapeRendering="crispEdges" />
                                    </g>
                                    <g filter="url(#filter4_di_74_2500)">
                                        <path d="M31.0095 26.7815C31.1293 26.413 31.6506 26.413 31.7704 26.7815L32.4852 28.9818C32.5388 29.1466 32.6924 29.2581 32.8657 29.2581L35.1791 29.2581C35.5666 29.2581 35.7277 29.754 35.4142 29.9818L33.5426 31.3416C33.4024 31.4434 33.3438 31.624 33.3973 31.7888L34.1122 33.989C34.2319 34.3575 33.8101 34.664 33.4967 34.4362L31.625 33.0764C31.4849 32.9745 31.295 32.9745 31.1548 33.0764L29.2832 34.4362C28.9697 34.664 28.5479 34.3575 28.6677 33.989L29.3826 31.7888C29.4361 31.624 29.3774 31.4434 29.2373 31.3416L27.3656 29.9818C27.0522 29.754 27.2133 29.2581 27.6008 29.2581L29.9142 29.2581C30.0875 29.2581 30.2411 29.1466 30.2946 28.9818L31.0095 26.7815Z" fill="url(#paint2_linear_74_2500)" shapeRendering="crispEdges" />
                                    </g>
                                    <defs>
                                        <filter id="filter0_f_74_2500" x={0} y={0} width="62.7803" height="71.6892" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                            <feGaussianBlur stdDeviation={12} result="effect1_foregroundBlur_74_2500" />
                                        </filter>
                                        <filter id="filter1_di_74_2500" x="18.313" y="34.2937" width="16.6172" height="19.7993" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={1} />
                                            <feGaussianBlur stdDeviation="0.75" />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2500" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2500" result="shape" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={8} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_2500" />
                                        </filter>
                                        <filter id="filter2_di_74_2500" x="26.7329" y="34.3009" width="16.6172" height="19.7993" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={1} />
                                            <feGaussianBlur stdDeviation="0.75" />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2500" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2500" result="shape" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={8} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_2500" />
                                        </filter>
                                        <filter id="filter3_d_74_2500" x="15.3604" y="14.6107" width={32} height={36} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={4} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2500" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2500" result="shape" />
                                        </filter>
                                        <clipPath id="bgblur_0_74_2500_clip_path" transform="translate(-15.3604 -14.6107)"><path d="M41.207 26.6122C41.0365 26.4996 40.9385 26.3033 40.9512 26.0993C40.9573 26.003 40.9604 25.9067 40.9604 25.8107C40.9604 23.0693 38.5889 20.8479 35.8735 21.0191C35.6689 21.032 35.4712 20.9338 35.3582 20.7627C34.4907 19.4486 33.0018 18.6107 31.3604 18.6107C29.7189 18.6107 28.2299 19.4486 27.3624 20.7628C27.2495 20.9339 27.0519 21.032 26.8473 21.0191C24.1267 20.8475 21.7604 23.069 21.7604 25.8107C21.7604 25.9067 21.7634 26.003 21.7695 26.0993C21.7822 26.3033 21.6842 26.4996 21.5137 26.6122C20.1988 27.4805 19.3604 28.9698 19.3604 30.6107C19.3604 32.2514 20.1986 33.7406 21.5133 34.609C21.684 34.7217 21.7821 34.9184 21.7695 35.1226C21.7635 35.2185 21.7605 35.3146 21.7604 35.4107C21.7604 38.1527 24.1271 40.3688 26.8479 40.2016C27.0522 40.1891 27.2493 40.2872 27.362 40.458C28.2295 41.7725 29.7186 42.6107 31.3604 42.6107C33.0021 42.6107 34.4912 41.7726 35.3586 40.4581C35.4714 40.2873 35.6685 40.1891 35.8728 40.2016C38.5885 40.3684 40.9604 38.1524 40.9604 35.4107C40.9604 35.3147 40.9573 35.2185 40.9512 35.1221C40.9385 34.9182 41.0365 34.7219 41.207 34.6093C42.5219 33.7409 43.3604 32.2516 43.3604 30.6107C43.3604 28.9698 42.5219 27.4805 41.207 26.6122Z" />
                                        </clipPath><filter id="filter4_di_74_2500" x="25.7002" y="26.0051" width="11.3799" height="12.5093" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={1} />
                                            <feGaussianBlur stdDeviation="0.75" />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_2500" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_2500" result="shape" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={8} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_2500" />
                                        </filter>
                                        <linearGradient id="paint0_linear_74_2500" x1="15.7604" y1="45.0107" x2="43.3604" y2="18.6107" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="white" stopOpacity="0.2" />
                                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                        </linearGradient>
                                        <linearGradient id="paint1_linear_74_2500" x1="40.9604" y1="45.0107" x2="19.3604" y2="19.2107" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="white" stopOpacity={0} />
                                            <stop offset={1} stopColor="white" />
                                        </linearGradient>
                                        <linearGradient id="paint2_linear_74_2500" x1="24.5277" y1="37.2236" x2="36.6685" y2="25.6107" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="white" stopOpacity="0.2" />
                                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <svg width={58} height={64} className='xl:hidden' viewBox="0 0 58 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g filter="url(#filter0_f_74_5710)">
                                        <path d="M32.8205 39.1344L29.1508 35.9614C28.963 35.799 28.6845 35.799 28.4967 35.9614L24.827 39.1344C24.5031 39.4145 24 39.1844 24 38.7562V24.5C24 24.2239 24.2239 24 24.5 24H28.8238H33.1475C33.4237 24 33.6475 24.2239 33.6475 24.5V38.7562C33.6475 39.1844 33.1444 39.4145 32.8205 39.1344Z" fill="white" />
                                    </g>
                                    <g filter="url(#filter1_di_74_5710)">
                                        <path d="M25.4245 40.4642L24.6944 38.4372C24.6118 38.2077 24.3756 38.0713 24.1355 38.1145L22.0151 38.4958C21.5963 38.5711 21.2808 38.1222 21.4936 37.7537L25.1855 31.359C25.3236 31.1199 25.6294 31.038 25.8686 31.176L27.8527 32.3216L29.8369 33.4671C30.076 33.6052 30.1579 33.911 30.0199 34.1501L26.3279 40.5448C26.1151 40.9133 25.5686 40.8646 25.4245 40.4642Z" fill="white" />
                                    </g>
                                    <g filter="url(#filter2_di_74_5710)">
                                        <path d="M34.8934 38.5005L32.773 38.1192C32.5329 38.076 32.2967 38.2124 32.2141 38.4419L31.4841 40.4689C31.3399 40.8692 30.7934 40.918 30.5806 40.5495L26.8887 34.1548C26.7506 33.9157 26.8325 33.6099 27.0717 33.4718L29.0558 32.3263L31.04 31.1807C31.2791 31.0426 31.5849 31.1246 31.723 31.3637L35.415 37.7584C35.6277 38.1269 35.3122 38.5758 34.8934 38.5005Z" fill="white" />
                                    </g>
                                    <foreignObject x="16.9717" y="16.4822" width="23.666" height="27.6656"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_74_5710_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter3_d_74_5710)" data-figma-bg-blur-radius={4}>
                                        <path d="M35.3286 25.7716C35.1625 25.6527 35.0651 25.4572 35.07 25.2529C35.0705 25.2292 35.0708 25.2055 35.0708 25.1819C35.0708 23.4322 33.5909 22.007 31.8682 22.0491C31.6632 22.0541 31.4666 21.9564 31.3472 21.7896C30.7732 20.988 29.8349 20.4822 28.8045 20.4822C27.7741 20.4822 26.8358 20.988 26.2618 21.7897C26.1424 21.9564 25.9459 22.0541 25.741 22.0491C24.0152 22.0066 22.5382 23.4319 22.5382 25.1819C22.5382 25.2055 22.5385 25.2292 22.5391 25.2529C22.544 25.4572 22.4466 25.6527 22.2805 25.7716C21.478 26.3461 20.9717 27.2848 20.9717 28.315C20.9717 29.3451 21.4779 30.2837 22.2801 30.8582C22.4464 30.9773 22.5441 31.1731 22.5391 31.3776C22.5386 31.4011 22.5383 31.4246 22.5382 31.4482C22.5382 33.1984 24.0156 34.6204 25.7417 34.5803C25.9463 34.5756 26.1422 34.6733 26.2613 34.8397C26.8353 35.6418 27.7739 36.1479 28.8045 36.1479C29.8352 36.1479 30.7737 35.6418 31.3477 34.8398C31.4668 34.6734 31.6628 34.5756 31.8675 34.5803C33.5905 34.62 35.0708 33.1981 35.0708 31.4482C35.0708 31.4245 35.0705 31.4008 35.07 31.3771C35.0651 31.1729 35.1625 30.9774 35.3286 30.8585C36.131 30.284 36.6374 29.3453 36.6374 28.315C36.6374 27.2848 36.131 26.3461 35.3286 25.7716Z" fill="url(#paint0_linear_74_5710)" shapeRendering="crispEdges" />
                                        <path d="M28.8047 20.9822C29.6696 20.9822 30.4579 21.407 30.9404 22.0808C31.1565 22.3826 31.5108 22.5576 31.8809 22.5486C33.3237 22.5137 34.5713 23.715 34.5713 25.1824C34.5713 25.2018 34.5708 25.2214 34.5703 25.241C34.5615 25.6105 34.7364 25.9631 35.0371 26.1785C35.7119 26.6616 36.1377 27.4505 36.1377 28.3152C36.1376 29.1798 35.7119 29.9688 35.0371 30.4519C34.7364 30.6673 34.5614 31.0199 34.5703 31.3894C34.5708 31.409 34.5713 31.4285 34.5713 31.448C34.5713 32.9149 33.3237 34.114 31.8789 34.0808C31.5095 34.0723 31.157 34.2475 30.9414 34.5486C30.4589 35.2228 29.6698 35.6481 28.8047 35.6482C27.9395 35.6482 27.1505 35.2228 26.668 34.5486C26.4525 34.2476 26.1 34.0724 25.7305 34.0808C24.2832 34.1144 23.0385 32.9161 23.0381 31.449C23.0381 31.4292 23.0386 31.4091 23.0391 31.3894C23.0479 31.0196 22.872 30.6673 22.5713 30.4519C21.8967 29.9688 21.4717 29.1796 21.4717 28.3152C21.4717 27.4507 21.8966 26.6616 22.5713 26.1785C22.8721 25.9631 23.0479 25.6105 23.0391 25.241C23.0386 25.2214 23.0381 25.2018 23.0381 25.1824C23.0381 23.7142 24.2828 22.5131 25.7285 22.5486C26.0986 22.5577 26.452 22.3824 26.668 22.0808C27.1505 21.4069 27.9397 20.9822 28.8047 20.9822Z" stroke="url(#paint1_linear_74_5710)" shapeRendering="crispEdges" />
                                    </g>
                                    <g filter="url(#filter4_di_74_5710)">
                                        <path d="M28.444 26.2222C28.5638 25.8537 29.0851 25.8537 29.2049 26.2222L29.5082 27.1558C29.5618 27.3206 29.7153 27.4322 29.8886 27.4322L30.8703 27.4322C31.2578 27.4322 31.4189 27.9281 31.1054 28.1558L30.3112 28.7328C30.171 28.8347 30.1124 29.0152 30.1659 29.18L30.4693 30.1136C30.589 30.4821 30.1672 30.7886 29.8537 30.5608L29.0596 29.9838C28.9194 29.882 28.7295 29.882 28.5893 29.9838L27.7952 30.5608C27.4817 30.7886 27.0599 30.4821 27.1796 30.1136L27.483 29.18C27.5365 29.0152 27.4779 28.8347 27.3377 28.7328L26.5435 28.1558C26.23 27.9281 26.3911 27.4322 26.7786 27.4322L27.7603 27.4322C27.9336 27.4322 28.0871 27.3206 28.1407 27.1558L28.444 26.2222Z" fill="url(#paint2_linear_74_5710)" shapeRendering="crispEdges" />
                                    </g>
                                    <defs>
                                        <filter id="filter0_f_74_5710" x={0} y={0} width="57.6475" height="63.2572" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                            <feGaussianBlur stdDeviation={12} result="effect1_foregroundBlur_74_5710" />
                                        </filter>
                                        <filter id="filter1_di_74_5710" x="19.9258" y="30.609" width="11.6611" height="14.1858" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={1} />
                                            <feGaussianBlur stdDeviation="0.75" />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_5710" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_5710" result="shape" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={8} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_5710" />
                                        </filter>
                                        <filter id="filter2_di_74_5710" x="25.3213" y="30.6136" width="11.6621" height="14.1859" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={1} />
                                            <feGaussianBlur stdDeviation="0.75" />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_5710" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_5710" result="shape" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={8} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_5710" />
                                        </filter>
                                        <filter id="filter3_d_74_5710" x="16.9717" y="16.4822" width="23.666" height="27.6656" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={4} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_5710" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_5710" result="shape" />
                                        </filter>
                                        <clipPath id="bgblur_0_74_5710_clip_path" transform="translate(-16.9717 -16.4822)"><path d="M35.3286 25.7716C35.1625 25.6527 35.0651 25.4572 35.07 25.2529C35.0705 25.2292 35.0708 25.2055 35.0708 25.1819C35.0708 23.4322 33.5909 22.007 31.8682 22.0491C31.6632 22.0541 31.4666 21.9564 31.3472 21.7896C30.7732 20.988 29.8349 20.4822 28.8045 20.4822C27.7741 20.4822 26.8358 20.988 26.2618 21.7897C26.1424 21.9564 25.9459 22.0541 25.741 22.0491C24.0152 22.0066 22.5382 23.4319 22.5382 25.1819C22.5382 25.2055 22.5385 25.2292 22.5391 25.2529C22.544 25.4572 22.4466 25.6527 22.2805 25.7716C21.478 26.3461 20.9717 27.2848 20.9717 28.315C20.9717 29.3451 21.4779 30.2837 22.2801 30.8582C22.4464 30.9773 22.5441 31.1731 22.5391 31.3776C22.5386 31.4011 22.5383 31.4246 22.5382 31.4482C22.5382 33.1984 24.0156 34.6204 25.7417 34.5803C25.9463 34.5756 26.1422 34.6733 26.2613 34.8397C26.8353 35.6418 27.7739 36.1479 28.8045 36.1479C29.8352 36.1479 30.7737 35.6418 31.3477 34.8398C31.4668 34.6734 31.6628 34.5756 31.8675 34.5803C33.5905 34.62 35.0708 33.1981 35.0708 31.4482C35.0708 31.4245 35.0705 31.4008 35.07 31.3771C35.0651 31.1729 35.1625 30.9774 35.3286 30.8585C36.131 30.284 36.6374 29.3453 36.6374 28.315C36.6374 27.2848 36.131 26.3461 35.3286 25.7716Z" />
                                        </clipPath><filter id="filter4_di_74_5710" x="24.8779" y="25.4458" width="7.89355" height="9.19324" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={1} />
                                            <feGaussianBlur stdDeviation="0.75" />
                                            <feComposite in2="hardAlpha" operator="out" />
                                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_5710" />
                                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_5710" result="shape" />
                                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                            <feOffset dy={8} />
                                            <feGaussianBlur stdDeviation={2} />
                                            <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                            <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_5710" />
                                        </filter>
                                        <linearGradient id="paint0_linear_74_5710" x1="18.6218" y1="37.7145" x2="36.6374" y2="20.4822" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="white" stopOpacity="0.2" />
                                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                        </linearGradient>
                                        <linearGradient id="paint1_linear_74_5710" x1="35.0708" y1="37.7144" x2="20.9717" y2="20.8738" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="white" stopOpacity={0} />
                                            <stop offset={1} stopColor="white" />
                                        </linearGradient>
                                        <linearGradient id="paint2_linear_74_5710" x1="24.3452" y1="32.6316" x2="32.27" y2="25.0514" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="white" stopOpacity="0.2" />
                                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                        </linearGradient>
                                    </defs>
                                </svg>

                            </div>
                            <div className='px-4 xl:px-5 gap-2.5 xl:gap-[15px] flex flex-col relative top-[-9px] xl:top-0'>
                                <p className='text-[16px] xl:text-[20px] leading-[100%] font-bold text-white'>{item.name}</p>
                                <p className='text-[12px] xl:text-[14px] leading-[140%] text-white'>{item.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Steps

const ISteps = [
    {
        id: 1,
        title: "Проверка",
        desc: "Каждое устройство проходит диагностику перед продажей"
    },
    {
        id: 2,
        title: "Гарантия от магазина",
        desc: "От 30 до 365 дней — по категории техники"
    },
    {
        id: 3,
        title: "Доставка сегодня",
        desc: "По СПб и России. Есть самовывоз"
    },
    {
        id: 4,
        title: "Трейд-ин любой техники",
        desc: "Выкуп и обмен — быстро и честно"
    },
]