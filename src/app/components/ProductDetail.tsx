import { useState, useMemo, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ShoppingCart, Star, Shield, Truck, RefreshCw, Check, X } from 'lucide-react';
import type { Product } from '../data/products';
import { getVariants } from '../data/productVariants';
import type { ProductVariant } from '../data/productVariants';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { fetchProductByHandle } from '../data/shopify';
import { getFostPrice, getMemberPrice, getMemberPriceOverride, setMemberPriceFromShopify, SHOW_MEMBER_PRICE_TO_GUESTS } from '../data/pricing';
import luckyDrawImg from '../../imports/rubyoung-lucky-draw.jpg';
import { useFlashSaleActive, getFlashPrice, FLASH_SALE_VARIANT_SCOPE } from '../data/flashSale';
import { getCampaignDeal } from '../data/campaignDeals';

// Variant lookups are keyed by SKU, not by option display values. Option
// values (e.g. a colour name) can drift between the static
// productVariants.ts snapshot and live Shopify — one Edizard product had
// its Black option cleaned up in Shopify Admin from a broken "black-1" to
// "Black" after productVariants.ts was last generated, so the static file
// still says "black-1" while live Shopify says "Black". Matching on that
// string silently fails and the item gets added to cart with no
// shopifyVariantId at all ("Variant not linked to Shopify"). SKU doesn't
// have this problem — it's the one identifier both sides are expected to
// agree on, and changing it would break Shopify's own inventory tracking,
// so it's for practical purposes stable. `sku.ts` in both shopify.ts's
// GraphQL queries and productVariants.ts's static data now carry it.
function skuKey(sku: string | null | undefined): string {
  return sku && sku.trim() !== '' ? sku : 'default';
}

type ProductDetailProps = {
  product: Product;
  onBack: () => void;
  onCheckout?: () => void;
};

const RUBYOUNG_SPIN_HANDLES = ['rubyoung-spin'];

