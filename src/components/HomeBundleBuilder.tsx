'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Check, ShoppingBag, Sparkles, CheckCircle2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Product } from '@/lib/types';

export interface BundleProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  weight: string;
  cut?: string | null;
  price: number;
  originalPrice: number;
  image: string;
  productData: Product;
}

const FALLBACK_BUNDLE: BundleProduct[] = [
  {
    id: 'fallback-milk',
    name: 'Farm Fresh Whole Cow Milk',
    slug: 'namma-farm-fresh-cow-milk',
    category: 'Pure Milk & Dairy',
    weight: '1 Litre',
    price: 72,
    originalPrice: 78,
    image: '/images/products/cow-milk-fresh.jpg',
    productData: {
      id: 'fallback-milk',
      name: 'Farm Fresh Whole Cow Milk',
      slug: 'namma-farm-fresh-cow-milk',
      description: '100% pure farm cow milk',
      categoryId: 'fresh-milk-dairy',
      image: '/images/products/cow-milk-fresh.jpg',
      basePrice: 72,
      unit: 'litre',
      optionsJson: JSON.stringify(['500ml', '1 Litre', '2 Litres']),
      stockQuantity: 100,
      isAvailable: true,
      isFeatured: true,
    },
  },
  {
    id: 'fallback-paneer',
    name: 'Fresh Uncooked Farm Malai Paneer',
    slug: 'farm-fresh-malai-paneer',
    category: 'Pure Milk & Dairy',
    weight: '250g',
    price: 120,
    originalPrice: 135,
    image: '/images/products/fresh-malai-paneer.jpg',
    productData: {
      id: 'fallback-paneer',
      name: 'Fresh Uncooked Farm Malai Paneer',
      slug: 'farm-fresh-malai-paneer',
      description: 'Raw artisanal farm paneer cubes',
      categoryId: 'fresh-milk-dairy',
      image: '/images/products/fresh-malai-paneer.jpg',
      basePrice: 480,
      unit: 'kg',
      optionsJson: JSON.stringify(['250g', '500g', '1 kg']),
      stockQuantity: 75,
      isAvailable: true,
      isFeatured: false,
    },
  },
  {
    id: 'fallback-chicken',
    name: 'Fresh Chicken — Skinless Curry Cut',
    slug: 'fresh-chicken-skinless-curry-cut',
    category: 'Fresh Chicken',
    weight: '500g',
    cut: 'Standard Curry Cut (12-14 pcs)',
    price: 125,
    originalPrice: 140,
    image: '/images/products/fresh-chicken-skinless-curry-cut.jpg',
    productData: {
      id: 'fallback-chicken',
      name: 'Fresh Chicken — Skinless Curry Cut',
      slug: 'fresh-chicken-skinless-curry-cut',
      description: 'Antibiotic-free skinless curry cut chicken',
      categoryId: 'fresh-chicken',
      image: '/images/products/fresh-chicken-skinless-curry-cut.jpg',
      basePrice: 250,
      unit: 'kg',
      optionsJson: JSON.stringify(['500g', '1 kg', '2 kg']),
      cuttingOptionsJson: JSON.stringify(['Standard Curry Cut (12-14 pcs)', 'Small Homestyle Pieces (16-18 pcs)', 'Large Biryani Cut']),
      stockQuantity: 120,
      isAvailable: true,
      isFeatured: true,
    },
  },
  {
    id: 'fallback-mutton',
    name: 'Tender Goat Mutton — Curry Cut (Bone-In)',
    slug: 'premium-goat-mutton-curry-cut',
    category: 'Raw Goat Mutton',
    weight: '500g',
    cut: 'Standard Curry Cut (Medium)',
    price: 430,
    originalPrice: 465,
    image: '/images/products/goat-mutton-curry-cut.jpg',
    productData: {
      id: 'fallback-mutton',
      name: 'Tender Goat Mutton — Curry Cut (Bone-In)',
      slug: 'premium-goat-mutton-curry-cut',
      description: 'Pasture-fed tender young goat curry cut',
      categoryId: 'fresh-meat',
      image: '/images/products/goat-mutton-curry-cut.jpg',
      basePrice: 860,
      unit: 'kg',
      optionsJson: JSON.stringify(['500g', '1 kg', '2 kg']),
      cuttingOptionsJson: JSON.stringify(['Standard Curry Cut (Medium)', 'Small Homestyle Pieces', 'Shoulder-Heavy Mix']),
      stockQuantity: 65,
      isAvailable: true,
      isFeatured: true,
    },
  },
];

