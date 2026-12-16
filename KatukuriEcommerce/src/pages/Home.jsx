import ShopByCategory from "../components/common/ShopByCategory";
import Navbar from "../components/layout/Navbar";
import { ProductList } from "../components/uiCards/ProductList";

export const Home = () => {
  return (
    <>
    <Navbar />
    <ShopByCategory />
      <ProductList />
    </>
  );
};