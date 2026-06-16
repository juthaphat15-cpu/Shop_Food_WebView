"use client";

import { useRouter } from "next/navigation";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Plus, UtensilsCrossed } from "lucide-react"; // เอา Loader2 ออกเพราะเราใช้ Skeleton แทนแล้ว

import { Navbar } from "./components/NavbarComponents";
import Tabbar from "./components/TapbarComponents";
import CartComponents from "./components/common/CartComponents";
import Translate from "./components/common/translate";
import { useLanguage } from "./components/context/LanguageContext";

import { Get } from "../app/api/https"

export default function Home() {

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const router = useRouter();
  const { lang } = useLanguage();

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isMenuLoading, setIsMenuLoading] = useState(true);

  // --- เพิ่ม State สำหรับเก็บ URL รูปภาพแบนเนอร์ที่ถูกคลิก ---
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [typeFoodData, setTypeFoodData] = useState<any[]>([]);
  const [dataBanner, setDataBanner] = useState<any[]>([]);
  const [dataList, setDataList] = useState<any[]>([]);
  const [dataRecommend, setDataRecommend] = useState<any[]>([]);
  const totalImages = dataRecommend.length > 0 ? dataRecommend.length : 1;

  const [filters, setFilters] = useState({
    search: "",
    typefood: "",
  });

  const GetTypeFoodData = async () => {
    try {
      const data = await Get(
        `${supabaseUrl}/rest/v1/type` +
        `?status=neq.0` +
        `&order=id.asc`
      );
      if (data) {
        const recommendType = { id: "recommend", name_th: "เมนูแนะนำ", name_en: "Recommend", cover_img: "/images/recommend.png" };
        setTypeFoodData([recommendType, ...data]);
      }
    } catch (error) { console.error(error); }
  };

  const GetBannerData = async () => {

    try {
      const data = await Get(
        `${supabaseUrl}/rest/v1/banner` +
        `?status=neq.0` +
        `&order=id.asc`
      );
      if (data) {
        setDataBanner(data);
      }
    } catch (error) {
      console.error(error);
    }

  };

  // --- Logic สำหรับการเลื่อนสไลด์ที่คุณให้มา ---
  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalImages);
  }, [totalImages]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalImages) % totalImages);
  }, [totalImages]);

  const getImageStyle = (index: number) => {
    const relIndex = (index - currentIndex + totalImages) % totalImages;

    if (relIndex === 0) {
      return "z-[3] translate-x-0 scale-100 xs:scale-105 md:scale-120 opacity-100 cursor-default ";
    }
    if (relIndex === 1 || (totalImages === 2 && relIndex === 1)) {
      return "z-[1] translate-x-[90px] md:translate-x-[210px] scale-[0.7] md:scale-[0.8] opacity-50 cursor-pointer";
    }
    if (relIndex === totalImages - 1) {
      return "z-[1] -translate-x-[90px] md:-translate-x-[210px] scale-[0.7] md:scale-[0.8] opacity-50 cursor-pointer";
    }
    return "z-[0] translate-x-0 scale-[0.4] opacity-0 pointer-events-none";
  };

  const handleImageClick = (
    index: number,
    itemId: number
  ) => {

    const relIndex =
      (index - currentIndex + totalImages)
      % totalImages;

    const isCenter =
      relIndex === 0;

    if (isCenter) {
      router.push(
        `/menu/detail/${itemId}`
      );
      return;
    }

    if (relIndex === 1) {
      nextSlide();
    } else if (
      relIndex === totalImages - 1
    ) {
      prevSlide();
    }

  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [nextSlide, currentIndex]);

  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
    setTouchStart(0);
    setTouchEnd(0);
  };

  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeBanner, setActiveBanner] = useState(0);

  const handleScroll = () => {
    if (scrollRef.current) {
      const index = Math.round(scrollRef.current.scrollLeft / scrollRef.current.clientWidth);
      setActiveBanner(index);
    }
  };

  const GetMenuData = async () => {
    setIsMenuLoading(true);
    try {
      const urlAll = `${supabaseUrl}/rest/v1/menu?` +
        `select=*` +
        `&status=neq.0`;
      const dataAll = await Get(urlAll);

      if (dataAll && dataAll.length > 0) {
        const shuffled = [...dataAll].sort(() => 0.5 - Math.random());
        setDataList(shuffled.slice(0, 12));
      } else {
        setDataList([]);
      }

      const urlRec = `${supabaseUrl}/rest/v1/menu` +
        `?select=*` +
        `&status=neq.0` +
        `&order=recommend.desc.nullslast` +
        `&limit=5`;

      const dataRec = await Get(urlRec);

      console.log("ข้อมูล Recommend ที่ดึงได้:", dataRec);

      if (dataRec && dataRec.length > 0) {
        setDataRecommend(dataRec);
      } else {
        setDataRecommend([]);
      }

    } catch (error) {
      console.error("Error fetching menu data:", error);
    } finally {
      setIsMenuLoading(false);
      setIsInitialLoad(false);
    }
  };

  useEffect(() => {
    GetTypeFoodData();
    GetBannerData();
    GetMenuData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollRef.current.scrollTo({ left: scrollLeft + clientWidth, behavior: 'smooth' });
        }
      }
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <Navbar title={<Translate en="Home" th="หน้าหลัก" />}
        showBackButton={false}
        isLoading={isInitialLoad}
      />
      <CartComponents />

      <div className=" mx-auto bg-gradient-to-b from-orange-500 to-orange-500/50 shadow-2xl">
        <div className="bg-white pb-4 ">
          <div>
            <div className="pt-4 px-4 flex flex-col md:flex-row justify-start items-start md:items-center gap-4">
              {isInitialLoad ? (
                <div className="w-full md:w-[400px] h-[44px] bg-gray-200 animate-pulse rounded-full" />
              ) : (
                <div className="relative w-full md:w-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-700 items-center" size={20} />
                  <input
                    type="text"
                    placeholder={lang === "en" ? "Search for the menu..." : "ค้นหาชื่อเมนูอาหาร..."}
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="bg-white w-full md:w-[400px] text-gray-700 pl-10 pr-4 py-2 border-2 border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="">
            <div className="pt-2 px-2">
              {isInitialLoad ? (
                <div className="flex overflow-x-auto gap-8 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="min-w-[82px] flex flex-col items-center">
                      <div className="w-16 h-16 mb-2 rounded-full bg-gray-200 animate-pulse border border-gray-100 shadow-sm" />
                      <div className="w-12 h-3 bg-gray-200 rounded-full animate-pulse mt-1" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex overflow-x-auto gap-8 pb-2 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                  {typeFoodData?.map((type: any) => {
                    return (
                      <div
                        key={type.id}
                        // เปลี่ยนจาก setFilters เป็นการ Push ไปหน้า /menu พร้อมแนบ Query Parameter
                        onClick={() => router.push(`/menu?type=${type.id}`)}
                        className="min-w-[90px] snap-start"
                      >
                        <div className="flex flex-col items-center cursor-pointer rounded-xl p-2 transition-all duration-200 active:scale-95 hover:scale-105">
                          <div className="w-16 h-16 mb-2 rounded-full overflow-hidden border border-gray-100 shadow-sm">
                            <img
                              src={type.cover_img}
                              alt={type.name_th}
                              className="w-full h-full object-cover bg-gray-100"
                            />
                          </div>
                          <span className="text-xs font-bold text-gray-700 text-center w-full line-clamp-2">
                            <Translate en={type.name_en} th={type.name_th} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {isInitialLoad ? (
            /* --- SKELETON: แบนเนอร์ --- */
            <div className="relative h-48 md:h-80 rounded-2xl overflow-hidden shadow-lg mx-2 bg-gray-200 animate-pulse" />
          ) : (
            /* --- ACTUAL DATA: แบนเนอร์ --- */
            <div className="relative h-48 md:h-80 rounded-2xl overflow-hidden shadow-lg mx-2">
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex w-full h-full overflow-x-auto snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              >
                {dataBanner.map((banner: any) => (
                  <div
                    key={banner.id}
                    onClick={() => setSelectedImage(banner.cover_img)}
                    className="flex-none w-full h-full snap-center relative overflow-hidden cursor-pointer"
                  >
                    <img
                      src={banner.cover_img}
                      alt={banner.name_th}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                ))}
              </div>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <div className="bg-white/20 backdrop-blur-sm py-2 px-4 rounded-full">
                  <div className="flex gap-2">
                    {dataBanner.map((_, index) => (
                      <div
                        key={index}
                        className={`h-2 rounded-full transition-all duration-300 ${activeBanner === index
                          ? 'w-6 bg-white'
                          : 'w-2 bg-white/40'
                          }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* เมนูยอดฮิต */}

        <div className="max-w-3xl mx-auto my-7 md:my-12">
          <h3 className="text-xl font-bold text-center text-white mb-4">
            <Translate en={"Popular menu"} th={"เมนูยอดฮิต"} />
          </h3>

          {isInitialLoad ? (
            <div className="relative w-full h-[160px] md:h-[200px] flex items-center justify-center overflow-hidden">
              <div className="absolute z-[3] w-[280px] sm:w-[320px] h-[110px] md:h-[140px] rounded-2xl bg-white shadow-lg flex overflow-hidden">
                <div className="w-5/12 bg-gray-200 animate-pulse h-full" />
                <div className="w-7/12 p-4 flex flex-col justify-center gap-3">
                  <div className="h-4 bg-gray-200 rounded-full w-3/4 animate-pulse" />
                  <div className="flex justify-between items-center mt-2">
                    <div className="h-5 bg-gray-200 rounded-full w-1/3 animate-pulse" />
                    <div className="h-4 bg-gray-200 rounded-full w-8 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          ) : (

            <>
              <div
                className="relative w-full h-[110px] md:h-[190px] mb-5 flex items-center justify-center touch-pan-y overflow-hidden"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                {dataRecommend.map((item: any, index) => {
                  const relIndex = (index - currentIndex + totalImages) % totalImages;
                  const isCenter = relIndex === 0;

                  return (
                    <div
                      key={item.id}
                      onClick={() =>
                        handleImageClick(
                          index,
                          item.id
                        )
                      }
                      className={`absolute transition-all duration-500 ease-in-out w-[280px] sm:w-[320px] select-none ${getImageStyle(index)}`}
                    >
                      <div className={`w-full h-[110px] md:h-[140px] rounded-2xl bg-white overflow-hidden flex transition-colors duration-300`}>
                        <div className="grid grid-cols-12 w-full h-full">
                          <div className="col-span-5 relative bg-[#FFF5EE] overflow-hidden">
                            <img
                              src={item.cover_img}
                              alt={item.name_th}
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                            />
                          </div>

                          <div className="col-span-7 flex flex-col justify-center px-4 py-2 bg-white">
                            <h4 className="font-bold text-[#4A3B32] text-sm md:text-base line-clamp-1">
                              <Translate en={item.name_en} th={item.name_th} />
                            </h4>

                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-orange-600">฿{item.price}</span>
                              {isCenter && (
                                <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-bold animate-pulse">
                                  NOW
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white py-2 px-4 w-fit mx-auto rounded-full md:mt-2">
                <div className="flex justify-center gap-1.5">
                  {dataRecommend.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all duration-300 ${currentIndex === i
                        ? 'w-4 bg-orange-500'
                        : 'w-1.5 bg-orange-200'
                        }`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="bg-white shadow-xl pt-2 pb-12 ">
          <div className="flex flex-col flex-1 mb-4">
            <div className="flex justify-between mb-2 px-4 pt-4 gap-3 items-center">
              <div>
                <p className="text-xl text-gray-700 font-bold">
                  <Translate en={"Other food items"} th={"รายการอาหารอื่นๆ"} />
                </p>
              </div>
              <div onClick={() => { router.push("/menu/") }}
                className="cursor-pointer">
                <p className="text-sm text-orange-500 hover:text-orange-600 transition-colors">
                  <Translate en={"All"} th={"ทั้งหมด"} />
                </p>
              </div>
            </div>

            <div className="flex-1">
              {isMenuLoading ? (
                /* --- SKELETON: รายการอาหารอื่นๆ (Grid) --- */
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <div key={i} className="bg-white border border-gray-100 shadow-md rounded-xl overflow-hidden">
                      <div className="w-full h-40 bg-gray-200 animate-pulse" />
                      <div className="p-3">
                        <div className="h-4 bg-gray-200 rounded-full w-3/4 mb-2 animate-pulse" />
                        <div className="h-3 bg-gray-200 rounded-full w-1/2 mb-4 animate-pulse" />
                        <div className="flex justify-end">
                          <div className="h-5 bg-gray-200 rounded-full w-1/3 animate-pulse" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : dataList.length === 0 ? (
                /* --- EMPTY STATE --- */
                <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
                  <div className="bg-orange-100 p-5 rounded-full mb-4">
                    <UtensilsCrossed className="text-orange-500" size={48} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    <Translate en={"No food items found"} th={"ไม่พบรายการอาหาร"} />
                  </h3>
                </div>
              ) : (
                /* --- ACTUAL DATA: รายการอาหารอื่นๆ --- */
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
                  {dataList.map((item: any) => (
                    <div
                      key={item.id}
                      onClick={() => router.push(`/menu/detail/${item.id}`)}
                      className="bg-white border border-gray-200 shadow-lg rounded-xl overflow-hidden cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all"
                    >
                      <div className="relative">
                        <img
                          src={item.cover_img}
                          alt={item.name_th}
                          className="w-full h-40 object-cover bg-gray-100"
                          onError={(e) => (e.currentTarget.src = "/images/fallback-food.png")}
                        />
                        <button onClick={() => router.push(`/menu/detail/${item.id}`)} className="absolute bottom-2 right-2 bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md hover:bg-orange-600 active:scale-95 transition-all">
                          <Plus size={20} />
                        </button>
                      </div>
                      <div className="p-3">
                        <h2 className="text-sm font-bold text-gray-800 line-clamp-1">
                          <Translate en={item.name_en} th={item.name_th} />
                        </h2>
                        <p className="text-right text-base font-black text-orange-500 mt-2">฿{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Tabbar />

      {/* --- ส่วนของ Modal แสดงรูปภาพแบนเนอร์ --- */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm transition-opacity"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl w-full flex items-center justify-center">
            {/* ปุ่มกากบาทปิด */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 md:-right-12 p-2 text-white/70 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* รูปภาพที่กดขึ้นมา */}
            <img
              src={selectedImage}
              alt="Full size banner"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
            />
          </div>
        </div>
      )}

    </div>
  );
}