interface HomeBundleBuilderProps {
  items?: BundleProduct[];
}

export default function HomeBundleBuilder({ items }: HomeBundleBuilderProps) {
  const bundleList = items && items.length > 0 ? items : FALLBACK_BUNDLE;
  const router = useRouter();
  const { user } = useAuth();
  const { addItem, setIsCartOpen } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>(bundleList.map((b) => b.id));
  const [isAdded, setIsAdded] = useState(false);

  const toggleItem = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length === 1) return;
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedItems = bundleList.filter((item) => selectedIds.includes(item.id));
  const bundleTotal = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const originalTotal = selectedItems.reduce((sum, item) => sum + item.originalPrice, 0);
  const bundleSavings = Math.max(0, originalTotal - bundleTotal);

  const handleAddBundleToCart = () => {
    if (!user) {
      router.push('/login?redirect=/');
      return;
    }
    selectedItems.forEach((item) => {
      addItem(
        item.productData,
        item.weight,
        item.cut || null,
        1
      );
    });

    setIsAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setIsAdded(false), 2500);
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 shadow-xl p-6 sm:p-8 relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Daily Kitchen Essentials • Raw &amp; Farm Direct
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-emerald-950">
            Build Your Daily Farm Fresh Basket
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Combine pure morning cow milk, raw malai paneer, fresh skinless curry-cut chicken &amp; tender goat mutton in one chilled box.
          </p>
        </div>

        <div className="text-left md:text-right shrink-0 bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-100">
          <span className="text-[11px] text-gray-500 block uppercase font-bold">Basket Value</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-950 font-mono">
              ₹{bundleTotal.toFixed(2)}
            </span>
            {bundleSavings > 0 && (
              <span className="text-xs text-gray-400 line-through font-mono">
                ₹{originalTotal.toFixed(2)}
              </span>
            )}
          </div>
          {bundleSavings > 0 && (
            <span className="text-[11px] font-bold text-emerald-700 block mt-0.5">
              Use code PUREMILK for extra 10% off
            </span>
          )}
        </div>
      </div>

      {/* Grid of items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6">
        {bundleList.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`cursor-pointer rounded-2xl border p-3.5 transition-all relative flex flex-col justify-between group ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/50 shadow-md ring-2 ring-emerald-600/30'
                  : 'border-gray-200 bg-white opacity-60 hover:opacity-100 hover:border-gray-300'
              }`}
            >
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden mb-3 bg-[#f9f6ec]">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
                <div
                  className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-white/80 text-gray-400 border'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>

              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded w-fit">
                {item.category}
              </span>
              <h4 className="font-bold text-sm text-gray-900 mt-1 line-clamp-1">{item.name}</h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Pack: <strong className="text-gray-700">{item.weight}</strong>
                {item.cut && ` • ${item.cut}`}
              </p>

              <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                <div className="flex items-baseline gap-1.5 font-mono">
                  <span className="font-black text-sm text-emerald-950">₹{item.price}</span>
                  <span className="text-[11px] text-gray-400 line-through">₹{item.originalPrice}</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-800">
                  {isSelected ? 'Included ✓' : '+ Add'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center sm:text-left">
          Includes insulated chilled gel-pack thermal delivery across Bengaluru in morning slots.
        </p>

        <button
          type="button"
          onClick={handleAddBundleToCart}
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-emerald-700/25 flex items-center justify-center gap-2 shrink-0 active:scale-95"
        >
          {isAdded ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              Basket Added to Cart!
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              Add {selectedItems.length} Items to Basket (₹{bundleTotal.toFixed(2)})
            </>
          )}
        </button>
      </div>
    </div>
  );
}
