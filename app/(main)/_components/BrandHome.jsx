"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

const BrandHome = () => {
    const list_image = [
        "https://template.canva.com/EAGLphtN1-E/1/0/1600w-bVNORNpm-c8.jpg",
        "https://template.canva.com/EAGUe-CYFgU/1/0/1600w-Aro9ea9TDP4.jpg",
        "https://template.canva.com/EAGQFgPV4JU/1/0/1600w-CaamUVOeohA.jpg",
        "https://template.canva.com/EAGTmvxOu0s/1/0/1600w-xir4voOgvRM.jpg",
        "https://template.canva.com/EAF0H0-o7Ww/2/0/1600w-Jfor2q15vHM.jpg",
        "https://template.canva.com/EAFkXXDXRII/2/0/1600w-ObIh_hsYaK0.jpg",
        "https://template.canva.com/EAGGnXeNgoo/1/0/1600w-uQyx3P4AOM8.jpg",
        "https://template.canva.com/EAGS6qHLEP4/2/0/1600w-8Gpi83dGebc.jpg",
        "https://template.canva.com/EAGSLm1J7-A/1/0/1600w-m5Ea8-kZBlw.jpg",
        "https://template.canva.com/EAE2HKhqqNk/3/0/1600w-EJA1VGb2ekc.jpg",
        "https://template.canva.com/EAGLphtN1-E/1/0/1600w-bVNORNpm-c8.jpg",
        "https://template.canva.com/EAGUe-CYFgU/1/0/1600w-Aro9ea9TDP4.jpg",
        "https://template.canva.com/EAGQFgPV4JU/1/0/1600w-CaamUVOeohA.jpg",
        "https://template.canva.com/EAGTmvxOu0s/1/0/1600w-xir4voOgvRM.jpg",
        "https://template.canva.com/EAF0H0-o7Ww/2/0/1600w-Jfor2q15vHM.jpg",
        "https://template.canva.com/EAFkXXDXRII/2/0/1600w-ObIh_hsYaK0.jpg",
        "https://template.canva.com/EAGGnXeNgoo/1/0/1600w-uQyx3P4AOM8.jpg",
        "https://template.canva.com/EAGS6qHLEP4/2/0/1600w-8Gpi83dGebc.jpg",
        "https://template.canva.com/EAGSLm1J7-A/1/0/1600w-m5Ea8-kZBlw.jpg",
        "https://template.canva.com/EAE2HKhqqNk/3/0/1600w-EJA1VGb2ekc.jpg",
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => {
                return prev === 6 ? 0 : prev + 1;
            });
        }, 2000); // 2s đổi ảnh

        return () => clearInterval(interval);
    }, []);

    return (
        // <div className="bg-[url('https://template.canva.com/EAE6i81Zo60/1/0/1600w-4jrZHAehe7I.jpg')] w-[calc(100%-15px)] min-h-fit rounded-[10px] mx-2  flex flex-col shadow-md shadow-gray-400 overflow-hidden">
        //     <h1 className="text-[22px] font-semibold basis-2/12 text-white inline-block bg-none w-full px-2 py-1">
        //         Thương hiệu nổi bật
        //     </h1>


        //     <div className="relative basis-10/12 min-h-[130px] rounded-[5px] bg-gray-50 shadow-sm shadow-gray-400 flex items-center overflow-hidden px-2">
        //         <div
        //             className="flex gap-10 transition-transform duration-700 ease-in-out"
        //             style={{
        //                 transform: `translateX(-${currentIndex * 120}px)`, // 100px ảnh + 20px gap
        //             }}
        //         >
        //             {list_image.map((src, index) => (
        //                 <div key={index} className="flex-shrink-0">
        //                     <Image
        //                         src={src}
        //                         alt={`brand-${index}`}
        //                         width={100}
        //                         height={100}
        //                         className="w-[100px] h-[100px] rounded-full object-cover border-1 border-gray-200 "
        //                     />
        //                 </div>
        //             ))}
        //         </div>
        //     </div>
        // </div>
        <></>
    );
};

export default BrandHome;
