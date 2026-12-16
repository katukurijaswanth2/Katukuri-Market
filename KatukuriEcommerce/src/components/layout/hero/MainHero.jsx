import { Link } from "react-router-dom";
// Import the image so Vite/CRA bundles it. Adjust the path to where the file really is,
// e.g. src/assets/hero-model.png (renaming it without spaces is safer).
import heroImage from "../../../../src/assets/Winking Man in Blue Sweatshirt.png"
import "./MainHero.css";

export const MainHero = () => {
  return (
    <section className="mh" aria-labelledby="mh-title">
      <img
        className="mh-image"
        src={heroImage}
        alt="Model in a blue sweatshirt winking at the camera"
        fetchpriority="high"
      />
      <div className="mh-shade" aria-hidden="true" />

      <div className="mh-meta">
       <span ></span>
        <span>Free delivery over ₹999</span>
      </div>

<div className="mh-content">
  <h1 id="mh-title" className="mh-title">
    Everything You Need, All in One Place.
  </h1>

  <p className="mh-text">
    Explore a wide range of products across fashion, electronics,
    accessories and more. Shop smart with ShopCart.
  </p>

  <div className="mh-actions">
    <Link to="/shop" className="mh-btn mh-btn-solid">
      Shop Now
    </Link>

    <Link to="/categories" className="mh-btn mh-btn-outline">
      Explore Categories
    </Link>
  </div>
</div>

       
    </section>
  );
};

export default MainHero;