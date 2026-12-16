import ShopByCategory from "../components/common/ShopByCategory";
import MainHero from "../components/layout/hero/MainHero";

import Navbar from "../components/layout/Navbar";
import { ProductList } from "../components/uiCards/ProductList";

export const Home = () => {
  return (
    <>
    <Navbar />
    <MainHero />
    
    <ShopByCategory />
      <ProductList />
    </>
  );
};