"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';
import ProductSlider from '@/components/sections/ProductSlider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import SmartImage from '@/components/ui/SmartImage';

interface ProductViewClientProps {
  product: any;
  relatedProducts: any[];
}

export default function ProductViewClient({ product: foundProduct, relatedProducts: ALL_PRODUCTS }: ProductViewClientProps) {
  // Fallback data
  const product = {
    ...foundProduct,
    images: foundProduct.images && foundProduct.images.length > 0 ? foundProduct.images : [
      foundProduct.image,
      'https://images.unsplash.com/photo-1594824476967-b0e03c62ea18?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?q=80&w=800&auto=format&fit=crop',
    ],
    rating: foundProduct.rating || 5,
    reviewsCount: foundProduct.reviewsCount || 124,
    purchases: 4 // Example for "تم شراءه + 4"
  };
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  // Every suggested product starts ticked (keys are the real product ids)
  const [bundleChecked, setBundleChecked] = useState<{ [key: string]: boolean }>(() =>
    Object.fromEntries(ALL_PRODUCTS.filter((p: any) => p.id !== foundProduct.id).slice(0, 3).map((p: any) => [p.id, true]))
  );
  const [cartAdded, setCartAdded] = useState(false);

  const { addItem } = useCart();
  const router = useRouter();

  const handleDecreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncreaseQty = () => {
    if (quantity < 10) setQuantity(quantity + 1);
  };

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: String(product.id),
        title: product.title,
        image: product.image,
        currentPrice: product.currentPrice,
        oldPrice: product.oldPrice,
      });
    }
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 1500);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push('/cart');
  };

  // Get related products for bundle and slider — these are passed in from the Server Component
  const relatedProducts = ALL_PRODUCTS.filter((p: any) => p.id !== product.id).slice(0, 4);
  const bundleProducts = relatedProducts.slice(0, 3);

  const handleAddBundle = () => {
    addItem({ id: String(product.id), title: product.title, image: product.image, currentPrice: product.currentPrice, oldPrice: product.oldPrice });
    for (const p of bundleProducts) {
      if (bundleChecked[p.id]) {
        addItem({ id: String(p.id), title: p.title, image: p.image, currentPrice: p.currentPrice, oldPrice: p.oldPrice });
      }
    }
    router.push('/cart');
  };

  const handleBundleCheck = (id: string | number) => {
    setBundleChecked(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Calculate Bundle Total
  const bundleTotal = bundleProducts.reduce((sum, p) => {
    return sum + (bundleChecked[p.id] ? p.currentPrice : 0);
  }, product.currentPrice);

  return (
    <>
      <Header />
      <div className={styles.productContainer}>
        
        {/* 1. Breadcrumbs */}
        <div className={styles.breadcrumbs}>
          <span>الرئيسية &nbsp;&nbsp;&lt;&nbsp;&nbsp; جميع المنتجات &nbsp;&nbsp;&lt;&nbsp;&nbsp;</span> 
          {product.title}
        </div>

        {/* 2. Image Gallery with Brand Logo */}
        <div className={styles.imageSection}>
          <img src="/logo.png" alt="Brand Logo" className={styles.brandLogo} />
          
          <div className={styles.mainImage}>
            <SmartImage src={product.images[activeImageIndex]} alt={product.title} fill sizes="(max-width: 800px) 100vw, 800px" priority />
            <div className={styles.badgePlus}><i className="fa-solid fa-plus"></i></div>
          </div>
          
          <div className={styles.thumbnails}>
            {product.images.map((img: string, index: number) => (
              <div 
                key={index} 
                className={`${styles.thumbnail} ${activeImageIndex === index ? styles.active : ''}`}
                onClick={() => setActiveImageIndex(index)}
              >
                <SmartImage src={img} alt={`${product.title}، صورة ${index + 1}`} width={70} height={70} sizes="70px" />
              </div>
            ))}
          </div>
        </div>

        {/* 3. Exact Match Details */}
        <div className={styles.productDetailsBlock}>
          <h1 className={styles.title}>{product.title}</h1>
          
          <div className={styles.categoryRow}>
            <span className={styles.catLabel}>التصنيف: </span>
            <span className={styles.catValue}>جميع المنتجات</span>
          </div>

          <div className={styles.priceRowTop}>
            <div className={styles.priceDisplayTop}>
              <span className={styles.currentPrice}>
                {product.currentPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
              </span>
              {product.oldPrice && (
                <span className={styles.oldPrice}>
                  {product.oldPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
                </span>
              )}
            </div>
            <div className={styles.stockStatus}>
              <span className={styles.dot}></span> متوفر
            </div>
          </div>

          <div className={styles.actionCircles}>
            <button className={styles.circleBtn}><i className="fa-solid fa-share-nodes"></i></button>
            <button className={styles.circleBtn}><i className="fa-regular fa-heart"></i></button>
          </div>

          <div className={styles.purchasesStat}>
            عدد مرات الشراء + {product.purchases} <i className="fa-solid fa-fire" style={{color: '#ef4444', marginRight: '6px'}}></i>
          </div>
        </div>

        {/* 4. Payment Options Banners */}
        <div className={styles.paymentBanners}>
          <div className={`${styles.banner} ${styles.tamaraBanner}`}>
            <div className={styles.bannerTextRight}>
              أو قسم فاتورتك بقيمة <b>{(product.currentPrice / 4).toFixed(2)} ر.س</b> على 4 دفعات بدون رسوم تأخير، متوافقة مع الشريعة الإسلامية <b>اعرف أكثر</b>
            </div>
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Tamara_logo.png/2560px-Tamara_logo.png.png" alt="Tamara" className={styles.bannerLogo} style={{height: '24px'}} />
          </div>

          <div className={`${styles.banner} ${styles.tabbyBanner}`}>
            <div className={styles.bannerTextRight}>
              ابتداءً من <b>{(product.currentPrice / 4).toFixed(2)} ر.س/شهر</b> أو على 4 دفعات بدون فوائد. متوافق مع أحكام الشريعة. <span className={styles.linkBlue}>لمعرفة المزيد</span>
            </div>
            <div className={styles.tabbyLogoBox}>tabby</div>
          </div>
        </div>

        {/* 5. Bottom Price & Payment Methods */}
        <div className={styles.bottomPriceDisplay}>
          <div className={styles.priceDisplayTop}>
            <span className={styles.currentPrice}>
              {product.currentPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
            </span>
            {product.oldPrice && (
              <span className={styles.oldPrice}>
                {product.oldPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
              </span>
            )}
          </div>
          <span className={styles.priceLabelBlack}>السعر</span>
        </div>

        <div className={styles.paymentMethodsGrid}>
          <div className={styles.tabbyLogoSmall}>tabby</div>
          <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/Apple_Pay_logo.png" alt="Apple Pay" />
          <i className="fa-solid fa-building-columns" style={{fontSize: '24px', color: '#666'}}></i>
          <img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg" alt="Visa" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/d/d7/Mada_logo.png" alt="Mada" />
        </div>
        <div className={styles.handCardIcon}>
          <img src="https://cdn-icons-png.flaticon.com/512/10103/10103001.png" alt="hand" style={{height: '32px'}} />
        </div>

        {/* 6. Bundle Section (كمّل طلبك) */}
        <div className={styles.bundleSection}>
          <h3 className={styles.sectionTitleBundle}>كمّل طلبك</h3>
          <p className={styles.sectionSubtitleBundle}>اكتشف ما يشتريه العملاء مع هذا المنتج.</p>
          
          <div className={styles.bundleItems}>
            {bundleProducts.map(p => (
              <div key={p.id} className={styles.bundleItem}>
                <div className={styles.bundlePriceDisplay}>
                  {p.currentPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
                </div>
                <div className={styles.bundleInfo}>
                  <div className={styles.bundleTitle}>{p.title}</div>
                </div>
                <div className={styles.bundleImage}>
                  <img src={p.image} alt={p.title} />
                </div>
                <label className={styles.customCheckbox}>
                  <input 
                    type="checkbox" 
                    checked={!!bundleChecked[p.id]}
                    onChange={() => handleBundleCheck(p.id)}
                  />
                  <span className={styles.checkmark}>
                    <i className="fa-solid fa-check"></i>
                  </span>
                </label>
              </div>
            ))}
          </div>

          <button className={styles.bundleAddBtn} onClick={handleAddBundle}>
            أضف للسلة معاً بـ {bundleTotal.toLocaleString('ar-EG')} <span className={styles.currencySmallWhite}>ر.س</span>
          </button>
        </div>

        {/* 7. Comment Box */}
        <div className={styles.commentSection}>
          <div className={styles.textareaWrapper}>
            <textarea 
              className={styles.commentBox} 
              placeholder="شاركنا سؤالك أو تعليقك"
            ></textarea>
            <i className="fa-regular fa-face-smile" style={{position: 'absolute', top: '15px', right: '15px', color: '#666'}}></i>
          </div>
          <button className={styles.sendBtn}>إرسال</button>
        </div>

        {/* 8. Related Products */}
        <div className={styles.relatedProducts}>
          <h3 className={styles.sectionTitleRight}>منتجات قد تعجبك</h3>
          <ProductSlider products={relatedProducts} />
        </div>

        {/* 9. Sticky Bottom Bar */}
        <div className={styles.stickyBar}>
          <div className={styles.qtyRowExact}>
            <button className={styles.qtyBtnMinus} onClick={handleDecreaseQty}>-</button>
            <span className={styles.qtyValueText}>{quantity}</span>
            <button className={styles.qtyBtnPlus} onClick={handleIncreaseQty}>
              <i className="fa-solid fa-plus"></i>
            </button>
          </div>
          
          <div className={styles.actionsRow}>
            <button className={styles.buyNowBtn} onClick={handleBuyNow}>
              <i className="fa-solid fa-wallet"></i> اشتري الآن
            </button>
            <button
              className={`${styles.addCartBtn} ${cartAdded ? styles.addCartBtnAdded : ''}`}
              onClick={handleAddToCart}
            >
              {cartAdded ? (
                <><i className="fa-solid fa-check"></i> تمت الإضافة</>
              ) : (
                'أضف للسلة'
              )}
            </button>
          </div>
        </div>

      </div>
      <Footer />
    </>
  );
}
