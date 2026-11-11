import CustomImage from '@/components/shared/image'
import { axiosClient, NEXT_PUBLIC_URL } from '@/http/axios'
import Link from 'next/link'
import moment from 'moment'
import "moment/locale/ru";
import { styles } from '@/components/helpers/helpers';

const getBlog = async (slug) => {
    const { data } = await axiosClient.get(`/blog/slug/${slug}`)
    return data
}

const page = async ({ params }) => {
    const slug = (await params).slug
    const blog = await getBlog(slug)
    return (
        <div className='laptop:w-[1400px] w-[94%] mx-auto space-y-5 xl:space-y-10  overflow-hidden pb-16 laptop:pb-20 mt-5 xl:mt-[30px]'>
            {/* Links */}
            <div className='flex items-center gap-2.5 flex-wrap'>
                <Link href={`/`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] underline hover:text-[#26486C]`}>Главная</Link>
                <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
                <Link href={`/blog`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] underline hover:text-[#26486C]`}>Блог</Link>
                <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
                <Link href={`/blog/${blog?.slug}`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>{blog?.title}</Link>
            </div>

            <div className='w-full grid xl:grid-cols-2 gap-2.5 xl:gap-6'>
                <div className='w-full p-2.5 xl:p-6 border bg-white rounded-[10px] xl:rounded-[15px] flex flex-col gap-[15px] xl:gap-5'>
                    <p className='text-[#71829A] text-[13px] xl:text-[14px] leading-[100%]'>{moment(blog?.createdAt).locale('ru').format('D MMMM YYYY')}</p>
                    <h2 className='text-[20px] font-semibold text-[#141615] xl:pr-8 leading-[130%] xl:text-[32px] laptop:text-[36px]'>
                        {blog?.title}
                    </h2>
                    <p className='text-[#71829A] text-[13px] xl:text-[14px] leading-[150%]'>{blog?.content}</p>

                </div>
                <div className='w-full h-[231px] xl:h-[437px] relative'>
                    <CustomImage image={`${NEXT_PUBLIC_URL}/${blog?.image}`} title="blog" fill className="object-cover rounded-[10px] xl:rounded-[15px]" />
                </div>
            </div>

            <div className='w-full grid grid-cols-1 lg:grid-cols-2 xxl:grid-cols-3 gap-2.5 xl:gap-5 polo:gap-6'>
                {blog?.blogSteps?.map((c, index) => (
                    <div key={c?.id} className='w-full p-2.5 xl:p-5 flex flex-col gap-2.5 xl:gap-[15px] bg-[#f5f5f5] rounded-[15px] xl:rounded-[25px]'>
                        <div className='w-[46px] h-[46px] xl:w-[63px] xl:h-[63px] flex items-center justify-center bg-white text-[16px] xl:text-[20px] font-semibold  rounded-[7.3px] xl:rounded-[10px]'>
                            <p>{index + 1}</p>
                        </div>
                        <p className='text-[14px] xl:text-[20px] font-medium leading-[100%] line-clamp-1'>{c?.title}</p>
                        <p className='text-[13px] xl:text-[15px] leading-[130%] font-normal text-gray' >
                            {c?.content}
                        </p>
                    </div>
                ))}


            </div>
        </div>
    )
}

export default page