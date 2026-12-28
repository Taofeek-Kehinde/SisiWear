// src/app/product/[slug]/page.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ShoppingCart,
    Heart,
    MessageCircle,
    Store as StoreIcon,
    PackageX,
    Check,
} from "lucide-react";
import { getProductBySlug } from "@/lib/api";
import { getSupabase } from "@/lib/supabase";
import type { Product, ProductVariant } from "@/types";
import { useCartStore } from "@/store/cartStore";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VariantSelector } from "@/components/product/VariantSelector";
import { PriceBlock } from "@/components/product/PriceBlock";
import { RatingStars } from "@/components/product/RatingStars";
import { ReviewList } from "@/components/product/ReviewList";
import { ReviewForm } from "@/components/product/ReviewForm";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import {
    RecentlyViewedRail,
    trackRecentlyViewed,
} from "@/components/product/RecentlyViewedRail";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import {
    getStockStatus,
    getStockLabel,
    buildWhatsAppUrl,
} from "@/lib/format";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { clsx } from "clsx";

type TabKey = "details" | "specs" | "feedback";

export default function ProductPage() {
    const params = useParams<{ slug: string }>();
    const router = useRouter();
    const slug = params?.slug ?? "";

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<TabKey>("details");
    const [reviewRefreshKey, setReviewRefreshKey] = useState(0);
    const [authOpen, setAuthOpen] = useState(false);
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    const addItem = useCartStore((s) => s.addItem);
    const cartItems = useCartStore((s) => s.items);

    useEffect(() => {
        let mounted = true;

        async function load() {
            setLoading(true);
            setError(null);
            const res = await getProductBySlug(slug);
            if (!mounted) return;

            if (res.error || !res.data) {
                setError(res.error ?? "Product not found");
                setProduct(null);
                setLoading(false);
                return;
            }

            const p = res.data;
            setProduct(p);
            trackRecentlyViewed(p.id);

            const active = (p.variants ?? []).filter((v) => v.is_active);
            const inStock = active.filter((v) => v.stock > 0);
            const pickPool = inStock.length > 0 ? inStock : active;
            const cheapest = [...pickPool].sort((a, b) => a.price - b.price)[0];
            setSelectedVariantId(cheapest?.id ?? null);

            setLoading(false);
        }

        if (slug) load();
        return () => {
            mounted = false;
        };
    }, [slug]);

    const selectedVariant: ProductVariant | null = useMemo(() => {
        if (!product || !selectedVariantId) return null;
        return (
            (product.variants ?? []).find((v) => v.id === selectedVariantId) ?? null
        );
    }, [product, selectedVariantId]);

    const stockStatus = getStockStatus(
        selectedVariant?.stock,
        selectedVariant?.low_stock_alert
    );
    const isOut = stockStatus === "out";

    const primaryImage = useMemo(() => {
        const images = product?.images ?? [];
        const primary = images.find((img) => img.is_primary);
        return primary?.image_url ?? images[0]?.image_url ?? null;
    }, [product?.images]);

    const inCart = selectedVariant
        ? cartItems.some((i) => i.variant_id === selectedVariant.id)
        : false;

    const handleAddToCart = () => {
        if (!product || !selectedVariant || selectedVariant.stock <= 0) return;

        addItem({
            variant_id: selectedVariant.id,
            product_id: product.id,
            product_slug: product.slug,
            name: product.name,
            image_url: primaryImage ?? "",
            store_id: selectedVariant.store_id,
            store_name: selectedVariant.store?.name ?? "",
            sku: selectedVariant.sku,
            size: selectedVariant.size,
            color: selectedVariant.color,
            density: selectedVariant.density,
            price: selectedVariant.price,
            old_price: selectedVariant.old_price,
            stock: selectedVariant.stock,
        });
        setActionMessage("Added to cart.");
    };

    const handleBuyNow = () => {
        if (!product || !selectedVariant || selectedVariant.stock <= 0) return;
        handleAddToCart();
        router.push("/cart");
    };

    const handleWishlist = async () => {
        const supabase = getSupabase();
        if (!supabase || !product) return;

        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
            setAuthOpen(true);
            return;
        }

        await supabase.from("wishlist").upsert({
            user_id: session.user.id,
            product_id: product.id,
        });
        setActionMessage("Saved to wishlist.");
    };

    const handleReviewSubmitted = () => {
        setReviewRefreshKey((key) => key + 1);
        getProductBySlug(slug).then((res) => {
            if (res.data) setProduct(res.data);
        });
    };

    const whatsappUrl = buildWhatsAppUrl(
        WHATSAPP_PRIMARY,
        product
            ? `Hello Bliss Wear, I have a question about ${product.name}.`
            : "Hello Bliss Wear, I have a question about a product."
    );

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <Skeleton className="w-full aspect-square rounded-2xl" />
                        <Skeleton className="h-6 w-2/3 mt-4" />
                        <Skeleton className="h-4 w-1/3 mt-2" />
                    </div>
                    <div>
                        <Skeleton className="h-64 w-full rounded-2xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="max-w-3xl mx-auto px-3 sm:px-4 py-10">
                <EmptyState
                    icon={PackageX}
                    title="Product unavailable"
                    description={error ?? "This product could not be found."}
                    action={
                        <Link href="/category/all">
                            <Button>Browse Products</Button>
                        </Link>
                    }
                />
            </div>
        );
    }

    const specsEntries = product.specifications
        ? Object.entries(product.specifications)
        : [];

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-16">
            {/* Breadcrumb */}
            <div className="text-[11px] text-luxe-muted mb-3 flex items-center gap-1 flex-wrap">
                <Link href="/" className="hover:text-luxe-pink">
                    Home
                </Link>
                <span>/</span>
                {product.category?.slug ? (
                    <>
                        <Link
                            href={`/category/${product.category.slug}`}
                            className="hover:text-luxe-pink"
                        >
                            {product.category.name}
                        </Link>
                        <span>/</span>
                    </>
                ) : null}
                <span className="text-luxe-ink font-semibold truncate">
                    {product.name}
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* LEFT: Gallery + Tabs + Reviews */}
                <div className="lg:col-span-2 space-y-6">
                    <ProductGallery
                        images={product.images ?? []}
                        productName={product.name}
                    />

                    {/* Tabs */}
                    <div className="bg-white border border-luxe-border rounded-2xl overflow-hidden">
                        <div className="flex border-b border-luxe-border text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setActiveTab("details")}
                                className={clsx(
                                    "flex-1 py-3 px-2 text-center transition-colors",
                                    activeTab === "details"
                                        ? "text-luxe-pink border-b-2 border-luxe-pink bg-luxe-pink-soft/40"
                                        : "text-luxe-muted hover:text-luxe-ink"
                                )}
                            >
                                Product Details
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab("specs")}
                                className={clsx(
                                    "flex-1 py-3 px-2 text-center transition-colors",
                                    activeTab === "specs"
                                        ? "text-luxe-pink border-b-2 border-luxe-pink bg-luxe-pink-soft/40"
                                        : "text-luxe-muted hover:text-luxe-ink"
                                )}
                            >
                                Specifications
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab("feedback")}
                                className={clsx(
                                    "flex-1 py-3 px-2 text-center transition-colors",
                                    activeTab === "feedback"
                                        ? "text-luxe-pink border-b-2 border-luxe-pink bg-luxe-pink-soft/40"
                                        : "text-luxe-muted hover:text-luxe-ink"
                                )}
                            >
                                Verified Feedback
                            </button>
                        </div>

                        <div className="p-4">
                            {activeTab === "details" ? (
                                product.description ? (
                                    <p className="text-xs sm:text-sm text-luxe-ink leading-relaxed whitespace-pre-line">
                                        {product.description}
                                    </p>
                                ) : (
                                    <p className="text-xs text-luxe-muted">
                                        No description provided for this product.
                                    </p>
                                )
                            ) : null}

                            {activeTab === "specs" ? (
                                specsEntries.length > 0 ? (
                                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                        {specsEntries.map(([key, value]) => (
                                            <div
                                                key={key}
                                                className="flex items-center justify-between gap-2 border border-luxe-border rounded-lg px-3 py-2 bg-luxe-cream"
                                            >
                                                <dt className="text-luxe-muted font-medium">{key}</dt>
                                                <dd className="text-luxe-ink font-semibold text-right">
                                                    {value}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                ) : (
                                    <p className="text-xs text-luxe-muted">
                                        No specifications listed.
                                    </p>
                                )
                            ) : null}

                            {activeTab === "feedback" ? (
                                <div>
                                    <ReviewList
                                        productId={product.id}
                                        rating={product.rating}
                                        reviewCount={product.review_count}
                                        refreshKey={reviewRefreshKey}
                                    />
                                    <ReviewForm
                                        productId={product.id}
                                        onSuccess={handleReviewSubmitted}
                                        onLoginRequired={() => setAuthOpen(true)}
                                    />
                                </div>
                            ) : null}
                        </div>
                    </div>

                    {/* Reviews always visible below on mobile too */}
                    {activeTab !== "feedback" ? (
                        <div>
                            <ReviewList
                                productId={product.id}
                                rating={product.rating}
                                reviewCount={product.review_count}
                                refreshKey={reviewRefreshKey}
                            />
                            <ReviewForm
                                productId={product.id}
                                onSuccess={handleReviewSubmitted}
                                onLoginRequired={() => setAuthOpen(true)}
                            />
                        </div>
                    ) : null}
                </div>

                {/* RIGHT: Sticky Buy Box (Jumia style) */}
                <aside className="lg:sticky lg:top-20 bg-white border border-luxe-border rounded-2xl p-4 space-y-3">
                    {/* Thumb + title + price */}
                    <div className="flex gap-3">
                        <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-luxe-beige shrink-0">
                            {primaryImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={primaryImage}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : null}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-sm font-bold text-luxe-ink line-clamp-2">
                                {product.name}
                            </h1>
                            <div className="mt-1">
                                <RatingStars
                                    rating={product.rating}
                                    reviewCount={product.review_count}
                                />
                            </div>
                        </div>
                    </div>

                    <PriceBlock
                        price={selectedVariant?.price ?? product.min_price ?? 0}
                        oldPrice={
                            selectedVariant?.old_price ?? product.min_old_price ?? null
                        }
                        size="lg"
                    />

                    {/* Store info */}
                    {selectedVariant?.store?.name ? (
                        <div className="flex items-center gap-1.5 text-xs text-luxe-muted">
                            <StoreIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                                Sold by{" "}
                                <span className="font-semibold text-luxe-ink">
                                    {selectedVariant.store.name}
                                </span>
                            </span>
                        </div>
                    ) : null}

                    {/* Variant selector */}
                    <VariantSelector
                        variants={product.variants ?? []}
                        selectedVariantId={selectedVariantId}
                        onSelect={(v: ProductVariant) => {
                            setSelectedVariantId(v.id);
                            setActionMessage(null);
                        }}
                    />

                    {/* Stock status */}
                    <div
                        className={clsx(
                            "text-xs font-semibold",
                            isOut
                                ? "text-luxe-red"
                                : stockStatus === "low"
                                    ? "text-orange-600"
                                    : "text-luxe-green"
                        )}
                    >
                        {getStockLabel(
                            selectedVariant?.stock,
                            selectedVariant?.low_stock_alert
                        )}
                    </div>

                    {/* CTA buttons */}
                    <div className="space-y-2">
                        <Button
                            fullWidth
                            size="lg"
                            disabled={isOut || !selectedVariant}
                            onClick={handleAddToCart}
                            leftIcon={
                                inCart ? (
                                    <Check className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                                )
                            }
                        >
                            {isOut ? "Out of Stock" : inCart ? "Added — Add Another" : "Add to Cart"}
                        </Button>

                        <Button
                            fullWidth
                            size="lg"
                            variant="gold"
                            disabled={isOut || !selectedVariant}
                            onClick={handleBuyNow}
                        >
                            Buy Now
                        </Button>

                        <Button
                            fullWidth
                            variant="outline"
                            onClick={handleWishlist}
                            leftIcon={<Heart className="h-4 w-4" aria-hidden="true" />}
                        >
                            Add to Wishlist
                        </Button>
                    </div>

                    {actionMessage ? (
                        <p className="text-[11px] text-luxe-green font-semibold">
                            {actionMessage}
                        </p>
                    ) : null}

                    {/* WhatsApp question */}
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full text-xs font-semibold text-luxe-pink border border-luxe-pink/40 rounded-xl py-2.5 hover:bg-luxe-pink-soft transition-colors"
                    >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Questions about this product? Chat</span>
                    </a>
                </aside>
            </div>

            {/* Related products */}
            <RelatedProducts product={product} />

            {/* Recently viewed */}
            <RecentlyViewedRail />

            {/* Auth modal for wishlist login gate */}
            <AuthModal
                open={authOpen}
                onClose={() => setAuthOpen(false)}
                onSuccess={() => setAuthOpen(false)}
            />
        </div>
    );
}