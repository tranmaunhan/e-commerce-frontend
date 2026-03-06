import Banner from "./_components/Banner";
import BrandHome from "./_components/BrandHome";
import ProductHome from "./_components/ProductHome";
import PostHome from "./_components/PostHome";
import CategoryAPI from "../_axiosClient/categoryAPI";

export default async function Home() {
  let categoryData = [];
  try {
    const response = await CategoryAPI.fech_categories();
    categoryData = response.content.map(item => ({
      id: item.categoryId,
      name: item.categoryName,
      slug: item.categoryName.toLowerCase().replace(/ /g, '-')
    }));
  } catch (error) {
    console.error("Lỗi khi fetch categories:", error);
    categoryData = []; 
  }

  const bannerData = [
    { id: 1, image: "https://template.canva.com/EAGLd7U_4sg/8/0/1600w-16EUojUowT4.jpg", name: "Banner 1" },
    { id: 2, image: "https://template.canva.com/EAGsZaiFrfE/1/0/1600w-SL9pOQ3FDf0.jpg", name: "Banner 2" },
    { id: 3, image: "https://template.canva.com/EAGwZaX_0TY/1/0/1600w-O6ecU6GrOMg.jpg", name: "Banner 3" },
  ];

  const posterData = bannerData; 

  return (
    <main className="bg-gray-100 flex flex-col gap-2">
      <Banner
        banners={bannerData}
        posters={posterData}
        categories={categoryData}
        isLoading={false}
      />

      <div className="flex flex-col lg:flex-row w-[calc(100%-10px)] px-2 gap-5 mt-4">
        <div className="w-full lg:w-4/5">
          {/* <ProductHome /> */}
        </div>
        <div className="w-full lg:w-1/5">
          {/* <PostHome /> */}
        </div>
      </div>
      <BrandHome />
    </main>
  );
}