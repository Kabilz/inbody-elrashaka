"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';
import ProductSlider from '@/components/sections/ProductSlider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/utils/supabase/client';
import SmartImage from '@/components/ui/SmartImage';
import TamaraWidget from '@/components/ui/TamaraWidget';
import TabbyWidget from '@/components/ui/TabbyWidget';
import { TABBY } from '@/lib/startTabby';
import { shareProduct, shareMessage, toggleFavorite as toggleFav, useIsFavorite } from '@/lib/productActions';
import { cartLineId, optionsExtra, type ChosenOptions, type ProductOption } from '@/lib/productOptions';

/** Description as paragraphs of plain text; older HTML descriptions are flattened. */
const descriptionParagraphs = (text?: string | null) =>
  (text ?? '')
    .replace(/<\s*(br|\/p|\/h\d|\/li|\/div)\s*\/?>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

interface ProductViewClientProps {
  product: any;
  relatedProducts: any[];
  reviews: { id: string; rating: number; comment: string | null; date: string }[];
}

export default function ProductViewClient({ product: foundProduct, relatedProducts: ALL_PRODUCTS, reviews }: ProductViewClientProps) {
  // Fallback data
  // Pictures of each flavour/size join the gallery, so picking one can show it
  const optionImages: string[] = (foundProduct.options ?? [])
    .flatMap((o: ProductOption) => o.values.map((v) => v.image))
    .filter((src: string | null): src is string => !!src && !(foundProduct.images ?? []).includes(src));
  const product = {
    ...foundProduct,
    images: foundProduct.images && foundProduct.images.length > 0 ? [...foundProduct.images, ...new Set(optionImages)] : [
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
  const [shareMsg, setShareMsg] = useState('');
  // Favourites are kept on this device (no account needed)
  const isFavorite = useIsFavorite(foundProduct.id);

  const handleShare = async () => {
    const msg = shareMessage(await shareProduct(foundProduct.title, window.location.href));
    if (!msg) return;
    setShareMsg(msg);
    setTimeout(() => setShareMsg(''), 2500);
  };

  const toggleFavorite = () => toggleFav(foundProduct.id);

  // Review form: saved as "pending"; an admin publishes it from /admin/reviews
  const { user, loading: authLoading } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSent, setReviewSent] = useState(false);
  const [sendingReview, setSendingReview] = useState(false);

  const sendReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || sendingReview) return;
    setReviewError('');
    if (!rating) {
      setReviewError('اختر عدد النجوم أولاً');
      return;
    }
    setSendingReview(true);
    const { error } = await createClient().from('reviews').insert({
      product_id: foundProduct.id,
      user_id: user.id,
      rating,
      comment: comment.trim() || null,
    });
    setSendingReview(false);
    if (error) {
      console.error('Error sending review:', error);
      setReviewError('تعذر إرسال التقييم، حاول مرة أخرى');
      return;
    }
    setRating(0);
    setComment('');
    setReviewSent(true);
  };

  const { addItem } = useCart();
  const router = useRouter();

  // Options (flavour, size…): option name → chosen value name
  const options: ProductOption[] = foundProduct.options ?? [];
  // An option with a single available value is picked for the shopper
  const [chosen, setChosen] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      options
        .map((o) => [o.name, o.values.filter((v) => v.available)] as const)
        .filter(([, vals]) => vals.length === 1)
        .map(([name, vals]) => [name, vals[0].name]),
    ),
  );
  const [optionError, setOptionError] = useState('');
  const chosenList: ChosenOptions = options.filter((o) => chosen[o.name]).map((o) => ({ name: o.name, value: chosen[o.name] }));
  const extra = options.reduce((sum, o) => sum + (o.values.find((v) => v.name === chosen[o.name])?.price ?? 0), 0);
  const price = product.currentPrice + extra;
  const oldPrice = product.oldPrice ? product.oldPrice + extra : undefined;
  const soldOut = product.inStock === false;

  const pickOption = (o: ProductOption, value: string) => {
    setChosen((c) => ({ ...c, [o.name]: value }));
    setOptionError('');
    const img = o.values.find((v) => v.name === value)?.image;
    if (img) {
      const at = product.images.indexOf(img);
      if (at >= 0) setActiveImageIndex(at);
    }
  };

  const handleDecreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncreaseQty = () => {
    if (quantity < 10) setQuantity(quantity + 1);
  };

  /** Adds this product with the chosen options; false when something must be picked first. */
  const addThisProduct = (count: number) => {
    if (soldOut) return false;
    const missing = options.find((o) => o.required && !chosen[o.name]);
    if (missing || optionsExtra(options, chosenList) === null) {
      setOptionError(missing ? `اختر ${missing.name} أولاً` : 'هذا الاختيار غير متوفر حالياً');
      document.getElementById('product-options')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    for (let i = 0; i < count; i++) {
      addItem({
        id: cartLineId(String(product.id), chosenList),
        productId: String(product.id),
        options: chosenList.length ? chosenList : undefined,
        title: product.title,
        image: product.image,
        currentPrice: price,
        oldPrice,
      });
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!addThisProduct(quantity)) return;
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (addThisProduct(quantity)) router.push('/cart');
  };

  // Get related products for bundle and slider — these are passed in from the Server Component
  const relatedProducts = ALL_PRODUCTS.filter((p: any) => p.id !== product.id).slice(0, 4);
  // Only products that can go straight into the cart (in stock, nothing to pick)
  type BundleProduct = { id: string; title: string; image: string; currentPrice: number; oldPrice?: number; inStock?: boolean; needsChoice?: boolean };
  const bundleProducts = (ALL_PRODUCTS as BundleProduct[])
    .filter((p) => p.id !== product.id && p.inStock !== false && !p.needsChoice)
    .slice(0, 3);
  const description = descriptionParagraphs(product.description);

  const handleAddBundle = () => {
    if (!addThisProduct(1)) return;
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
  }, price);

  return (
    <>
      <Header />
      <div className={styles.productContainer}>
        
        {/* 1. Breadcrumbs */}
        <div className={styles.breadcrumbs}>
          <span>
            <Link href="/">الرئيسية</Link> &nbsp;&nbsp;&lt;&nbsp;&nbsp;
            {product.category ? <Link href={product.category.href}>{product.category.name}</Link> : <Link href="/search?q=">جميع المنتجات</Link>}
            &nbsp;&nbsp;&lt;&nbsp;&nbsp;
          </span>
          {product.title}
        </div>

        {/* 2. Image Gallery with Brand Logo */}
        <div className={styles.imageSection}>
          {/* The store's own pictures (design/store-cards) already carry the logo, and their title sits under the plus. */}
          {!product.images[activeImageIndex]?.startsWith('/products/pack-') && (
            <img src="/logo.png" alt="Brand Logo" className={styles.brandLogo} />
          )}
          
          <div className={styles.mainImage}>
            <SmartImage src={product.images[activeImageIndex]} alt={product.title} fill sizes="(max-width: 800px) 100vw, 800px" priority />
            {!product.images[activeImageIndex]?.startsWith('/products/pack-') && (
              <div className={styles.badgePlus}><i className="fa-solid fa-plus"></i></div>
            )}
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
            {product.category ? (
              <Link href={product.category.href} className={styles.catValue}>{product.category.name}</Link>
            ) : (
              <Link href="/search?q=" className={styles.catValue}>جميع المنتجات</Link>
            )}
          </div>

          <div className={styles.priceRowTop}>
            <div className={styles.priceDisplayTop}>
              <span className={styles.currentPrice}>
                {price.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
              </span>
              {oldPrice && (
                <span className={styles.oldPrice}>
                  {oldPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
                </span>
              )}
            </div>
            <div className={styles.stockStatus} style={product.inStock === false ? { color: '#dc2626' } : undefined}>
              <span className={styles.dot} style={product.inStock === false ? { background: '#dc2626' } : undefined}></span>
              {product.inStock === false ? 'نفدت الكمية' : 'متوفر'}
            </div>
          </div>

          <div className={styles.actionCircles}>
            <button type="button" className={styles.circleBtn} onClick={handleShare} aria-label="مشاركة المنتج" title={shareMsg || 'مشاركة'}>
              <i className={shareMsg ? 'fa-solid fa-check' : 'fa-solid fa-share-nodes'}></i>
            </button>
            <button
              type="button"
              className={styles.circleBtn}
              onClick={toggleFavorite}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              style={isFavorite ? { color: '#ef4444' } : undefined}
            >
              <i className={isFavorite ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}></i>
            </button>
            {shareMsg && <span role="status" style={{ fontSize: '.8rem', color: 'var(--primary-dark)', alignSelf: 'center' }}>{shareMsg}</span>}
          </div>

          <div className={styles.purchasesStat}>
            عدد مرات الشراء + {product.purchases} <i className="fa-solid fa-fire" style={{color: '#ef4444', marginRight: '6px'}}></i>
          </div>

          {options.length > 0 && (
            <div id="product-options" className={styles.options}>
              {options.map((o) => (
                <fieldset key={o.name} className={styles.optionGroup}>
                  <legend className={styles.optionLegend}>
                    {o.name}
                    {o.required && <span className={styles.optionRequired}> *</span>}
                    {chosen[o.name] && <span className={styles.optionChosen}>: {chosen[o.name]}</span>}
                  </legend>
                  <div className={styles.optionValues}>
                    {o.values.map((v) => {
                      const selected = chosen[o.name] === v.name;
                      return (
                        <button
                          key={v.name}
                          type="button"
                          className={`${styles.optionValue} ${selected ? styles.optionValueSelected : ''}`}
                          aria-pressed={selected}
                          disabled={!v.available}
                          onClick={() => pickOption(o, v.name)}
                          title={v.available ? undefined : 'غير متوفر'}
                        >
                          {v.image && <SmartImage src={v.image} alt="" width={36} height={36} sizes="36px" />}
                          <span>{v.name}</span>
                          {v.price > 0 && <span className={styles.optionPrice}>+{v.price.toLocaleString('ar-EG')} ر.س</span>}
                          {!v.available && <span className={styles.optionPrice}>(نفد)</span>}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
              {optionError && <p role="alert" className={styles.optionError}>{optionError}</p>}
            </div>
          )}
        </div>

        {description.length > 0 && (
          <section className={styles.descriptionSection} aria-labelledby="product-description-title">
            <h2 id="product-description-title" className={styles.sectionTitleRight}>وصف المنتج</h2>
            <div className={styles.descriptionText}>
              {description.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>
        )}

        {/* 4. Payment Options Banners */}
        <div className={styles.paymentBanners}>
          <TamaraWidget amount={price} />

          {TABBY ? <TabbyWidget amount={price} placement="product" /> : <div className={`${styles.banner} ${styles.tabbyBanner}`}>
            <div className={styles.bannerTextRight}>
              ابتداءً من <b>{(price / 4).toFixed(2)} ر.س/شهر</b> أو على 4 دفعات بدون فوائد. متوافق مع أحكام الشريعة. <span className={styles.linkBlue}>لمعرفة المزيد</span>
            </div>
            <div className={styles.tabbyLogoBox}>tabby</div>
          </div>}
        </div>

        {/* 5. Bottom Price & Payment Methods */}
        <div className={styles.bottomPriceDisplay}>
          <div className={styles.priceDisplayTop}>
            <span className={styles.currentPrice}>
              {price.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
            </span>
            {oldPrice && (
              <span className={styles.oldPrice}>
                {oldPrice.toLocaleString('ar-EG')} <span className={styles.currencySmall}>ر.س</span>
              </span>
            )}
          </div>
          <span className={styles.priceLabelBlack}>السعر</span>
        </div>

        <div className={styles.paymentMethodsGrid}>
          <div className={styles.tabbyLogoSmall}>tabby</div>
          <i className="fa-brands fa-cc-apple-pay" style={{ fontSize: '30px', color: '#111' }} aria-label="Apple Pay" />
          <i className="fa-brands fa-cc-visa" style={{ fontSize: '30px', color: '#1a1f71' }} aria-label="Visa" />
          <i className="fa-brands fa-cc-mastercard" style={{ fontSize: '30px', color: '#eb001b' }} aria-label="Mastercard" />
          <span style={{ fontWeight: 800, fontSize: '.95rem', color: '#111' }}>مدى</span>
        </div>
        <div className={styles.handCardIcon}>
          <i className="fa-solid fa-hand-holding-dollar" style={{ fontSize: '28px', color: 'var(--primary)' }} aria-label="الدفع عند الاستلام" />
        </div>

        {/* 6. Bundle Section (كمّل طلبك) */}
        {!soldOut && bundleProducts.length > 0 && (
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
        )}

        {/* 7. Reviews */}
        <div className={styles.commentSection}>
          <h3 className={styles.sectionTitleRight}>تقييمات العملاء</h3>
          {reviews.length > 0 ? (
            <ul className={styles.reviewList}>
              {reviews.map((r) => (
                <li key={r.id} className={styles.reviewItem}>
                  <div className={styles.reviewMeta}>
                    <span className={styles.reviewStars} role="img" aria-label={`${r.rating} من 5`}>
                      {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= r.rating ? 'fa-solid fa-star' : 'fa-regular fa-star'}></i>)}
                    </span>
                    <span>{r.date}</span>
                  </div>
                  {r.comment && <p className={styles.reviewText}>{r.comment}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.reviewNote}>لا توجد تقييمات لهذا المنتج بعد.</p>
          )}

          {authLoading ? (
            <p className={styles.reviewNote} role="status">جارٍ التحقق من الحساب…</p>
          ) : !user ? (
            <>
              <p className={styles.reviewNote}>سجّل الدخول لتقييم هذا المنتج.</p>
              <Link href={`/login?next=/product/${product.id}`} className={styles.sendBtn}>تسجيل الدخول</Link>
            </>
          ) : reviewSent ? (
            <p className={styles.reviewSuccess} role="status">شكراً لك، وصلنا تقييمك وسيظهر هنا بعد مراجعته.</p>
          ) : (
            <form onSubmit={sendReview} noValidate>
              <fieldset className={styles.ratingField}>
                <legend>تقييمك للمنتج</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className={styles.ratingStar}>
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      checked={rating === n}
                      onChange={() => { setRating(n); setReviewError(''); }}
                      aria-label={`${n} من 5`}
                    />
                    <i className={n <= rating ? 'fa-solid fa-star' : 'fa-regular fa-star'} aria-hidden="true"></i>
                  </label>
                ))}
              </fieldset>
              <div className={styles.textareaWrapper}>
                <textarea
                  className={styles.commentBox}
                  placeholder="شاركنا رأيك في المنتج (اختياري)"
                  aria-label="رأيك في المنتج"
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>
                <i className="fa-regular fa-face-smile" style={{position: 'absolute', top: '15px', right: '15px', color: '#666'}}></i>
              </div>
              {reviewError && <p role="alert" className={`${styles.optionError} ${styles.reviewError}`}>{reviewError}</p>}
              <button type="submit" className={styles.sendBtn} disabled={sendingReview}>
                {sendingReview ? 'جارٍ الإرسال…' : 'إرسال'}
              </button>
            </form>
          )}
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
            <button className={styles.buyNowBtn} onClick={handleBuyNow} disabled={soldOut}>
              <i className="fa-solid fa-wallet"></i> اشتري الآن
            </button>
            <button
              className={`${styles.addCartBtn} ${cartAdded ? styles.addCartBtnAdded : ''}`}
              onClick={handleAddToCart}
              disabled={soldOut}
            >
              {soldOut ? (
                'نفدت الكمية'
              ) : cartAdded ? (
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
