import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './QuickViewDrawer.module.css';
import { shareProduct, shareMessage, toggleFavorite, useIsFavorite } from '@/lib/productActions';

interface QuickViewDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id?: string;
    title: string;
    image: string;
    currentPrice: number;
    oldPrice?: number;
  };
}

export default function QuickViewDrawer({ isOpen, onClose, product }: QuickViewDrawerProps) {
  const [quantity, setQuantity] = useState(1);
  const [shareMsg, setShareMsg] = useState('');
  const isFavorite = useIsFavorite(product.id);

  // Reset quantity when drawer opens
  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
    }
  }, [isOpen, product.id]);

  const handleDecreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncreaseQty = () => {
    if (quantity < 10) setQuantity(quantity + 1);
  };

  const productUrl = `/product/${product.id || '1'}`;

  const handleShare = async () => {
    const msg = shareMessage(await shareProduct(product.title, new URL(productUrl, window.location.origin).href));
    if (!msg) return;
    setShareMsg(msg);
    setTimeout(() => setShareMsg(''), 2500);
  };

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.open : ''}`}
        onClick={onClose}
      />
      <div className={`${styles.drawer} ${isOpen ? styles.open : ''}`}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="إغلاق">
          &times;
        </button>

        <div className={styles.content}>
          <div className={styles.logo}>
            <img src="/logo.png" alt="نحو الرشاقة" />
          </div>

          <div className={styles.imageWrap}>
            <img src={product.image} alt={product.title} />
          </div>

          <div className={styles.actionsRow}>
            {shareMsg && <span role="status" className={styles.actionMsg}>{shareMsg}</span>}
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => product.id && toggleFavorite(product.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              style={isFavorite ? { color: '#ef4444', borderColor: '#ef4444' } : undefined}
            >
              <i className={isFavorite ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}></i>
            </button>
            <button type="button" className={styles.iconBtn} onClick={handleShare} aria-label="مشاركة المنتج" title={shareMsg || 'مشاركة'}>
              <i className={shareMsg ? 'fa-solid fa-check' : 'fa-solid fa-share-nodes'}></i>
            </button>
          </div>

          <div className={styles.titleSection}>
            <h2 className={styles.title}>{product.title}</h2>
            <div className={styles.stats}>
              <i className="fa-solid fa-fire"></i>
              <span>تم شراءه + 4</span>
            </div>

            <div className={styles.priceWrap}>
              <span className={styles.currentPrice}>
                {product.currentPrice.toLocaleString('ar-EG')} ر.س
              </span>
              {product.oldPrice && (
                <span className={styles.oldPrice}>
                  {product.oldPrice.toLocaleString('ar-EG')} ر.س
                </span>
              )}
            </div>
          </div>

          <Link href={productUrl} className={styles.readMore} onClick={onClose}>
            قراءة المزيد
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </Link>

          <div className={styles.bottomAction}>
            <div className={styles.qtyRow}>
              <span className={styles.qtyLabel}>الكمية</span>
              <div className={styles.qtyControl}>
                <button className={styles.qtyBtn2} onClick={handleIncreaseQty}>+</button>
                <span className={styles.qtyValue}>{quantity}</span>
                <button className={styles.qtyBtn} onClick={handleDecreaseQty}>-</button>
              </div>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.qtyLabel}>السعر</span>
              <span className={styles.totalPrice}>
                {(product.currentPrice * quantity).toLocaleString('ar-EG')} ر.س
              </span>
            </div>

            <button className={styles.addBtn}>
              أضف للسلة
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
