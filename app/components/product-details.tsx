"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { formatPrice, useCart } from "./cart-drawer";
import type { ShopifyVariant } from "../products/products";

type Product = {
  name: string;
  variants: readonly [ShopifyVariant, ...ShopifyVariant[]];
  description: string;
  image: string;
  /* Extra photos, stacked under the main one */
  gallery?: string[];
  /* Panel colour behind the product photo */
  imageBackground?: string;
  rating?: number;
  reviewCount?: number;
  protein?: string;
  ingredients?: string;
  allergens?: string;
  /* Cross-contact warning shown under "Contains:" */
  mayContain?: string;
  nutritionFacts?: string;
};

export default function ProductDetail({
  product,
}: {
  product: Product;
}) {
  const { addToCart, priceFor } = useCart();
  const photos = [product.image, ...(product.gallery ?? [])];

  const [activePhoto, setActivePhoto] = useState(0);

  const photoAlt = (index: number) =>
    index === 0 ? product.name : `${product.name}, photo ${index + 1}`;

  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const selectedVariant = product.variants.find((variant) => variant.id === selectedVariantId) ?? product.variants[0];

  /* Both dropdowns start open, as in the design */
  const [openSections, setOpenSections] = useState<string[]>([
    "Nutritional Facts",
    "Ingredients",
  ]);

  const toggleSection = (section: string) => {
    setOpenSections((current) =>
      current.includes(section)
        ? current.filter((item) => item !== section)
        : [...current, section]
    );
  };

  const comingSoon = "Product information coming soon.";

  const sections: { title: string; content: ReactNode }[] = [
    {
      title: "Nutritional Facts",
      content: product.nutritionFacts ? (
        <p>
          <strong>NUTRITION FACTS:</strong> {product.nutritionFacts}
        </p>
      ) : (
        <p>{comingSoon}</p>
      ),
    },
    {
      title: "Ingredients",
      content: product.ingredients ? (
        <>
          <p>{product.ingredients}</p>
          {product.allergens && (
            <p className="accordion-allergens">
              <strong>Contains:</strong> {product.allergens}
            </p>
          )}
          {product.mayContain && <p>{product.mayContain}</p>}
        </>
      ) : (
        <p>{comingSoon}</p>
      ),
    },
  ];

  return (
    <main className="product-detail-page">
      <section className="product-detail">
        {/* Photos: one large photo, with the rest as clickable thumbnails */}
        <div className="product-detail-gallery">
          <div className="product-detail-image">
            <Image
              src={photos[activePhoto]}
              alt={photoAlt(activePhoto)}
              fill
              priority
              sizes="(max-width: 900px) 80vw, 35vw"
              className="detail-image"
            />
          </div>

          {photos.length > 1 && (
            <div className="product-thumbnails">
              {photos.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  className={`product-thumbnail${index === activePhoto ? " active" : ""}`}
                  aria-label={`Show ${photoAlt(index)}`}
                  aria-pressed={index === activePhoto}
                  onClick={() => setActivePhoto(index)}
                >
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes="(max-width: 900px) 25vw, 12vw"
                    className="detail-thumbnail-image"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="product-detail-info">
          <div className="product-rating">
            <span aria-hidden="true">★★★★★</span>
            <small>({product.reviewCount ?? 45})</small>
          </div>

          <h1>{product.name}</h1>

          <p className="detail-price">{formatPrice(priceFor(selectedVariant))}</p>

          <p className="detail-description">
            {product.protein ?? product.description}
          </p>

          <div className="product-options">
            {product.variants.map(({ id, option }) => (
              <button
                key={id}
                type="button"
                className={selectedVariant.id === id ? "selected" : ""}
                aria-pressed={selectedVariant.id === id}
                onClick={() => setSelectedVariantId(id)}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="add-to-cart"
            onClick={() => addToCart(selectedVariant.id)}
          >
            ADD TO CART
          </button>

          {/* Dropdowns */}
          <div className="product-accordions">
            {sections.map((section) => {
              const open = openSections.includes(section.title);

              return (
                <div className="accordion" key={section.title}>
                  <button
                    type="button"
                    className="accordion-trigger"
                    onClick={() => toggleSection(section.title)}
                    aria-expanded={open}
                  >
                    <span>{section.title}</span>
                    <span className="accordion-icon" aria-hidden="true">
                      {open ? "−" : "+"}
                    </span>
                  </button>

                  {open && (
                    <div className="accordion-content">{section.content}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