export function ProductDetail({ product, onBack, onCheckout }: ProductDetailProps) {
  const { user } = useAuth();
  const isFostMember = Boolean(user);
  // Member prices are shown to guests too (sign-up hook, same as MY site);
  // checkout requires sign-up, so the member price is what they'll pay.
  const memberPricing = isFostMember || SHOW_MEMBER_PRICE_TO_GUESTS;
  const memberPriceOverride = getMemberPriceOverride(product.handle);
  const flashSaleActive = useFlashSaleActive();
  const flashSalePrice = getFlashPrice(product.handle);
  const [activeImg, setActiveImg] = useState(0);
  // Swipe support for the product gallery on touch devices — the prev/next
  // arrows are hover-only (opacity-0 group-hover:opacity-100), which never
  // triggers on mobile, so touch users previously had to tap each thumbnail
  // individually. touchStartX/touchDeltaX track the drag; a swipe past
  // SWIPE_THRESHOLD_PX advances/retreats activeImg on touch end.
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);
  const [qty, setQty] = useState(1);
  const [selectedOption1, setSelectedOption1] = useState<string | null>(null);
  const [selectedOption2, setSelectedOption2] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showLuckyDraw, setShowLuckyDraw] = useState(false);

  // If this product's flash deal is scoped to one specific variant (e.g.
  // Hohem's Kit, not the base MT3 Pro), only show the flash price once
  // that exact variant is selected. Products with no scope entry (e.g.
  // Looki L1) behave as before — the deal applies regardless of variant.
  const requiredVariantForFlash = FLASH_SALE_VARIANT_SCOPE[product.handle];
  const variantMatchesFlashScope = !requiredVariantForFlash || selectedOption1 === requiredVariantForFlash;
  const showFlashPrice = isFostMember && flashSaleActive && flashSalePrice !== undefined && variantMatchesFlashScope;
  const campaignDeal = getCampaignDeal(product.handle);
  const showCampaignPrice = !showFlashPrice && Boolean(campaignDeal);

  const { addItem, items: cartItems } = useCart();
  const [shopifyVariants, setShopifyVariants] = useState<Record<string, string>>({});
  const [shopifyAvailability, setShopifyAvailability] = useState<Record<string, boolean>>({});
  const [shopifyQuantity, setShopifyQuantity] = useState<Record<string, number | null>>({});
  // Live per-variant price/compareAtPrice, keyed by SKU — the static
  // productVariants.ts price field goes stale the moment a price is
  // changed in Shopify (e.g. via the campaign price-update script) without
  // that static snapshot being regenerated. This mirrors the same
  // SKU-based approach used for shopifyVariants above, for the same
  // reason: SKU is stable, the static file is not.
  const [shopifyPrices, setShopifyPrices] = useState<Record<string, number>>({});
  const [shopifyCompareAtPrices, setShopifyCompareAtPrices] = useState<Record<string, number | null>>({});
  const [variantsLoaded, setVariantsLoaded] = useState(false);
  // Variant list built from live Shopify data. Only used when the product
  // has no entry in the static productVariants.ts snapshot — e.g. a
  // product created in Shopify after that file was last generated (TDM Neo
  // was one). Without this, a new product with real Color/Size variants
  // shows no option picker at all, and no variant can be linked for checkout.
  const [liveVariantList, setLiveVariantList] = useState<ProductVariant[]>([]);
  const [liveGallery, setLiveGallery] = useState<string[] | null>(null);
  const [liveVariantImages, setLiveVariantImages] = useState<Record<string, string>>({});
  const [stockWarning, setStockWarning] = useState<{ requested: number; available: number; intent: 'cart' | 'checkout' } | null>(null);

  // Show lucky draw popup if arrived via QR (URL contains /products/)
  useEffect(() => {
    const isRubyoungSpin = RUBYOUNG_SPIN_HANDLES.includes(product.handle);
    if (isRubyoungSpin) {
      const timer = setTimeout(() => setShowLuckyDraw(true), 500);
      return () => clearTimeout(timer);
    }
  }, [product.handle]);

  // Fetch Shopify variant GIDs + live stock status + live price for
  // checkout, sold-out display, and accurate pricing. The static
  // productVariants.ts data doesn't carry current stock OR current price —
  // both go stale independently of each other, so both need a live
  // override, not just availability.
  useEffect(() => {
    let cancelled = false;
    setLiveGallery(null);
    setLiveVariantImages({});
    setLiveVariantList([]);
    setVariantsLoaded(false);
    fetchProductByHandle(product.handle).then(sp => {
      if (cancelled) return;
      if (!sp) { setVariantsLoaded(true); return; }
      // Refresh this product's member price from Shopify (metafield
      // custom.member_price) before the state updates below re-render.
      setMemberPriceFromShopify(sp.handle, sp.memberPrice?.value);
      setLiveGallery(sp.images.edges.map(({ node }) => node.url));
      const imageMap: Record<string, string> = {};
      const idMap: Record<string, string> = {};
      const availMap: Record<string, boolean> = {};
      const qtyMap: Record<string, number | null> = {};
      const priceMap: Record<string, number> = {};
      const compareAtMap: Record<string, number | null> = {};
      sp.variants.edges.forEach(({ node }) => {
        const key = skuKey(node.sku);
        if (node.image?.url) imageMap[key] = node.image.url;
        idMap[key] = node.id;
        availMap[key] = node.availableForSale;
        qtyMap[key] = node.quantityAvailable ?? null;
        priceMap[key] = parseFloat(node.price.amount);
        compareAtMap[key] = node.compareAtPrice ? parseFloat(node.compareAtPrice.amount) : null;
        // Also register every variant under its own GID. Live-built variants
        // (see liveVariantList) fall back to the GID as their key when the
        // variant has no SKU, so several SKU-less variants don't all collide
        // on the single 'default' key.
        idMap[node.id] = node.id;
        if (node.image?.url) imageMap[node.id] = node.image.url;
        availMap[node.id] = node.availableForSale;
        qtyMap[node.id] = node.quantityAvailable ?? null;
        priceMap[node.id] = parseFloat(node.price.amount);
        compareAtMap[node.id] = node.compareAtPrice ? parseFloat(node.compareAtPrice.amount) : null;
      });
      // Build a variant list from live data, for products missing from the
      // static snapshot. A lone "Default Title" variant means no real
      // options, so nothing to pick in that case.
      const edges = sp.variants.edges;
      const hasRealOptions = edges.length > 1 ||
        edges.some(({ node }) => node.selectedOptions?.some(o => o.name !== 'Title'));
      if (hasRealOptions) {
        setLiveVariantList(edges.map(({ node }) => {
          const [o1, o2] = node.selectedOptions ?? [];
          return {
            option1Name: o1?.name ?? null,
            option1Value: o1?.value ?? node.title,
            option2Name: o2?.name,
            option2Value: o2?.value,
            price: parseFloat(node.price.amount),
            image: node.image?.url,
            sku: node.sku && node.sku.trim() !== '' ? node.sku : node.id,
          };
        }));
      }
      // Single-variant products (no colour/size choices) are often absent
      // from productVariants.ts entirely, so selectedVariant never gets
      // set and the app-side lookup always falls back to the literal key
      // 'default'. The live SKU keying above alone can't satisfy that
      // fallback, since Shopify assigns a real SKU even to a lone
      // "Default Title" variant — so also register that one variant under
      // 'default' explicitly, letting both fallback paths agree the same
      // way they used to before matching switched to SKU-based keys.
      if (sp.variants.edges.length === 1) {
        const only = sp.variants.edges[0].node;
        idMap['default'] = only.id;
        if (only.image?.url) imageMap['default'] = only.image.url;
        availMap['default'] = only.availableForSale;
        qtyMap['default'] = only.quantityAvailable ?? null;
        priceMap['default'] = parseFloat(only.price.amount);
        compareAtMap['default'] = only.compareAtPrice ? parseFloat(only.compareAtPrice.amount) : null;
      }
      setLiveVariantImages(imageMap);
      setShopifyVariants(idMap);
      setShopifyAvailability(availMap);
      setShopifyQuantity(qtyMap);
      setShopifyPrices(priceMap);
      setShopifyCompareAtPrices(compareAtMap);
      setVariantsLoaded(true);
    }).catch(() => { if (!cancelled) setVariantsLoaded(true); });
    return () => { cancelled = true; };
  }, [product.handle]);

  const staticVariants = useMemo(() => getVariants(product.handle), [product.handle]);
  const variants = useMemo(
    () => (staticVariants.length > 0 ? staticVariants : liveVariantList),
    [staticVariants, liveVariantList]
  );

  // Default to the first listed variant option so the price shown reflects
  // an actual variant right away, instead of falling back to the base
  // product.price until the customer manually picks one.
  useEffect(() => {
    if (variants.length > 0 && selectedOption1 === null) {
      setSelectedOption1(variants[0].option1Value);
      if (variants[0].option2Value) {
        setSelectedOption2(variants[0].option2Value);
      }
    }
  }, [variants]);

  const option1Name = variants[0]?.option1Name ?? null;
  const option2Name = variants[0]?.option2Name ?? null;

  const option1Values = useMemo(() =>
    [...new Set(variants.map(v => v.option1Value))] as string[],
    [variants]
  );

  const option2Values = useMemo(() => {
    const base = selectedOption1
      ? variants.filter(v => v.option1Value === selectedOption1)
      : variants;
    return [...new Set(
      base.map(v => v.option2Value).filter((v): v is string => Boolean(v))
    )] as string[];
  }, [variants, selectedOption1]);

  const selectedVariant = useMemo(() => {
    if (!selectedOption1) return null;
    return variants.find(v =>
      v.option1Value === selectedOption1 &&
      (!selectedOption2 || v.option2Value === selectedOption2)
    ) ?? null;
  }, [variants, selectedOption1, selectedOption2]);

  // Live price always wins once loaded — the static productVariants.ts
  // price field is a point-in-time snapshot and goes stale the moment a
  // price changes in Shopify (exactly what happened after the campaign
  // price-update script ran: static file still said $35, live Shopify
  // already said $19). Before the live fetch resolves, fall back to the
  // static/base price so something reasonable shows immediately rather
  // than a blank state.
  const liveVariantKey = skuKey(selectedVariant?.sku);
  const livePrice = shopifyPrices[liveVariantKey];
  const liveCompareAtPrice = shopifyCompareAtPrices[liveVariantKey];
  const activePrice = livePrice ?? (selectedVariant ? selectedVariant.price : product.price);

  // Same live-wins-over-stale-static logic for the strikethrough/discount
  // shown in the default (non-flash, non-campaign, non-FOST) price
  // branch — previously always compared product.comparePrice/product.price
  // (the base product's default variant, ignoring whichever variant the
  // customer actually has selected), which had the same staleness problem
  // as activePrice did.
  const effectiveComparePrice = liveCompareAtPrice ?? product.comparePrice;
  const hasDiscount = Boolean(effectiveComparePrice && effectiveComparePrice > activePrice);
  const discountPct = hasDiscount
    ? Math.round(((effectiveComparePrice! - activePrice) / effectiveComparePrice!) * 100)
    : 0;

  const getVariantImage = (variant: (typeof variants)[number] | undefined): string | undefined => {
    if (!variant) return undefined;
    return liveVariantImages[skuKey(variant.sku)] ?? (liveGallery === null ? variant.image : undefined);
  };

  const allImages = useMemo(() => {
    const gallery = liveGallery ?? product.images;
    const variantImgs = variants.map(v => liveVariantImages[skuKey(v.sku)] ?? (liveGallery === null ? v.image : undefined))
      .filter((img): img is string => Boolean(img));
    return [...new Set([...gallery, ...variantImgs])];
  }, [liveGallery, liveVariantImages, product.images, variants]);

  useEffect(() => { setActiveImg(0); }, [product.handle]);
  useEffect(() => { setActiveImg(i => Math.min(i, Math.max(0, allImages.length - 1))); }, [allImages]);

  const isColourOption = (name: string | null) =>
    name?.toLowerCase().includes('color') || name?.toLowerCase().includes('colour');

  // A swatch is "sold out" only once we've actually loaded live Shopify data
  // and confirmed every combo containing this value is unavailable — before
  // the fetch resolves, we treat everything as available to avoid a flash
  // of grey swatches on first paint.
  const SWIPE_THRESHOLD_PX = 40;

  function handleGalleryTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  }

  function handleGalleryTouchMove(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  }

  function handleGalleryTouchEnd() {
    if (allImages.length > 1 && Math.abs(touchDeltaX.current) > SWIPE_THRESHOLD_PX) {
      if (touchDeltaX.current < 0) {
        setActiveImg((i) => (i + 1) % allImages.length); // swiped left → next
      } else {
        setActiveImg((i) => (i - 1 + allImages.length) % allImages.length); // swiped right → prev
      }
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  }

  function isOption1ValueAvailable(val: string): boolean {
    if (!variantsLoaded || Object.keys(shopifyAvailability).length === 0) return true;
    const matching = variants.filter(v => v.option1Value === val);
    return matching.some(v => shopifyAvailability[skuKey(v.sku)] ?? shopifyAvailability['default'] ?? true);
  }

  function isOption2ValueAvailable(val: string): boolean {
    if (!variantsLoaded || Object.keys(shopifyAvailability).length === 0) return true;
    const matching = variants.filter(v =>
      (!selectedOption1 || v.option1Value === selectedOption1) && v.option2Value === val
    );
    return matching.some(v => shopifyAvailability[skuKey(v.sku)] ?? shopifyAvailability['default'] ?? true);
  }

  // Whether the exact currently-selected combo is in stock — this is what
  // gates the Add to Cart / Buy Now buttons.
  const selectedVariantAvailable = useMemo(() => {
    if (!variantsLoaded || Object.keys(shopifyAvailability).length === 0) return true;
    const key = skuKey(selectedVariant?.sku);
    return shopifyAvailability[key] ?? shopifyAvailability['default'] ?? true;
  }, [selectedVariant, shopifyAvailability, variantsLoaded]);

  // The actual stock count for the selected variant, if Shopify exposes it
  // (requires "quantity available" visibility enabled on the Storefront API
  // channel in Shopify Admin — Settings → Apps and sales channels →
  // Headless → Configure). `null` means "not tracked / not exposed", in
  // which case we don't block on it and let Shopify's cart be the final
  // check, same as before.
  const maxQtyAvailable = useMemo(() => {
    const key = skuKey(selectedVariant?.sku);
    return shopifyQuantity[key] ?? shopifyQuantity['default'] ?? null;
  }, [selectedVariant, shopifyQuantity]);

  // How many of this exact product + variant combo are already sitting in
  // the cart from a previous add. Without this, two separate adds of 1
  // each would both pass the stock check individually, even though
  // together they exceed what's actually in stock — the check needs to
  // look at the total, not just the newly-requested amount in isolation.
  const alreadyInCartQty = useMemo(() => {
    return cartItems
      .filter(i =>
        i.product.handle === product.handle &&
        i.selectedOption1 === selectedOption1 &&
        i.selectedOption2 === selectedOption2
      )
      .reduce((sum, i) => sum + i.qty, 0);
  }, [cartItems, product.handle, selectedOption1, selectedOption2]);

  function handleOption1Select(val: string) {
    setSelectedOption1(val);
    setSelectedOption2(null);
    if (isColourOption(option1Name)) {
      const v = variants.find(vv => vv.option1Value === val && getVariantImage(vv));
      if (getVariantImage(v)) {
        const idx = allImages.indexOf(getVariantImage(v)!);
        if (idx !== -1) setActiveImg(idx);
      }
    }
  }

  function handleOption2Select(val: string) {
    setSelectedOption2(val);
    const v = variants.find(vv =>
      (!selectedOption1 || vv.option1Value === selectedOption1) &&
      vv.option2Value === val &&
      getVariantImage(vv)
    );
    if (getVariantImage(v)) {
      const idx = allImages.indexOf(getVariantImage(v)!);
      if (idx !== -1) setActiveImg(idx);
    }
  }

  const needsOption1 = variants.length > 0 && option1Name && option1Name !== 'Title';
  const needsOption2 = option2Values.length > 0 && option2Name;

  // The Shopify variant GID for the current selection, or null if it can't
  // be linked (yet). Items without one cannot go through Shopify checkout.
  function currentVariantId(): string | null {
    const key = skuKey(selectedVariant?.sku);
    return shopifyVariants[key] || shopifyVariants['default'] || null;
  }

  function getMissingOptionsMessage(): string | null {
    // Previously the customer could tap Add to Cart before the live Shopify
    // fetch had finished; the item then went into the cart with no variant
    // ID ("Variant not linked to Shopify") and could never be checked out.
    if (!variantsLoaded) {
      return 'Loading product details, please try again in a moment.';
    }
    if (needsOption1 && !selectedOption1 && needsOption2 && !selectedOption2) {
      return `Please select a ${option1Name} and ${option2Name} before adding to cart.`;
    }
    if (needsOption1 && !selectedOption1) {
      return `Please select a ${option1Name} before adding to cart.`;
    }
    if (needsOption2 && !selectedOption2) {
      return `Please select a ${option2Name} before adding to cart.`;
    }
    if (!selectedVariantAvailable) {
      return 'Sorry, this option is currently out of stock.';
    }
    if (!currentVariantId()) {
      return 'Sorry, this item is not available for online checkout right now.';
    }
    return null;
  }

  function handleAddToCart() {
    const error = getMissingOptionsMessage();
    if (error) {
      setValidationError(error);
      setTimeout(() => setValidationError(null), 3500);
      return;
    }
    // Check actual stock before adding — previously the quantity selector
    // had no idea how many units were really in stock, so a customer could
    // request more than was available; Shopify's real cart would then
    // silently cap the quantity down with no explanation shown anywhere.
    // We also have to account for what's already in the cart from a prior
    // add — otherwise two separate adds of 1 each could each individually
    // pass the check while together exceeding actual stock.
    const remainingStock = maxQtyAvailable !== null ? Math.max(0, maxQtyAvailable - alreadyInCartQty) : null;
    if (remainingStock !== null && qty > remainingStock) {
      setStockWarning({ requested: qty, available: remainingStock, intent: 'cart' });
      return;
    }
    setValidationError(null);
    addItem({
      product,
      selectedOption1,
      selectedOption2,
      variantPrice: activePrice,
      variantImage: selectedVariant?.image ?? product.images[0],
      shopifyVariantId: currentVariantId(),
      qty,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }

  function handleBuyNow() {
    const error = getMissingOptionsMessage();
    if (error) {
      setValidationError(error);
      setTimeout(() => setValidationError(null), 3500);
      return;
    }
    const remainingStock = maxQtyAvailable !== null ? Math.max(0, maxQtyAvailable - alreadyInCartQty) : null;
    if (remainingStock !== null && qty > remainingStock) {
      setStockWarning({ requested: qty, available: remainingStock, intent: 'checkout' });
      return;
    }
    setValidationError(null);
    addItem({
      product,
      selectedOption1,
      selectedOption2,
      variantPrice: activePrice,
      variantImage: selectedVariant?.image ?? product.images[0],
      shopifyVariantId: currentVariantId(),
      qty,
    });
    onCheckout?.();
  }

  // After the customer confirms the popup, either lower the quantity to
  // what's actually available and proceed, or cancel entirely.
  function confirmAddAvailableQty() {
    if (!stockWarning) return;
    const clampedQty = stockWarning.available;
    const intent = stockWarning.intent;
    setStockWarning(null);
    if (clampedQty < 1) return; // nothing left to add
    setQty(clampedQty);
    addItem({
      product,
      selectedOption1,
      selectedOption2,
      variantPrice: activePrice,
      variantImage: selectedVariant?.image ?? product.images[0],
      shopifyVariantId: currentVariantId(),
      qty: clampedQty,
    });
    if (intent === 'checkout') onCheckout?.();
    else {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  }

  const PRODUCT_VIDEOS: Record<string, { videoId: string; title: string; start?: number }> = {
    'looki-l1': { videoId: 'KHjibXAMLxI', title: 'Looki L1 video', start: 1 },
    'dometic-cfx5-35-performance-compressor-cooler': { videoId: 'YV7fcGkof0I', title: 'Dometic CFX5 35 video' },
    'polaroid-now-instant-camera-gen3': { videoId: 'IeAajXkrRgQ', title: 'Polaroid Now+ Gen3 video' },
    'skullcandy-crusher-anc-2-wireless-headphones': { videoId: 'uOqvYKwIeP4', title: 'Skullcandy Crusher ANC 2 video' },
    'pre-order-larq-bottle-purevis-2-self-cleaning-1000ml': { videoId: 'Lmi5XBA-PhA', title: 'LARQ Bottle PureVis 2 video' },
    'arzopa-d10-10-1-digital-photo-frame': { videoId: '_Hbar0aUjis', title: 'Arzopa D10 video' },
    'kospet-tank-t4-smartwatch-black-silver': { videoId: 'bQnmql1c3W0', title: 'KOSPET Tank T4 video' },
    'skullcandy-aivator-900-anc-wireless-over-ear': { videoId: 'kV191TVHsJo', title: 'Skullcandy Aviator 900 ANC video' },
  };
  const productVideo = PRODUCT_VIDEOS[product.handle];

  return (
    <div className="min-h-screen bg-white">

      {/* Stock warning popup — shown instead of silently letting Shopify
          cap the quantity down at checkout with no explanation */}
      {stockWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <button
              onClick={() => setStockWarning(null)}
              className="absolute top-3 right-3 w-8 h-8 bg-neutral-100 hover:bg-neutral-200 rounded-full flex items-center justify-center transition"
            >
              <X size={16} className="text-neutral-600" />
            </button>
            <h2 className="text-lg font-bold text-black mb-2">Limited stock</h2>
            {stockWarning.available > 0 ? (
              <p className="text-sm text-neutral-600 mb-5">
                You asked for {stockWarning.requested}, but only {stockWarning.available} {stockWarning.available === 1 ? 'is' : 'are'} currently in stock. Would you like to add {stockWarning.available} instead?
              </p>
            ) : (
              <p className="text-sm text-neutral-600 mb-5">
                Sorry, this option just sold out and can't be added right now.
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setStockWarning(null)}
                className="flex-1 text-sm font-semibold text-neutral-600 border border-neutral-200 py-2.5 rounded-xl hover:bg-neutral-50 transition"
              >
                Cancel
              </button>
              {stockWarning.available > 0 && (
                <button
                  onClick={confirmAddAvailableQty}
                  className="flex-1 text-sm font-bold text-white bg-[#F16C10] hover:bg-[#d9610e] py-2.5 rounded-xl transition"
                >
                  Add {stockWarning.available}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lucky Draw Popup */}
      {showLuckyDraw && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden animate-fade-in">
            <button
              onClick={() => setShowLuckyDraw(false)}
              className="absolute top-3 right-3 z-10 w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow transition"
            >
              <X size={16} className="text-neutral-600" />
            </button>

            {/* Promo image */}
            <img
              src={luckyDrawImg}
              alt="Exclusive Offers"
              className="w-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />

            <div className="p-5">
              <h2 className="text-lg font-bold text-black mb-1">🎉 Congratulations!</h2>
              <p className="text-sm font-semibold text-[#F16C10] mb-3">Welcome to the OSTSOME × Rubyoung Lucky Draw! 🎟️</p>

              <p className="text-sm text-neutral-600 mb-3">We have 4 exciting prizes waiting for you:</p>
              <ul className="text-sm text-neutral-700 space-y-1 mb-4">
                <li>🎁 Free Gift</li>
                <li>🛍️ 1-for-1 Deal (Please select two items, then enter the code to redeem the offer)</li>
                <li>💵 $100 Voucher</li>
                <li>💳 $60 Voucher</li>
              </ul>

              <p className="text-sm font-semibold text-neutral-700 mb-2">Simply follow these steps:</p>
              <ol className="text-sm text-neutral-600 space-y-1 mb-5">
                <li>1. Scan the QR code.</li>
                <li>2. You'll be directed to the Rubyoung homepage.</li>
                <li>3. Tap <strong>Buy Now</strong>.</li>
                <li>4. Enter your shipping details and complete your order.</li>
              </ol>

              <button
                onClick={() => { setShowLuckyDraw(false); handleBuyNow(); }}
                className="w-full bg-black hover:bg-neutral-800 text-white font-bold py-3.5 rounded-xl transition-colors text-sm uppercase tracking-wide"
              >
                Buy Now
              </button>
              <button
                onClick={() => setShowLuckyDraw(false)}
                className="w-full mt-2 text-xs text-neutral-400 hover:text-neutral-600 py-2 transition-colors"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-[#F16C10] transition-colors"
        >
          <ChevronLeft size={16} />
          Back to Products
        </button>
      </div>

      {productVideo && (
        <div className="max-w-2xl mx-auto px-4 mb-8">
          <div className="relative w-full overflow-hidden rounded-2xl bg-neutral-50" style={{ aspectRatio: '16 / 9' }}>
            <iframe
              src={`https://www.youtube.com/embed/${productVideo.videoId}?${productVideo.start ? `start=${productVideo.start}&` : ''}autoplay=1&mute=1&playsinline=1`}
              title={productVideo.title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

          {/* Image Gallery */}
          <div className="flex flex-col gap-4">
            <div
              className="relative rounded-2xl overflow-hidden bg-neutral-50 border border-neutral-100 group touch-pan-y"
              style={{ aspectRatio: '1 / 1' }}
              onTouchStart={handleGalleryTouchStart}
              onTouchMove={handleGalleryTouchMove}
              onTouchEnd={handleGalleryTouchEnd}
            >
              <img
                src={allImages[activeImg] ?? product.images[0]}
                alt={product.title}
                className="w-full h-full object-contain p-8 transition-opacity duration-300"
                onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'; }}
              />
              {allImages.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg((i) => (i - 1 + allImages.length) % allImages.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white shadow rounded-full flex items-center justify-center text-black transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setActiveImg((i) => (i + 1) % allImages.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white shadow rounded-full flex items-center justify-center text-black transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-[#F16C10] text-white text-xs font-bold px-2.5 py-1 rounded-full">
                  -{discountPct}% OFF
                </div>
              )}
            </div>
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? 'border-[#F16C10]' : 'border-neutral-200 hover:border-neutral-400'}`}
                  >
                    <img
                      src={img}
                      alt={`View ${i + 1}`}
                      className="w-full h-full object-contain bg-neutral-50 p-1"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80'; }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xs font-bold text-[#F16C10] uppercase tracking-widest">{product.vendor}</span>
              <span className="text-xs text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">{product.category}</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-black leading-tight mb-4">{product.title}</h1>

            <div className="flex items-center gap-2 mb-5">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={14} className={s <= 4 ? 'text-amber-400 fill-amber-400' : 'text-neutral-200 fill-neutral-200'} />
                ))}
              </div>
              <span className="text-xs text-neutral-400">(24 reviews)</span>
            </div>

            {showFlashPrice ? (
              <div className="mb-1">
                <div className="mb-1.5">
                  <span className="text-[10px] font-bold text-white bg-gradient-to-r from-orange-500 to-pink-500 px-2 py-0.5 rounded-full uppercase tracking-wide animate-pulse">
                    Flash Deal — Ends 8PM
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-pink-500">
                    SGD {flashSalePrice!.toFixed(2)}
                  </span>
                  <span className="text-lg text-neutral-400 line-through">SGD {activePrice.toFixed(2)}</span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  FOST Friday Flash Deal price — applied automatically at checkout, while stock lasts.
                </p>
              </div>
            ) : showCampaignPrice ? (
              <div className="mb-1">
                <div className="mb-1.5">
                  <span className="text-[10px] font-bold text-white bg-[#F16C10] px-2 py-0.5 rounded-full uppercase tracking-wide">
                    {campaignDeal!.campaign === 'launch' ? 'Early Bird' : 'Clearance'}
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#F16C10]">
                    SGD {(memberPricing ? getFostPrice(campaignDeal!.promo) : campaignDeal!.promo).toFixed(2)}
                  </span>
                  <span className="text-lg text-neutral-400 line-through">
                    SGD {(memberPricing ? campaignDeal!.promo : campaignDeal!.srp).toFixed(2)}
                  </span>
                </div>
                {memberPricing && (
                  <p className="text-xs text-neutral-400 mt-1">Original price SGD {campaignDeal!.srp.toFixed(2)} — now with an extra 5% FOST member discount</p>
                )}
              </div>
            ) : memberPricing ? (
              <div className="mb-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#F16C10]">SGD {getMemberPrice(product.handle, activePrice).toFixed(2)}</span>
                  <span className="text-lg text-neutral-400 line-through">SGD {activePrice.toFixed(2)}</span>
                  <span className="text-[10px] font-bold text-white bg-[#F16C10] px-2 py-0.5 rounded-full uppercase tracking-wide">FOST Price</span>
                </div>
                {hasDiscount && memberPriceOverride === undefined && (
                  <p className="text-xs text-neutral-400 mt-1">Original price SGD {effectiveComparePrice!.toFixed(2)} — now with an extra 5% FOST member discount</p>
                )}
              </div>
            ) : (
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-3xl font-bold text-black">SGD {activePrice.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-lg text-neutral-400 line-through">SGD {effectiveComparePrice!.toFixed(2)}</span>
                )}
              </div>
            )}
            {!isFostMember && (
              <p className="text-xs text-[#F16C10] font-semibold mb-5">
                FOST member price — sign up free to check out at this price.
              </p>
            )}
            {isFostMember && <div className="mb-5" />}

            <p className="text-xs text-neutral-500 mb-6 bg-neutral-50 border border-neutral-100 rounded-lg px-3 py-2">
              Or 3 payments of <strong className="text-black">SGD {((showFlashPrice ? flashSalePrice! : showCampaignPrice ? (memberPricing ? getFostPrice(campaignDeal!.promo) : campaignDeal!.promo) : memberPricing ? getMemberPrice(product.handle, activePrice) : activePrice) / 3).toFixed(2)}</strong> with Atome. Taxes included.
            </p>

            {/* Option 1 */}
            {variants.length > 0 && option1Name && option1Name !== 'Title' && (
              <div className="mb-5">
                <label className={`text-xs font-semibold uppercase tracking-wide block mb-2 ${validationError && !selectedOption1 ? 'text-red-500' : 'text-neutral-600'}`}>
                  {option1Name}
                  {selectedOption1 && (
                    <span className="text-black normal-case tracking-normal font-normal ml-1">: {selectedOption1}</span>
                  )}
                  {validationError && !selectedOption1 && (
                    <span className="text-red-500 normal-case tracking-normal font-normal ml-1">— required</span>
                  )}
                </label>
                {isColourOption(option1Name) ? (
                  <div className="flex flex-wrap gap-2">
                    {option1Values.map((val) => {
                      const v = variants.find(vv => vv.option1Value === val && getVariantImage(vv));
                      const available = isOption1ValueAvailable(val);
                      return (
                        <button
                          key={val}
                          onClick={() => handleOption1Select(val)}
                          title={available ? val : `${val} — Sold out`}
                          className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                            selectedOption1 === val
                              ? 'border-[#F16C10] scale-110'
                              : 'border-neutral-200 hover:border-neutral-400'
                          } ${!available ? 'opacity-40 grayscale' : ''}`}
                        >
                          {getVariantImage(v) ? (
                            <img src={getVariantImage(v)} alt={val} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-[8px] text-neutral-400 p-0.5 text-center leading-tight">
                              {val}
                            </div>
                          )}
                          {!available && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/40">
                              <div className="w-full h-px bg-neutral-500 rotate-45" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {option1Values.map((val) => {
                      const available = isOption1ValueAvailable(val);
                      return (
                        <button
                          key={val}
                          onClick={() => handleOption1Select(val)}
                          title={available ? undefined : `${val} — Sold out`}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                            selectedOption1 === val
                              ? 'bg-black text-white border-black'
                              : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                          } ${!available ? 'opacity-40 line-through' : ''}`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Option 2 */}
            {option2Values.length > 0 && option2Name && (
              <div className="mb-5">
                <label className={`text-xs font-semibold uppercase tracking-wide block mb-2 ${validationError && !selectedOption2 ? 'text-red-500' : 'text-neutral-600'}`}>
                  {option2Name}
                  {selectedOption2 && (
                    <span className="text-black normal-case tracking-normal font-normal ml-1">: {selectedOption2}</span>
                  )}
                  {validationError && !selectedOption2 && (
                    <span className="text-red-500 normal-case tracking-normal font-normal ml-1">— required</span>
                  )}
                </label>
                {isColourOption(option2Name) ? (
                  <div className="flex flex-wrap gap-2">
                    {option2Values.map((val) => {
                      const v = variants.find(vv =>
                        (!selectedOption1 || vv.option1Value === selectedOption1) &&
                        vv.option2Value === val
                      );
                      const available = isOption2ValueAvailable(val);
                      return (
                        <button
                          key={val}
                          onClick={() => handleOption2Select(val)}
                          title={available ? val : `${val} — Sold out`}
                          className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                            selectedOption2 === val
                              ? 'border-[#F16C10] scale-110'
                              : 'border-neutral-200 hover:border-neutral-400'
                          } ${!available ? 'opacity-40 grayscale' : ''}`}
                        >
                          {getVariantImage(v) ? (
                            <img src={getVariantImage(v)} alt={val} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-[8px] text-neutral-400 p-0.5 text-center leading-tight">
                              {val}
                            </div>
                          )}
                          {!available && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/40">
                              <div className="w-full h-px bg-neutral-500 rotate-45" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {option2Values.map((val) => {
                      const available = isOption2ValueAvailable(val);
                      return (
                        <button
                          key={val}
                          onClick={() => setSelectedOption2(val)}
                          title={available ? undefined : `${val} — Sold out`}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                            selectedOption2 === val
                              ? 'bg-black text-white border-black'
                              : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                          } ${!available ? 'opacity-40 line-through' : ''}`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide block mb-2">Quantity</label>
              <div className="flex items-center border border-neutral-200 rounded-lg w-fit">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-black transition text-xl font-light">−</button>
                <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-black transition text-xl font-light">+</button>
              </div>
            </div>

            {validationError && (
              <div className="mb-3 flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium px-4 py-3 rounded-xl animate-pulse">
                <span className="text-base leading-none mt-0.5">⚠️</span>
                <span>{validationError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 mb-8">
              {(!product.availableForSale || (selectedOption1 !== null && !selectedVariantAvailable)) ? (
                <div className="w-full bg-neutral-100 text-neutral-400 font-bold py-4 rounded-xl flex items-center justify-center text-sm uppercase tracking-wide">
                  Sold Out
                </div>
              ) : (
                <>
                  <button
                    onClick={handleAddToCart}
                    className={`w-full font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all text-sm uppercase tracking-wide ${
                      addedToCart
                        ? 'bg-green-500 text-white'
                        : 'bg-[#F16C10] hover:bg-[#d9610e] text-white'
                    }`}
                  >
                    {addedToCart ? (
                      <><Check size={18} /> Added to Cart</>
                    ) : (
                      <><ShoppingCart size={18} /> Add to Cart</>
                    )}
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="w-full bg-black hover:bg-neutral-800 text-white font-bold py-4 rounded-xl transition-colors text-sm uppercase tracking-wide"
                  >
                    Buy Now
                  </button>
                </>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { icon: Truck, label: 'Free shipping', sub: 'Orders over SGD 150' },
                { icon: Shield, label: 'Warranty', sub: '1-year coverage' },
                { icon: RefreshCw, label: 'Easy returns', sub: '30-day policy' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center text-center p-3 bg-neutral-50 rounded-xl">
                  <Icon size={18} className="text-[#F16C10] mb-1.5" />
                  <span className="text-xs font-semibold text-black">{label}</span>
                  <span className="text-[10px] text-neutral-400 leading-tight">{sub}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-neutral-100 mb-6" />

            <div>
              <h2 className="text-sm font-bold text-black uppercase tracking-wide mb-4">About this product</h2>
              <div
                className="text-sm text-neutral-600 leading-relaxed product-description"
                dangerouslySetInnerHTML={{ __html: product.bodyHtml }}
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .product-description ul { list-style: disc; padding-left: 1.25rem; margin: 0.75rem 0; }
        .product-description li { margin-bottom: 0.25rem; }
        .product-description p { margin-bottom: 0.75rem; }
        .product-description h3 { font-weight: 700; margin: 1rem 0 0.5rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; }
        .product-description strong { color: #111; font-weight: 600; }
      `}</style>
    </div>
  );
}