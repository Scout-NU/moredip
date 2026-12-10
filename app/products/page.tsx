import Image from "next/image";
import Link from "next/link";
import { ProductCardPrice } from "../components/cart-drawer";
import Testimonials from "../components/testimonials";
import { products } from "../products/products";

export default function Home() {
  return (
    <main className="home-page">
      {/* Hero */}
      <section className="hero" id="about">
        <Image
          src="/images/products-banner.jpg"
          alt="MoreDip tubs next to a pickleball paddle and ball"
          fill
          priority
          loading="eager"
          sizes="100vw"
          className="hero-image"
        />
        <h1 className="sr-only">Shop MoreDip</h1>
      </section>

      {/* Products */}
      <section className="products-section" id="products">
        <h2 className="testimonials-title products-title">Shop All Products</h2>

        <div className="product-grid">
          {products.map((product) => (
            <Link href={`/products/${product.slug}`} className="product-card" key={product.slug}>
              <div className="product-image-wrap">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 700px) 77vw, 26vw"
                  className="product-image"
                />
              </div>

              <h2>{product.name}</h2>
              <ProductCardPrice variant={product.variants[0]} />
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials singleOnMobile />
    </main>
  );
}