import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MessageCircle, Barcode, ReceiptText, Building2, Check } from "lucide-react";
import { Award, Bean, Truck, Store, CalendarCheck, Tag, Coffee, Filter, MapPin, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { motion } from "framer-motion";
import adminCatalog from "./admin-products.json";
import storeImages from "virtual:store-images";
import "./cream-preview.css";

function StoreImage({src, sizes, priority = false, ...props}) {
  const base = import.meta.env.BASE_URL;
  const image = src?.startsWith(base) && storeImages[src.slice(base.length)];
  const srcSet = image ? image.variants.map(([file, width]) => `${base}${file} ${width}w`).join(", ") : undefined;
  return <img {...props} src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined}
    width={image?.width} height={image?.height} decoding="async"
    loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />;
}
import siteContent from "./site-content.json";

const shopeeUrl = "https://shopee.tw/caobancoffee";
const contactLinks = [
  {
    label: "LINE 官方", url: "https://line.me/R/ti/p/%40902evypk", color: "#06a94f",
    icon: <><path fill="white" d="M16 5C8.8 5 4 9.2 4 14.6c0 4.7 4.1 8.5 10 9.3l-.5 3.1c-.2 1.2 1 .9 2.2.3C22 24 28 19.5 28 14.6 28 9.2 23.1 5 16 5Z"/><text x="16" y="17" fill="#087c40" textAnchor="middle" fontSize="7" fontWeight="900">LINE</text></>,
  },
  {
    label: "Facebook", url: "https://www.facebook.com/CAOBANCOFFEE", color: "#0866ff",
    icon: <path fill="white" d="M18 28V17h4l.6-4.5H18V10c0-1.4.5-2.2 2.4-2.2H23V4.1c-.8-.1-2-.3-3.6-.3-4 0-6.4 2.4-6.4 6.4v2.3H9V17h4v11Z"/>,
  },
  {
    label: "蝦皮賣場", url: shopeeUrl, color: "#e84623",
    icon: <g stroke="white" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10h18l-1 16H8zM12 10V8a4 4 0 0 1 8 0v2"/><path d="M19 14c-5-2.5-9 2-3 4s2 6-3 4"/></g>,
  },
];

function FloatingContact() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    const update = () => {
      const show = document.querySelector("main nav").getBoundingClientRect().bottom < 0 &&
        document.getElementById("cart").getBoundingClientRect().top > window.innerHeight;
      setVisible(show);
      if (!show) setOpen(false);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.querySelector("main"));
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const outside = e => { if (!root.current?.contains(e.target)) setOpen(false); };
    const escape = e => {
      if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  if (!visible) return null;
  return (
    <div ref={root} className="fixed left-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 md:left-6 md:bottom-6">
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="contact-panel"
        aria-label={open ? "收起聯絡選單" : "聯絡豆之楓"}
        onClick={() => setOpen(v => !v)}
        className="flex h-12 min-w-12 flex-col items-center justify-center rounded-full border border-[#fff0ce] bg-[#f3c178] text-[11px] font-bold leading-tight text-[#321d10] shadow-lg md:flex-row md:gap-2 md:px-4 md:text-sm">
        {open ? <X size={19} /> : <MessageCircle size={19} />}
        {open ? "收起" : "聯絡"}
      </button>
      <div id="contact-panel" hidden={!open} onClick={() => setOpen(false)}
        className="absolute bottom-14 left-0 w-max max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#fff8ec] p-2 shadow-xl">
        <ContactLinks />
      </div>
    </div>
  );
}

function ContactLinks() {
  return (
    <div role="group" aria-label="聯絡豆之楓與逛賣場" className="flex flex-wrap gap-2">
      {contactLinks.filter(link => link.url).map(({label, url, color, icon}) => (
        <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label + "（另開分頁）"}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#dccbb2] bg-[#fffbf4] px-2 py-2 text-xs font-bold text-[#392318] shadow-sm transition hover:bg-[#ffe6bd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cf8735] max-sm:flex-col sm:flex-none sm:px-3 sm:text-sm">
          <svg viewBox="0 0 32 32" aria-hidden="true" className="size-7 shrink-0 rounded-full" style={{backgroundColor:color}}>{icon}</svg>
          {label}
        </a>
      ))}
    </div>
  );
}
const orderApiUrl = "https://script.google.com/macros/s/AKfycbzfN28njwcJeZssEQV5HJnZ7Z9Z-dPmIVP0WNLBZNQz7VUG9VewI6hl29-0ivpJ_DiPQA/exec";
const minimumCheckoutTotal = 100;
const globalDiscountRate = 0.15;
const orderSubmitUiTimeoutMs = 4000;
const cartStorageKey = "caoban-coffee-cart";
const checkoutDraftStorageKey = "caoban-coffee-checkout-draft";
const checkoutDraftMaxAgeMs = 24 * 60 * 60 * 1000;
const invoicePreview = import.meta.env.DEV;
const invoiceLabels = {
  mobile: "手機條碼載具",
  paper: "個人發票（紙本隨貨附上）",
  company: "公司戶發票（需統編及抬頭）",
};
const invoiceChoices = [
  {key:"mobile", icon:Barcode, title:"手機條碼載具", hint:"輸入編碼或選圖辨識"},
  {key:"paper", icon:ReceiptText, title:"個人發票", hint:"紙本隨貨附上"},
  {key:"company", icon:Building2, title:"公司戶發票", hint:"填寫統編與公司抬頭"},
];
const emptyCheckoutForm = { pickupStore: "", deliveryAddress: "", recipient: "", phone: "", email: "", invoiceType: "", carrierNumber: "", taxId: "", companyTitle: "", note: "", socialAccount: "" };
const sevenElevenStoresJsonUrl = `${import.meta.env.BASE_URL}stores.json`;
const familyMartStoresJsonUrl = `${import.meta.env.BASE_URL}family-stores.json`;
const coffeeReviewAwardImage = `${import.meta.env.BASE_URL}images/coffee-review-award.png`;
const mediumDarkOnePoundImage = `${import.meta.env.BASE_URL}images/medium-dark-1lb.jpg`;
const mediumDarkHalfPoundImage = `${import.meta.env.BASE_URL}images/medium-dark-half-lb.jpg`;
const brandLogoImage = `${import.meta.env.BASE_URL}images/douzhifeng-logo.png`;
const ditting1203Image = `${import.meta.env.BASE_URL}images/ditting-1203-grinding-service.png`;
const ditting804Image = `${import.meta.env.BASE_URL}images/ditting-804-grinding-guide.png`;

function resolveAssetPath(path) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

const fallbackCategories = [
  {
    title: "商用優選豆",
    subtitle: "高 CP 值｜穩定供應｜日常營業使用",
    description: "適合咖啡店、早餐店、工作室與日常大量沖煮需求，講求穩定、耐喝與成本平衡。",
    image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "精品咖啡豆",
    subtitle: "精品配方｜風味平衡｜成熟口感",
    description: "精選精品配方與高品質產區豆，強調甜感、層次與平衡風味。",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "配方豆專區",
    subtitle: "自家配方｜穩定風味｜日常好喝",
    description: "提供四款日常配方豆，從順口平衡到厚實濃郁，適合不同沖煮習慣與飲用偏好。",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "單一極致產區",
    subtitle: "限量微批次｜風土表現｜精品收藏",
    description: "此分類暫時保留，後續可加入單一產區與特殊處理法豆款。",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Coffee Review評分豆",
    subtitle: "Coffee Review｜高分評測｜精品競標",
    description: "此分類暫時保留，後續可加入 Coffee Review 高分評測精品豆。",
    image: "https://images.unsplash.com/photo-1459755486867-b55449bb39ff?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "濾掛咖啡",
    subtitle: "即沖即飲｜通勤便利｜日常補給",
    description: "適合上班、露營與日常快速沖泡，保留精品咖啡風味，同時兼顧便利性與穩定品質。",
    image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=1200&q=80",
  },
];

const commercialOnePoundOptions = [
  { label: "【中深】巴西 摩羯座 甜濃縮", price: 400 },
  { label: "【中深】經典 黃金曼巴", price: 400 },
  { label: "【中深】衣索 耶加雪菲 水洗", price: 430 },
  { label: "【中深】肯亞 精選 AA 水洗", price: 430 },
  { label: "【中深】哥倫比亞 梅德琳", price: 390 },
  { label: "【中深】薩爾瓦多 巧克情深", price: 400 },
  { label: "【中深】薩爾瓦多 晨光餘暉", price: 490 },
  { label: "【中深】巴西 喜拉朵", price: 350 },
  { label: "【中深】瓜地馬拉 微微特南果", price: 350 },
  { label: "【中深】衣索 耶加雪菲 日曬", price: 450 },
  { label: "【中深】印尼 曼特寧", price: 430 },
  { label: "【中深】尼加 溫和風情 SHG", price: 380 },
];

const commercialHalfPoundOptions = commercialOnePoundOptions.map((option) => ({
  label: option.label,
  price: Math.round(option.price / 2 + 15),
}));

const formulaBlendOptions = [
  { label: "【深】經典典藏配方", price: 350 },
  { label: "【中深】堅果小子配方", price: 400 },
  { label: "【中深】太妏糖姬配方", price: 450 },
  { label: "【中】冠軍精選配方", price: 500 },
];

const formulaBlendHalfPoundOptions = formulaBlendOptions.map((option) => ({
  label: option.label,
  price: Math.round(option.price / 2 + 15),
}));

const fallbackProducts = [
  {
    id: "shopee-medium-dark-1lb",
    category: "商用優選豆",
    name: "中深焙推薦 一磅裝",
    roast: "中深烘焙",
    taste: "不酸好滋味、濃郁堅果香、自家烘焙",
    packageOptions: commercialOnePoundOptions,
    grindOptions: ["一磅（咖啡原豆）", "2.5 磨粉 / 義式", "3 磨粉 / 摩卡壺", "8 磨粉 / 手沖（推薦）", "9 磨粉 / 法壓"],
    weight: "一磅裝 / 454g",
    image: mediumDarkOnePoundImage,
  },
  {
    id: "shopee-medium-dark-half-lb",
    category: "商用優選豆",
    name: "中深焙推薦 半磅裝",
    roast: "中深烘焙",
    taste: "不酸好滋味、濃郁堅果香、自家烘焙，適合初次嘗試與日常少量飲用。",
    packageOptions: commercialHalfPoundOptions,
    grindOptions: ["半磅（咖啡原豆）", "2.5 磨粉 / 義式", "3 磨粉 / 摩卡壺", "8 磨粉 / 手沖（推薦）", "9 磨粉 / 法壓"],
    weight: "半磅裝 / 227g",
    image: mediumDarkHalfPoundImage,
  },
  {
    id: "formula-blend-series",
    category: "配方豆專區",
    name: "配方豆專區",
    roast: "中焙 / 中深焙",
    taste: "四款日常配方豆，提供順口、堅果、焦糖與厚實風味選擇。",
    packageOptions: [
      { label: "【深】經典典藏配方", price: 350 },
      { label: "【中深】堅果小子配方", price: 400 },
      { label: "【中深】太妃糖姬配方", price: 450 },
      { label: "【中】冠軍精選配方", price: 500 },
    ],
    grindOptions: ["一磅(咖啡原豆)", "2.5 磨粉 / 義式", "3 磨粉 / 摩卡壺", "8 磨粉 / 手沖（推薦）", "9 磨粉 / 法壓"],
    weight: "配方豆系列454g",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "formula-blend-series-half",
    category: "配方豆專區",
    name: "配方豆專區 227g",
    roast: "中深 / 中深咖啡",
    taste: "險果、藍蔚、糖果感明顯，甘碧平衡。",
    packageOptions: formulaBlendHalfPoundOptions,
    grindOptions: ["半磅(咖啡原豆)", "2.5 磅粉 / 義式", "3 磅粉 / 摩卡壶", "8 磅粉 / 手沖", "9 磅粉 / 法壘"],
    weight: "配方豆糸列 227g",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "colombia-hopes-estate-wine-sun",
    category: "精品咖啡豆",
    name: "哥倫比亞 希望莊園 酒香日曬處理",
    roast: "淺烘焙",
    taste: "酒香發酵、莓果甜感、尾韻濃郁，適合喜歡特殊發酵風味的精品咖啡愛好者。",
    packageOptions: [
      { label: "100g", price: 160 },
      { label: "200g", price: 300 },
    ],
    grindOptions: ["咖啡原豆", "3 磨粉 / 摩卡壺", "8 磨粉 / 手沖（推薦）", "9 磨粉 / 法壓"],
    weight: "精品小包裝",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ethiopia-yirgacheffe-banko-datatu",
    category: "精品咖啡豆",
    name: "衣索比亞 耶加雪夫 班可 達達圖 G1 水洗",
    roast: "淺烘焙",
    taste: "茉莉花香、柑橘酸甜、尾韻乾淨細緻，展現耶加雪夫經典水洗風味。",
    packageOptions: [
      { label: "100g", price: 145 },
      { label: "200g", price: 270 },
    ],
    grindOptions: ["咖啡原豆", "3 磨粉 / 摩卡壺", "8 磨粉 / 手沖（推薦）", "9 磨粉 / 法壓"],
    weight: "精品小包裝",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "golden-mandheling-drip",
    category: "濾掛咖啡",
    name: "黃金曼巴 濾掛咖啡",
    roast: "中深烘焙",
    taste: "厚實可可、焦糖甜感、滑順尾韻",
    packageOptions: [{ label: "單包", price: 15 }],
    grindOptions: [],
    weight: "每包 / 10g",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
  },
];

const categories = (siteContent.categories?.length ? siteContent.categories : fallbackCategories).map((category) => ({
  ...category,
  image: resolveAssetPath(category.image),
}));

const products = (adminCatalog.products?.length ? adminCatalog.products : fallbackProducts)
  .filter((product) => product.status !== "hidden")
  .map((product) => ({
    ...product,
    image: resolveAssetPath(product.image),
    packageOptions: product.packageOptions || [],
    grindOptions: product.grindOptions || [],
    origin: product.origin || "依商品標示為準",
    storage: product.storage || "請置於陰涼乾燥處，開封後請密封保存並盡早飲用。",
    supplierInfo: product.supplierInfo || "豆之楓企業社",
  }));

const roasting = import.meta.env.PROD || !new URLSearchParams(location.search).has("cream");
const orchard = import.meta.env.PROD || !new URLSearchParams(location.search).has("classic");
const productCategoryTabs = orchard
  ? ["咖啡豆", "濾掛咖啡", ...new Set(products.map(p => p.category).filter(c => c !== "濾掛咖啡")), "全部商品"]
  : ["全部商品", ...new Set(products.map(p => p.category))];

function CoffeeBranches() {
  return ["left", "right"].map(side => (
    <svg key={side} aria-hidden="true" className={"coffee-branch " + side} viewBox="0 0 120 600" fill="none">
      <defs>
        <g id={side + "-leaf"}>
          <path d="M0 0Q5 -27 42 -26Q36 4 0 0" fill="currentColor"/>
          <path d="M0 0L37 -23M12 -8L15 -17M21 -13L32 -12" stroke="#fff" strokeOpacity=".7"/>
        </g>
      </defs>
      <path className="stem" pathLength="1" d="M-5 600 Q62 490 30 400 T38 212 Q64 150 24 35" stroke="#93673b" strokeWidth="3"/>
      {[ [22,519],[40,435],[20,350],[20,275],[43,195],[44,120],[29,53] ].map(([x,y],i)=>(
        <g key={y} transform={`translate(${x} ${y})`}>
          <g className="sprig" style={{"--step": i}}>
            <use href={"#"+side+"-leaf"} color="#406344" transform="rotate(-12) scale(1.25)"/>
            <use href={"#"+side+"-leaf"} color="#849b59" transform="rotate(54)"/>
            <use href={"#"+side+"-leaf"} color="#617f47" transform="rotate(-94)"/>
            {i%2===0 ? [[0,-12],[12,-6],[3,3]].map(([a,b])=><g key={a} transform={`translate(${a} ${b})`}><ellipse rx="6" ry="7" fill={a===12?"#ca502b":"#9c2821"}/><circle cx="-2" cy="-3" r="1.6" fill="#ffdaba"/></g>) :
              <g transform="translate(56 -10) rotate(36)"><ellipse rx="7" ry="11" fill="#884c29"/><path d="M0 -10 C-6 -3 6 4 0 10" stroke="#f6d7ad" strokeWidth="2"/></g>}
          </g>
        </g>
      ))}
    </svg>
  ));
}
const discountExceptions = products.filter(p => p.excludeGlobalDiscount).map(p => p.name);
const shippingExceptions = products.filter(p => p.excludeFreeShipping).map(p => p.name);
const globalDiscountLabel = discountExceptions.length ? "指定商品 8.5 折" : "全館 8.5 折優惠";
const flavorNotes = {
  "golden-mandheling-drip": "厚實可可・焦糖甜感",
  "blue-mountain-flavor-drip": "柔順堅果・可可",
  "yirgacheffe-washed-drip": "花香柑橘・清爽茶感",
};

const freeShippingThreshold = 1000;

const carrierPattern = /^\/[A-Z0-9.+-]{7}$/;

function CarrierInput({value, onChange}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function readImage(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    setBusy(true);
    setMessage("正在辨識…");
    onChange("");
    let image;
    try {
      const {BinaryBitmap, HybridBinarizer, HTMLCanvasElementLuminanceSource, MultiFormatReader, DecodeHintType} = await import("@zxing/library");
      image = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 2048 / Math.max(image.width, image.height));
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const bitmap = new BinaryBitmap(new HybridBinarizer(new HTMLCanvasElementLuminanceSource(canvas)));
      const result = new MultiFormatReader().decode(bitmap, new Map([[DecodeHintType.TRY_HARDER, true]]));
      const code = result.getText().trim().toUpperCase();
      if (!carrierPattern.test(code)) throw new Error("Invalid carrier");
      if (!input.isConnected) return;
      onChange(code);
      setMessage("已帶入編碼，請核對是否與發票 App 一致。");
    } catch {
      setMessage("無法辨識手機載具，請試用只含一個條碼的清晰截圖，或直接輸入編碼。");
    } finally {
      image?.close();
      setBusy(false);
    }
  }
  return <div className="space-y-2 text-sm">
    <label className="block">手機條碼（/ 開頭，共 8 碼，非手機號碼）
      <input id="checkout-carrierNumber" aria-describedby="invoice-error" aria-label="手機條碼" autoComplete="off" spellCheck={false} placeholder="/ABC+123" className="mt-2 w-full rounded-xl bg-white px-4 py-3 text-base text-[#321d10]" value={value} disabled={busy}
        onChange={e => { setMessage(""); onChange(e.target.value.trim().toUpperCase()); }} />
    </label>
    <label className="relative block cursor-pointer rounded-xl bg-[#f3c178] p-3 text-center font-bold text-[#321d10] focus-within:ring-2">
      從圖片讀取條碼或 QR Code
      <input type="file" accept="image/*" disabled={busy} onChange={readImage} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
    </label>
    <p role="status">{message}</p>
    <p>圖片只在您的裝置上辨識，不會上傳。發票存入載具後不另附紙本。</p>
  </div>;
}

function PriceSummary({count, subtotal, discount, method, fee, remaining, compact = false}) {
  const shipping = !count ? "尚未計算" : fee ? currency(fee) : "免運";
  return (
    <dl className={compact ? "space-y-1 text-sm" : "space-y-3"}>
      <div className="flex justify-between"><dt>商品金額</dt><dd>{currency(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>{globalDiscountLabel}</dt><dd>− {currency(discount)}</dd></div>
      <div className="flex justify-between font-bold"><dt>商品折後小計</dt><dd>{currency(subtotal-discount)}</dd></div>
      <div className="flex flex-wrap justify-between gap-x-2"><dt>預估運費 · {method}</dt><dd>{shipping}</dd></div>
      {count > 0 && method !== selfPickup && (
        <div role="status" className="rounded-xl bg-[#fff0d5] px-3 py-2 text-sm font-bold text-[#713b13]">
          <dt className="sr-only">免運提醒</dt>
          <dd>{remaining > 0 ? <>折後再滿 <strong className="text-base">{currency(remaining)}</strong> 就享免運！</> : "已達免運門檻，本單免運！"}</dd>
        </div>
      )}
      <div className={`flex justify-between border-t border-current/20 pt-2 font-bold ${compact ? "text-base" : "text-xl"}`}><dt>預估應付</dt><dd>{currency(subtotal-discount+fee)}</dd></div>
    </dl>
  );
}
const emptyProductCategories = ["單一極致產區", "Coffee Review評分豆"];
const fallbackInfoSlides = [
  { title: "本月行事曆", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1600&q=80" },
  { title: "商品組合特惠", image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=1600&q=80" },
  { title: "Coffee Review 榮獲資訊", image: coffeeReviewAwardImage },
];

const infoSlides = (siteContent.infoSlides?.length ? siteContent.infoSlides : fallbackInfoSlides).map((slide) => ({
  ...slide,
  image: resolveAssetPath(slide.image),
}));

const storeLegalInfo = {
  businessName: "豆之楓企業社",
  customerService: "訂單聯繫使用手機或 Email。社群帳號與訂單備註皆為選填，不必重複留下聯絡資料。",
  privacy: "您填寫的姓名、電話、Email、取貨門市、收件地址、發票與備註資料，僅用於訂單處理、配送、付款確認、售後服務與依法保存交易紀錄。除配送、付款、系統服務或依法令要求外，不會任意提供第三人。",
  returns: "網路訂購商品依消費者保護法通訊交易規定辦理。咖啡屬食品，若商品已拆封、已研磨客製、因保存不當變質，可能不適用七日猶豫期退貨；若收到商品有瑕疵、破損或品項錯誤，請保留外箱與商品狀態並盡快聯繫客服。",
  shipping: "目前提供 7-11 賣貨便、全家店到店、順豐快遞貨到付款與預約自取。超商門市資料可能因物流端更新而變動，實際可寄送門市以物流服務當下資料為準。",
  foodNotice: "食品資訊以商品頁與商品包裝標示為準。咖啡風味描述為感官參考，非醫療或保健功效宣稱。",
};

const convenienceStores = [
  { id: "174536", name: "7-11 勤美門市", city: "台中市", district: "西區", address: "台中市西區公益路68號" },
  { id: "132214", name: "7-11 草悟道門市", city: "台中市", district: "西區", address: "台中市西區中興街183號" },
  { id: "194820", name: "7-11 市府門市", city: "台中市", district: "西屯區", address: "台中市西屯區臺灣大道三段99號" },
  { id: "118625", name: "7-11 逢甲門市", city: "台中市", district: "西屯區", address: "台中市西屯區福星路427號" },
  { id: "105397", name: "7-11 一中門市", city: "台中市", district: "北區", address: "台中市北區一中街98號" },
  { id: "200861", name: "7-11 台北站前門市", city: "台北市", district: "中正區", address: "台北市中正區忠孝西路一段49號" },
  { id: "221093", name: "7-11 信義門市", city: "台北市", district: "信義區", address: "台北市信義區松壽路11號" },
  { id: "186503", name: "7-11 高雄美麗島門市", city: "高雄市", district: "新興區", address: "高雄市新興區中山一路115號" },
];

const selfPickup = "預約自取";
const pickupMethodOptions = ["7-11 賣貨便", "全家店到店", "順豐快遞貨到付款", selfPickup];
const shippingFeesByMethod = {
  "7-11 賣貨便": 38,
  "全家店到店": 65,
  "順豐快遞貨到付款": 120,
  [selfPickup]: 0,
};
const storeDataConfigs = {
  "7-11 賣貨便": { url: sevenElevenStoresJsonUrl, prefix: "7-11", suffix: "門市", fallback: convenienceStores },
  "全家店到店": { url: familyMartStoresJsonUrl, prefix: "全家", suffix: "店", fallback: [] },
};

function currency(value) {
  return new Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD", maximumFractionDigits: 0 }).format(value);
}

function discountPercent(product) {
  const value = Number(product?.discountPercent) || 0;
  return Math.min(100, Math.max(0, value));
}

function discountedPrice(price, product) {
  const discount = discountPercent(product);
  if (discount <= 0) return price;
  return Math.round(price * (100 - discount) / 100);
}

function finalPackagePrice(packageOption, product) {
  const salePrice = Number(packageOption?.salePrice);
  if (Number.isFinite(salePrice) && salePrice >= 0 && salePrice < packageOption.price) return salePrice;
  return discountedPrice(packageOption.price, product);
}

function packageIsOnSale(packageOption, product) {
  return finalPackagePrice(packageOption, product) < packageOption.price;
}

function flavorTags(product) {
  const profile = `${product.name} ${product.taste}`;
  const tags = [
    [/花香|茉莉|白花/, "花香"],
    [/檸檬|柑橘|橘汁|果香|莓果/, "果香"],
    [/堅果|可可|焦糖|太妃/, "甜感"],
    [/酒香|發酵/, "酒香發酵"],
    [/濃郁|厚實|醇厚/, "醇厚"],
  ].filter(([pattern]) => pattern.test(profile)).map(([, label]) => label);
  return [...new Set([...tags, product.roast])].filter(Boolean).slice(0, 3);
}

function makeCartId(productId, packageLabel, grindLabel = "不需研磨") {
  return `${productId}__${packageLabel}__${grindLabel}`;
}

function readSavedCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
    if (!Array.isArray(savedCart)) return [];
    return savedCart.flatMap((savedItem) => {
      const product = products.find((item) => item.id === savedItem?.id && item.status !== "hidden");
      const packageOption = product?.packageOptions.find((option) => option.label === savedItem?.packageLabel);
      if (!product || !packageOption || !Number.isInteger(savedItem.quantity) || savedItem.quantity <= 0) return [];
      const grindLabel = product.grindOptions.includes(savedItem.grindLabel) ? savedItem.grindLabel : product.grindOptions[0] || "不需研磨";
      const productDiscount = discountPercent(product);
      return [{ ...product, cartId: makeCartId(product.id, packageOption.label, grindLabel), packageLabel: packageOption.label, grindLabel, price: finalPackagePrice(packageOption, product), originalPrice: packageOption.price, discountPercent: productDiscount, excludeGlobalDiscount: Boolean(product.excludeGlobalDiscount), excludeFreeShipping: Boolean(product.excludeFreeShipping), quantity: savedItem.quantity }];
    });
  } catch {
    return [];
  }
}

function readCheckoutDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(checkoutDraftStorageKey) || "{}");
    if (!draft || typeof draft !== "object" || !draft.form || !Number.isFinite(draft.savedAt) || Date.now() - draft.savedAt > checkoutDraftMaxAgeMs) {
      localStorage.removeItem(checkoutDraftStorageKey);
      return emptyCheckoutForm;
    }
const form = Object.fromEntries(Object.keys(emptyCheckoutForm).map((field) => [field, typeof draft.form[field] === "string" ? draft.form[field] : ""]));
    form.carrierNumber = "";
    form.invoiceType = form.taxId || form.companyTitle ? "company" : "";
    return form;
  } catch {
    return emptyCheckoutForm;
  }
}

function buildOrderLineItems(cart) {
  return cart.map((item) => ({
    productId: item.id,
    name: item.name,
    packageLabel: item.packageLabel,
    grindLabel: item.grindLabel,
    quantity: item.quantity,
    unitPrice: item.price,
    lineTotal: item.price * item.quantity,
  }));
}


function buildOrderItemsText(cart) {
  return cart
    .map((item) => `${item.name}｜${item.packageLabel}｜${item.grindLabel}｜${item.quantity}件｜單價${currency(item.price)}｜小計${currency(item.price * item.quantity)}`)
    .join("\n");
}

function parsePickupStore(value) {
  const [storeName = "", storeId = "", storeAddress = ""] = value.split("｜").map((text) => text.trim());
  return { storeName, storeId, storeAddress };
}

function isValidStoreId(storeId) {
  return /^\d{6}$/.test(storeId);
}

function isSevenElevenPickup(method) {
  return method.includes("7-11");
}

function isStorePickup(method) {
  return method !== selfPickup && !method.includes("順豐");
}

function formatPickupStoreForMethod(method, value) {
  const text = value.trim();
  if (!isStorePickup(method)) return "";
  if (isSevenElevenPickup(method)) return text;
  return text.startsWith(`${method}｜`) ? text : `${method}｜${text}`;
}

function validateStoreData() {
  const categoryFieldsValid = categories.every((category) => ["title", "subtitle", "description", "image"].every((field) => Boolean(category[field])));
  const productFieldsValid = products.every(
    (product) =>
      ["id", "category", "name", "roast", "taste", "packageOptions", "grindOptions", "weight", "origin", "storage", "supplierInfo", "image"].every(
        (field) => product[field] !== undefined && product[field] !== null && product[field] !== ""
      ) &&
      Array.isArray(product.packageOptions) &&
      product.packageOptions.length > 0 &&
      product.packageOptions.every((option) => Boolean(option.label) && Number.isFinite(option.price) && option.price > 0) &&
      Array.isArray(product.grindOptions)
  );
  const productIdsUnique = new Set(products.map((product) => product.id)).size === products.length;
  const productCategoriesExist = products.every((product) => categories.some((category) => category.title === product.category));
  const dripOnlySinglePack = products.find((product) => product.id === "golden-mandheling-drip")?.packageOptions.length === 1;
  const onePoundCommercialOptions = products.find((product) => product.id === "shopee-medium-dark-1lb")?.packageOptions || [];
  const halfPoundCommercialOptions = products.find((product) => product.id === "shopee-medium-dark-half-lb")?.packageOptions || [];
  const commercialBeanOptionsMatch = onePoundCommercialOptions.length > 0 && onePoundCommercialOptions.length === halfPoundCommercialOptions.length;
  const halfPoundPricesAreCorrect = commercialBeanOptionsMatch && halfPoundCommercialOptions.every((option) => {
    const matchingOnePoundOption = onePoundCommercialOptions.find((onePoundOption) => onePoundOption.label === option.label);
    return Boolean(matchingOnePoundOption) && option.price === Math.round(matchingOnePoundOption.price / 2 + 15);
  });
  const clearedTemporaryCategories = products.every((product) => !emptyProductCategories.includes(product.category));
  const premiumCoffeeProductsExist = products.filter((product) => product.category === "精品咖啡豆").length === 2;
  const formulaBlendProductsExist =
    products.filter((product) => product.category === "配方豆專區").length === 2 &&
    products.find((product) => product.id === "formula-blend-series")?.packageOptions.length === 4 &&
    products.find((product) => product.id === "formula-blend-series-half")?.packageOptions.length === 4;
  return Boolean(
    categoryFieldsValid &&
      productFieldsValid &&
      productIdsUnique &&
      productCategoriesExist &&
      dripOnlySinglePack &&
      categories.length === 6 &&
      products.length >= 7 &&
      commercialBeanOptionsMatch &&
      halfPoundPricesAreCorrect &&
      clearedTemporaryCategories &&
      premiumCoffeeProductsExist &&
      formulaBlendProductsExist
  );
}

console.assert(validateStoreData(), "Store data validation failed: categories or products are missing required fields.");
console.assert(currency(15) === "$15", "Currency formatter should display TWD without decimals.");
console.assert(makeCartId("bean", "A", "原豆") !== makeCartId("bean", "A", "手沖"), "Different grind options should have different cart IDs.");
console.assert(products.filter((product) => product.category === "Coffee Review評分豆").length === 0, "Coffee Review評分豆 should be temporarily empty.");
console.assert(products.some((product) => product.id === "shopee-medium-dark-half-lb" && product.weight === "半磅裝 / 227g"), "Half-pound commercial bean product should exist.");
console.assert(products.filter((product) => product.category === "精品咖啡豆").length === 2, "Premium coffee bean category should contain two products.");
console.assert(products.filter((product) => product.category === "配方豆專區").length === 2, "Formula blend category should contain two grouped products.");
console.assert(products.find((product) => product.id === "formula-blend-series")?.packageOptions.length === 4, "Formula blend grouped product should contain four options.");
console.assert(products.find((product) => product.id === "formula-blend-series-half")?.packageOptions.length === 4, "Formula blend half-pound grouped product should contain four options.");
console.assert(infoSlides.length === 3, "Info carousel should contain three slides.");
console.assert(commercialHalfPoundOptions[0].price === 215, "Half-pound price should be half of one-pound price plus 15.");
console.assert(buildOrderItemsText([{ name: "測試商品", packageLabel: "100g", grindLabel: "咖啡原豆", quantity: 1, price: 100 }]).includes("測試商品"), "Order items text should include product names.");
console.assert(buildOrderItemsText([{ name: "A", packageLabel: "100g", grindLabel: "原豆", quantity: 1, price: 100 }, { name: "B", packageLabel: "200g", grindLabel: "手沖", quantity: 2, price: 200 }]).includes("\n"), "Multiple order items should be separated by newline escape.");
console.assert(new URLSearchParams({ payload: JSON.stringify({ test: true }) }).toString().includes("payload="), "Order submit body should include payload field for Apps Script.");

function FloatingIcons() {
  const items = [
    { icon: Bean, className: "left-[6%] top-[18%]" },
    { icon: Coffee, className: "right-[8%] top-[22%]" },
    { icon: Filter, className: "left-[16%] bottom-[16%]" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-10">
      {items.map(({ icon: Icon, className }, index) => (
        <motion.div key={index} animate={{ y: [0, -12, 0] }} transition={{ duration: 5 + index, repeat: Infinity }} className={`absolute ${className}`}>
          <Icon className="h-20 w-20 text-[#3b2415] md:h-28 md:w-28" />
        </motion.div>
      ))}
    </div>
  );
}

function CoffeeReviewAwardCard() {
  const awards = [
    { title: "93", text: "平衡度與甜感表現優異" },
    { title: "94", text: "精品層次與尾韻高度肯定", highlight: true },
    { title: "5+", text: "穩定烘焙與品牌品質堅持" },
  ];
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1f120b] via-[#5b351d] to-[#c08a49] p-8 text-white shadow-2xl ring-1 ring-[#d8c1a1] md:p-12">
      <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#f3c178]/20 blur-3xl" />
      <div className="relative z-10">
        <div className="mb-8 overflow-hidden rounded-[2rem] border border-[#f3c178]/30 bg-black/20 shadow-2xl">
          <StoreImage sizes="(min-width: 768px) 540px, 90vw" src={coffeeReviewAwardImage} alt="Coffee Review 高分評鑑榮耀" className="h-auto w-full object-cover" />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#f3c178]/60 bg-[#f3c178]/10 shadow-xl">
            <Award className="h-10 w-10 text-[#f3c178]" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-[0.4em] text-[#f3c178]">COFFEE REVIEW</p>
            <h3 className="mt-2 text-4xl font-black md:text-5xl">Coffee Review 評鑑榮耀</h3>
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {awards.map((item) => (
            <div key={item.title} className={`rounded-3xl border p-6 text-center ${item.highlight ? "border-[#f3c178]/40 bg-[#f3c178]/10" : "border-white/10 bg-white/10"}`}>
              <p className="text-sm tracking-[0.25em] text-[#f3c178]">COFFEE REVIEW</p>
              <p className={`mt-3 text-5xl font-black ${item.highlight ? "text-[#f3c178]" : ""}`}>{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-[#fff1df]">{item.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-[2rem] border border-white/10 bg-black/10 p-6 md:p-8">
          <p className="text-sm font-bold tracking-[0.3em] text-[#f3c178]">BRAND PHILOSOPHY</p>
          <h4 className="mt-4 text-2xl font-bold md:text-3xl">一杯咖啡，不只是提神，而是生活裡安定的節奏。</h4>
          <p className="mt-5 leading-8 text-[#fff1df]">豆之楓企業社相信，真正好的咖啡，不一定遙不可及。我們將精品咖啡的品質與烘焙穩定性，帶進每一位日常喝咖啡的人生活裡。</p>
          <p className="mt-4 leading-8 text-[#fff1df]">從商用優選豆、精品配方，到 Coffee Review 高分評測豆款，我們堅持風味平衡、乾淨甜感與耐喝性，讓每一次沖煮都能感受到咖啡真正的溫度。</p>
        </div>
      </div>
    </div>
  );
}

export default function CaobanCoffeeHomepage() {
  const [cart, setCart] = useState(readSavedCart);
  useEffect(() => {
    const refreshCart = (event) => {
      const shouldRefresh = event.type === "pageshow"
        ? event.persisted
        : event.key === cartStorageKey || event.key === null;
      if (shouldRefresh) setCart(readSavedCart());
    };

    window.addEventListener("storage", refreshCart);
    window.addEventListener("pageshow", refreshCart);

    if (new URLSearchParams(window.location.search).get("from") === "game") {
      requestAnimationFrame(() => {
        document.getElementById("cart")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    return () => {
      window.removeEventListener("storage", refreshCart);
      window.removeEventListener("pageshow", refreshCart);
    };
  }, []);
  const [pickupMethod, setPickupMethod] = useState("7-11 賣貨便");
  const [selectedProductCategory, setSelectedProductCategory] = useState(orchard ? "咖啡豆" : "全部商品");
  const [selectedPackages, setSelectedPackages] = useState(() => Object.fromEntries(products.map((product) => [product.id, product.packageOptions[0]])));
  const [selectedGrinds, setSelectedGrinds] = useState(() => Object.fromEntries(products.map((product) => [product.id, product.grindOptions[0] || "不需研磨"])));
  const [checkoutForm, setCheckoutForm] = useState(readCheckoutDraft);
  const [currentInfoSlide, setCurrentInfoSlide] = useState(0);
  const [storeKeyword, setStoreKeyword] = useState("");
  const [remoteStores, setRemoteStores] = useState({});
  const [storeDataStatus, setStoreDataStatus] = useState("loading");
  const [showOrderConfirm, setShowOrderConfirm] = useState(false);
  const [orderSubmitStatus, setOrderSubmitStatus] = useState("idle");
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const invoice = checkoutForm.invoiceType;
  const invoiceError =
    !Object.hasOwn(invoiceLabels, invoice) ? "請選擇發票方式" :
    invoice === "mobile" && !carrierPattern.test(checkoutForm.carrierNumber) ? "請輸入 / 加 7 碼英數字或符號（+、-、.）" :
    invoice === "company" && (!/^\d{8}$/.test(checkoutForm.taxId) || !checkoutForm.companyTitle.trim()) ? "請填寫 8 碼統一編號及公司抬頭" : "";
  const [isFloatingCartHidden, setIsFloatingCartHidden] = useState(true);
  const [atCheckout, setAtCheckout] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAtCheckout(entry.isIntersecting));
    observer.observe(document.getElementById("cart"));
    return () => observer.disconnect();
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const globalDiscountEligibleSubtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.excludeGlobalDiscount ? 0 : item.price * item.quantity), 0), [cart]);
  const globalDiscountAmount = useMemo(() => Math.round(globalDiscountEligibleSubtotal * globalDiscountRate), [globalDiscountEligibleSubtotal]);
  const discountedSubtotal = useMemo(() => cartSubtotal - globalDiscountAmount, [cartSubtotal, globalDiscountAmount]);
  const freeShippingSubtotal = useMemo(
    () => cart.reduce((sum, item) => {
      if (item.excludeFreeShipping) return sum;
      const itemSubtotal = item.price * item.quantity;
      const itemDiscount = item.excludeGlobalDiscount ? 0 : Math.round(itemSubtotal * globalDiscountRate);
      return sum + itemSubtotal - itemDiscount;
    }, 0),
    [cart]
  );
  const baseShippingFee = shippingFeesByMethod[pickupMethod] ?? shippingFeesByMethod["7-11 賣貨便"];
  const remaining = Math.max(0, freeShippingThreshold - freeShippingSubtotal);
  const shippingFee = cart.length && remaining > 0 ? baseShippingFee : 0;
  const cartTotal = useMemo(() => discountedSubtotal + shippingFee, [discountedSubtotal, shippingFee]);
  const isCheckoutBelowMinimum = cart.length > 0 && cartTotal < minimumCheckoutTotal;
  const checkoutDisabled = cart.length === 0 || isCheckoutBelowMinimum;
  const hasRecipientDetails = Boolean(checkoutForm.recipient.trim() && checkoutForm.phone.trim() && checkoutForm.email.trim());
  const collecting = pickupMethod === selfPickup;
  const [payment, setPayment] = useState("取貨時付款");
  const hasDeliveryDetails = collecting || (isStorePickup(pickupMethod) ? Boolean(checkoutForm.pickupStore.trim()) : Boolean(checkoutForm.deliveryAddress.trim()));
  const totals = {count: cartCount, subtotal: cartSubtotal, discount: globalDiscountAmount, method: pickupMethod, fee: shippingFee, remaining};
  const filteredProducts = products.filter(product => selectedProductCategory === "全部商品" ||
    (selectedProductCategory === "咖啡豆" ? product.category !== "濾掛咖啡" : product.category === selectedProductCategory));
  const currentSlide = infoSlides[currentInfoSlide];
  const storeConfig = storeDataConfigs[pickupMethod] || null;
  const loadedStores = useMemo(() => remoteStores[pickupMethod] || [], [remoteStores, pickupMethod]);
  const storeSource = useMemo(
    () => (isStorePickup(pickupMethod) ? (loadedStores.length > 0 ? loadedStores : storeConfig?.fallback || []) : []),
    [loadedStores, pickupMethod, storeConfig]
  );
  const filteredStores = useMemo(() => {
    const keyword = storeKeyword.trim().toLowerCase();
    if (!keyword) return [];
    return storeSource
      .filter((store) => `${store.name} ${store.id} ${store.city || ""} ${store.district || ""} ${store.address}`.toLowerCase().includes(keyword))
      .slice(0, 12);
  }, [storeKeyword, storeSource]);

  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } else {
      localStorage.removeItem(cartStorageKey);
    }
  }, [cart]);

  useEffect(() => {
    if (Object.values(checkoutForm).some(Boolean)) {
      localStorage.setItem(checkoutDraftStorageKey, JSON.stringify({ savedAt: Date.now(), form: { ...checkoutForm, carrierNumber: "" } }));
    } else {
      localStorage.removeItem(checkoutDraftStorageKey);
    }
  }, [checkoutForm]);

  useEffect(() => {
    let isMounted = true;
    async function loadPickupStores() {
      if (!storeConfig) {
        setRemoteStores((current) => ({ ...current, [pickupMethod]: [] }));
        setStoreDataStatus("skipped");
        return;
      }
      try {
        setStoreDataStatus("loading");
        const response = await fetch(storeConfig.url, { cache: "no-store" });
        if (!response.ok) throw new Error("門市資料載入失敗");
        const data = await response.json();
        const stores = Object.entries(data).map(([id, value]) => {
          const raw = value || {};
          const storeName = raw.store || raw.name || "";
          const address = raw.address || "";
          const cityMatch = address.match(/^(台北市|新北市|桃園市|台中市|台南市|高雄市|基隆市|新竹市|嘉義市|新竹縣|苗栗縣|彰化縣|南投縣|雲林縣|嘉義縣|屏東縣|宜蘭縣|花蓮縣|台東縣|澎湖縣|金門縣|連江縣)/);
          return {
            id,
            name: storeName.startsWith(storeConfig.prefix) ? storeName : `${storeConfig.prefix} ${storeName}${storeConfig.suffix}`,
            city: cityMatch?.[0] || "",
            district: "",
            address,
          };
        });
        if (isMounted) {
          setRemoteStores((current) => ({ ...current, [pickupMethod]: stores }));
          setStoreDataStatus(stores.length > 0 ? "ready" : "empty");
        }
      } catch {
        if (isMounted) {
          setRemoteStores((current) => ({ ...current, [pickupMethod]: [] }));
          setStoreDataStatus("fallback");
        }
      }
    }
    loadPickupStores();
    return () => {
      isMounted = false;
    };
  }, [pickupMethod, storeConfig]);

  function handleCheckoutForm(field, value) {
    setCheckoutForm((current) => ({ ...current, [field]: value }));
    setCheckoutErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function focusCheckout(field) {
    const target = field === "invoice"
      ? document.querySelector('#invoice input[type="radio"]')
      : document.getElementById("checkout-" + field);
    if (!target) return;
    target.focus({preventScroll:true});
    (field === "invoice" ? target.closest("fieldset") : target).scrollIntoView({block:"center",behavior:"instant"});
  }

  function handlePickupMethodChange(method) {
    if (method !== pickupMethod) {
      flushSync(() => {
        setPickupMethod(method);
        handleCheckoutForm("deliveryAddress", "");
        setStoreKeyword("");
        handleCheckoutForm("pickupStore", "");
      });
    }
    if (isStorePickup(method)) focusCheckout("storeSearch");
    else if (method !== selfPickup) focusCheckout("deliveryAddress");
  }

  function validateCheckoutForm() {
    const requiredFields = [
      ["recipient", "請填寫收件人姓名"],
      ["phone", "請填寫手機號碼"],
      ["email", "請填寫 Email"],
    ];
    if (isStorePickup(pickupMethod)) {
      requiredFields.push(["pickupStore", "請選擇或填寫超商門市"]);
    } else if (!collecting) {
      requiredFields.push(["deliveryAddress", "請填寫順豐收件地址"]);
    }
    const errors = Object.fromEntries(
      requiredFields.filter(([field]) => !checkoutForm[field].trim()).map(([field, message]) => [field, message])
    );
    const { storeId } = parsePickupStore(checkoutForm.pickupStore);

    if (isSevenElevenPickup(pickupMethod) && checkoutForm.pickupStore.trim() && !isValidStoreId(storeId)) {
      errors.pickupStore = "請從門市清單選擇有效的 7-11 門市，避免賣貨便店號空白";
    }

    if (invoiceError) errors.invoice = invoiceError;
    flushSync(() => setCheckoutErrors(errors));
    const first = Object.keys(errors)[0];
    if (!first) return true;
    if (first === "pickupStore") focusCheckout("storeSearch");
    else if (first === "invoice" && invoice === "mobile") focusCheckout("carrierNumber");
    else if (first === "invoice" && invoice === "company") focusCheckout(/^\d{8}$/.test(checkoutForm.taxId) ? "companyTitle" : "taxId");
    else focusCheckout(first);
    return false;
  }

  function handlePackageChange(productId, selectedLabel) {
    const product = products.find((item) => item.id === productId);
    const selectedOption = product?.packageOptions.find((option) => option.label === selectedLabel);
    if (!selectedOption) return;
    setSelectedPackages((current) => ({ ...current, [productId]: selectedOption }));
  }

  function handleGrindChange(productId, selectedGrind) {
    setSelectedGrinds((current) => ({ ...current, [productId]: selectedGrind }));
  }

  function getCartQuantity(productId) {
    const product = products.find((item) => item.id === productId);
    const selectedPackage = selectedPackages[productId] || product?.packageOptions[0];
    const selectedGrind = selectedGrinds[productId] || "不需研磨";
    if (!selectedPackage) return 0;
    const cartId = makeCartId(productId, selectedPackage.label, selectedGrind);
    return cart.find((item) => item.cartId === cartId)?.quantity ?? 0;
  }

  function addToCart(product) {
    const selectedPackage = selectedPackages[product.id] || product.packageOptions[0];
    const selectedGrind = selectedGrinds[product.id] || "不需研磨";
    const cartId = makeCartId(product.id, selectedPackage.label, selectedGrind);
    const finalPrice = finalPackagePrice(selectedPackage, product);
    const productDiscount = discountPercent(product);
    setCart((current) => {
      const exists = current.find((item) => item.cartId === cartId);
      if (exists) {
        return current.map((item) => (item.cartId === cartId ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [
        ...current,
        {
          ...product,
          cartId,
          packageLabel: selectedPackage.label,
          grindLabel: selectedGrind,
          price: finalPrice,
          originalPrice: selectedPackage.price,
          discountPercent: productDiscount,
          excludeGlobalDiscount: Boolean(product.excludeGlobalDiscount),
          excludeFreeShipping: Boolean(product.excludeFreeShipping),
          quantity: 1,
        },
      ];
    });
  }

  function updateQuantity(cartId, nextQuantity) {
    if (nextQuantity <= 0) {
      setCart((current) => current.filter((item) => item.cartId !== cartId));
      return;
    }
    setCart((current) => current.map((item) => (item.cartId === cartId ? { ...item, quantity: nextQuantity } : item)));
  }

  function selectStore(store) {
    const storeText = `${store.name}｜${store.id}｜${store.address}`;
    handleCheckoutForm("pickupStore", storeText);
    setStoreKeyword("");
    const next = ["recipient", "phone", "email"].find(key => !checkoutForm[key].trim());
    if (next) focusCheckout(next);
  }

  function openOrderConfirm() {
    if (cart.length === 0) return;
    if (cartTotal < minimumCheckoutTotal) return;
    if (!validateCheckoutForm()) return;
    setOrderSubmitStatus("idle");
    setShowOrderConfirm(true);
  }

  function buildOrderPayload() {
    const items = buildOrderItemsText(cart);
    const lineItems = buildOrderLineItems(cart);
    const itemSummary = cart.map((item) => `${item.name} ${item.packageLabel} ${item.grindLabel} x${item.quantity}`).join("；");
    const pickupStore = formatPickupStoreForMethod(pickupMethod, checkoutForm.pickupStore);
    const { storeName, storeId, storeAddress } = parsePickupStore(pickupStore);
    const orderTime = new Date().toLocaleString("zh-TW", { hour12: false });
    const shippingText = shippingFee === 0 ? "免運" : currency(shippingFee);
    const note = collecting ? ["預約自取：" + payment + "，LINE 約時間地點", checkoutForm.note].filter(Boolean).join("｜") : checkoutForm.note;
    const productNote = `${itemSummary}${checkoutForm.note ? `｜備註：${checkoutForm.note}` : ""}`;

    return {
      "時間戳記": orderTime,
      "電子郵件地址": checkoutForm.email,
      "取件人姓名": checkoutForm.recipient,
      "取件人手機": checkoutForm.phone,
      "Email": checkoutForm.email,
      "配送方式": pickupMethod,
      "取件門市": pickupStore,
      "收件地址": checkoutForm.deliveryAddress,
      "取貨方式": pickupMethod,
      "統一編號": checkoutForm.taxId,
      "公司抬頭": checkoutForm.companyTitle,
      "溫層": "常溫",
      "訂單金額": cartTotal,
      "備註": note,
      "商品": items,
      "運費金額": shippingFee,
      "買家下訂日期": orderTime,
      "商品備註": productNote,
      "其他資訊(FB/LINE/IG帳號)": checkoutForm.socialAccount,
      orderTime,
      recipient: checkoutForm.recipient,
      phone: checkoutForm.phone,
      email: checkoutForm.email,
      shippingMethod: pickupMethod,
      shippingRateVersion: "sf120",
      pickupMethod,
      pickupStore,
      deliveryAddress: checkoutForm.deliveryAddress,
      storeName,
      storeId,
      storeAddress,
      items,
      itemSummary,
      lineItems,
      subtotal: currency(cartSubtotal),
      discount: currency(globalDiscountAmount),
      shippingFee: shippingText,
      total: currency(cartTotal),
      totalNumber: cartTotal,
      taxId: checkoutForm.taxId,
      companyTitle: checkoutForm.companyTitle,
      invoiceType: invoice,
      carrierNumber: invoice === "mobile" ? checkoutForm.carrierNumber : "",
      note,
      ...(collecting && { pickupPayment: payment }),
      socialAccount: checkoutForm.socialAccount,
      myshipRecipientName: checkoutForm.recipient,
      myshipRecipientPhone: checkoutForm.phone,
      myshipStoreId: storeId,
      myshipStoreName: storeName,
      myshipStoreAddress: storeAddress,
      myshipRemark: productNote,
    };
  }

  function closeOrderComplete() {
    setShowOrderConfirm(false);
    setCart([]);
    setCheckoutForm(emptyCheckoutForm);
    localStorage.removeItem(checkoutDraftStorageKey);
    setOrderSubmitStatus("idle");
  }

  async function submitOrder() {
    if (invoicePreview || invoiceError) return;
    if (cart.length === 0 || orderSubmitStatus === "submitting") return;
    if (cartTotal < minimumCheckoutTotal) return;
    try {
      setOrderSubmitStatus("submitting");
      const formBody = new URLSearchParams();
      formBody.append("payload", JSON.stringify(buildOrderPayload()));
      const submitRequest = fetch(orderApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: formBody.toString(),
      });
      await Promise.race([
        submitRequest,
        new Promise((resolve) => window.setTimeout(resolve, orderSubmitUiTimeoutMs)),
      ]);
      localStorage.removeItem(checkoutDraftStorageKey);
      setOrderSubmitStatus("success");
    } catch {
      setOrderSubmitStatus("error");
    }
  }

  return (
    <main className={`min-h-screen bg-[#f6efe4] text-[#2a1a10] ${orchard ? "cream" : ""}`}>
      {!showOrderConfirm && (!cart.length || isFloatingCartHidden) && <FloatingContact />}
      {cartCount > 0 && !showOrderConfirm && !atCheckout && isFloatingCartHidden && (
        <div className="fixed left-[4.25rem] right-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex min-h-16 items-center justify-between gap-1 rounded-full bg-[#2a1a10] pl-4 pr-2 text-sm font-bold text-white shadow-2xl ring-1 ring-[#e8c89d]/50 md:left-auto md:right-6 md:min-h-12 md:gap-5 md:pl-5 md:pr-1">
          <span aria-live="polite">已選 {cartCount} 件<span className="hidden md:inline"> · </span><span className="block md:inline">商品折後 <strong className="text-base text-[#ffda99] md:text-sm md:text-white">{currency(discountedSubtotal)}</strong></span></span>
          <button type="button" aria-label="查看明細" onClick={() => setIsFloatingCartHidden(false)} className="min-h-12 min-w-11 shrink-0 px-1 text-[#ffda99] underline underline-offset-4 md:min-h-11 md:min-w-0">明細</button>
          <a href="#cart" className="shrink-0 rounded-full bg-[#f3c178] px-5 py-3 text-base text-[#2a1a10] min-[360px]:px-6 md:px-4 md:text-sm">結帳</a>
        </div>
      )}

      {cartCount > 0 && !showOrderConfirm && !atCheckout && !isFloatingCartHidden && (
        <aside
          aria-label="已選購商品"
          className="fixed max-h-[85dvh] overflow-y-auto inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-2xl border border-[#dccbb2] bg-[#fff8ec]/95 p-3 text-[#2a1a10] shadow-2xl backdrop-blur md:inset-x-auto md:bottom-auto md:right-6 md:top-24 md:w-96 md:p-4"
        >
          <div className="flex items-center justify-between gap-3 md:items-start md:gap-4">
            <div>
              <p className="hidden text-xs font-bold tracking-[0.25em] text-[#8a603b] md:block">SELECTED</p>
              <h2 className="text-base font-bold md:mt-1 md:text-lg">已選購商品</h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="rounded-full bg-[#efe2cf] px-3 py-1 text-xs font-bold text-[#7a4c2b] md:text-sm">
                {cartCount} 件商品
              </div>
              <button
                type="button"
                onClick={() => setIsFloatingCartHidden(true)}
                className="rounded-full bg-white p-1.5 text-[#7a4c2b] shadow-sm transition hover:bg-[#efe2cf]"
                aria-label="隱藏已選購商品"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-2 max-h-[32dvh] space-y-2 overflow-y-auto md:max-h-64">
            {cart.map((item) => (
              <div key={item.cartId} className="grid min-w-[220px] grid-cols-[40px_1fr_auto] gap-2 rounded-xl bg-[#f6efe4] p-2 md:min-w-0 md:grid-cols-[56px_1fr_auto] md:gap-3">
                <StoreImage sizes="56px" src={item.image} alt={item.name} className="h-10 w-10 rounded-lg bg-white object-cover md:h-14 md:w-14" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold md:text-sm">{item.name}</p>
                  <p className="mt-0.5 truncate text-xs text-[#66513f] md:mt-1">{item.packageLabel}</p>
                  <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5 text-xs md:mt-1 md:text-sm">{item.originalPrice > item.price && <span className="text-[#66513f] line-through">原價 {currency(item.originalPrice)}</span>}<span className="text-[#66513f]">單價 {currency(item.price)}</span><span className="font-bold text-[#7a4c2b]">小計 {currency(item.price * item.quantity)}</span></div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                    className="rounded-full bg-white p-1 text-[#2a1a10] shadow-sm md:p-1.5"
                    aria-label={`減少 ${item.name} 數量`}
                  >
                    <Minus className="h-3 w-3 md:h-3.5 md:w-3.5" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold md:w-6 md:text-sm">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                    className="rounded-full bg-[#f3c178] p-1 text-[#2a1a10] shadow-sm md:p-1.5"
                    aria-label={`增加 ${item.name} 數量`}
                  >
                    <Plus className="h-3 w-3 md:h-3.5 md:w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.cartId, 0)}
                    className="hidden rounded-full bg-white p-1.5 text-[#8a3d2b] shadow-sm md:block"
                    aria-label={`移除 ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-3 border-t border-[#dccbb2] pt-3">
            <PriceSummary {...totals} compact />
            <a
              href="#cart" onClick={() => setIsFloatingCartHidden(true)}
              className="inline-flex w-full items-center justify-center rounded-full bg-[#2a1a10] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#4b2d1a] md:mt-3 md:py-3"
            >
              前往結帳 <ShoppingCart className="ml-2 h-4 w-4" />
            </a>
          </div>
        </aside>
      )}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2a1a10] via-[#4b2d1a] to-[#8a603b] text-[#fff8ec]">
        <FloatingIcons />
        <nav className="relative z-10 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6">
          <div className="flex items-center gap-3">
            <StoreImage priority sizes="80px" src={brandLogoImage} alt="豆之楓企業社 LOGO" className="size-14 md:size-20 rounded-xl bg-white object-contain p-1 shadow-lg" />
            <div>
              <p className="text-[10px] tracking-[0.16em] md:text-sm text-[#e8c89d]">DOU ZHI FENG COFFEE</p>
              <h1 className="text-xl font-semibold">豆之楓企業社</h1>
            </div>
          </div>
          <div className="hidden md:flex w-full flex-wrap items-center gap-3 lg:w-auto">
            <div className="flex-1"><ContactLinks /></div>
            <a href="#cart" className="hidden items-center rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white md:inline-flex"><ShoppingCart className="mr-2 h-4 w-4" /> 購物車 {cartCount}</a>
          </div>
          <a href="#cart" aria-label="購物車" className="flex items-center gap-1 p-2 md:hidden"><ShoppingCart size={21}/>{cartCount}</a>
        </nav>
        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-6 pb-8 pt-2 md:pb-20 md:pt-10 md:grid-cols-[1.1fr_0.9fr] md:items-center md:pt-16">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="text-sm font-bold tracking-wider text-[#f3c178]">{globalDiscountLabel} · 折後滿 $1,000 免運</p>
            <h2 className="mt-3 max-w-3xl text-4xl font-black leading-[1.2] tracking-tight md:text-6xl">把一杯好咖啡<br /><span className="text-[#f3c178]">帶進每一天</span></h2>
            <div className="mt-7 grid max-w-md grid-cols-2 gap-3">
              {(orchard ? ["咖啡豆","濾掛咖啡"] : ["濾掛咖啡","咖啡豆"]).map((category,index) => (
                <a key={category} href="#products" onClick={() => setSelectedProductCategory(category)} className={`flex items-center justify-center gap-2 rounded-full py-4 text-sm font-bold sm:text-base ${index ? "border border-[#f3c178]" : "bg-[#f3c178] text-[#2a1a10] shadow-lg"}`}>
                  {category === "咖啡豆" ? <Bean size={18}/> : <Coffee size={18}/>}{orchard ? "選購" : "選"}{category}
                </a>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 text-sm text-[#ffe2ac]">
              <a className="py-3" href={contactLinks[0].url} target="_blank" rel="noreferrer">不知道怎麼選？問 LINE</a>
              <a className="py-3" href={`${import.meta.env.BASE_URL}game.html`}>虛擬咖啡工坊 ›</a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="relative">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-[#f3c178]/20 blur-2xl" />
            {orchard ?
              <StoreImage priority sizes="(min-width: 768px) 74vw, 100vw"
                src={import.meta.env.BASE_URL + (roasting ? "images/coffee-roasting.png" : "images/coffee-harvest.png")}
                alt={roasting ? "陽光照進烘豆房，剛烘好的咖啡豆從烘豆機落入冷卻盤" : "晨光中的中美洲咖啡園，採收者頭頂一籃紅熟咖啡櫻桃，眺望遠山"} /> :
              <img fetchPriority="high" src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80" alt="咖啡豆與精品咖啡器材" className="relative h-44 md:h-[420px] w-full rounded-[2.5rem] object-cover shadow-2xl" />}
          </motion.div>
        </div>
      </section>

      <section id="products" className="bg-[#2a1a10] px-4 py-7 text-[#fff8ec] md:px-6 md:py-20">
        {orchard && <CoffeeBranches />}
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-bold md:text-5xl">選購咖啡</h2>
            </div>
            <div className="text-sm font-bold text-[#f3c178]">{cartCount} 件｜商品折後 {currency(discountedSubtotal)}</div>
          </div>
          <div className="mb-4 grid grid-cols-2 gap-2 md:flex md:flex-wrap">
            {productCategoryTabs.map((category) => (
              <button key={category} aria-pressed={selectedProductCategory === category} type="button" onClick={() => setSelectedProductCategory(category)} className={`shrink-0 rounded-full px-2 md:px-5 py-3 text-sm font-bold transition ${selectedProductCategory === category ? "bg-[#f3c178] text-[#2a1a10]" : "bg-white/10 text-[#fff8ec] hover:bg-white/15"}`}>{category}</button>
            ))}
          </div>
          <p className="mb-4 text-sm text-[#e8d7bf]">{selectedProductCategory === "咖啡豆" ? "咖啡豆全系列 · " : ""}選好規格後，按 ＋ 加入購物車。</p>
          {filteredProducts.length === 0 ? (
            <div className="rounded-[2rem] border border-white/10 bg-[#3a2518] p-10 text-center text-[#dcc7ad]">此分類目前暫時清空，後續可加入新品項。</div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {filteredProducts.map((product) => {
                  const selectedPackage = selectedPackages[product.id] || product.packageOptions[0];
                  const selectedGrind = selectedGrinds[product.id] || "不需研磨";
                  const cartId = makeCartId(product.id, selectedPackage.label, selectedGrind);
                  const quantity = getCartQuantity(product.id);
                  const isSoldOut = product.status === "soldout";
                  const selectedFinalPrice = finalPackagePrice(selectedPackage, product);
                  const hasSelectedPackageSale = packageIsOnSale(selectedPackage, product);
                  const hasChoices = product.packageOptions.length > 1 || product.grindOptions.length > 0;
                  return (
                    <article key={product.id} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 rounded-3xl bg-[#3a2518] p-3 shadow-xl shadow-black/15 ring-1 ring-white/10">
                      <StoreImage sizes="76px" src={product.image} alt={product.name} className="h-[76px] w-[76px] rounded-2xl bg-white object-contain p-1.5" />
                      <div className="min-w-0">
                        {product.category !== "濾掛咖啡" && <p className="text-xs font-bold text-[#f3c178]">{product.category}</p>}
                        <h3 className="mt-1 leading-snug text-base font-bold text-[#fff8ec]">{product.name}</h3>
                        <p className="mt-1 text-sm text-[#edd1ad]">{flavorNotes[product.id] || product.taste.split(/[，。 (]/)[0]}</p>
                        <p className="mt-1 text-sm font-black text-[#f3c178]">{hasSelectedPackageSale && <span className="mr-1 text-xs font-normal text-[#dcc7ad] line-through">{currency(selectedPackage.price)}</span>}{currency(selectedFinalPrice)} <span className="text-xs font-medium text-[#dcc7ad]">／{selectedPackage.label}</span></p>
                      </div>
                      {hasChoices && (
                        <div className="col-span-2 grid gap-2 border-t border-white/10 pt-3">
                          {product.packageOptions.length > 1 && <div><label className="mb-1.5 block text-xs font-bold tracking-wide text-[#f3c178]">還有 {product.packageOptions.length - 1} 種品項可選・點此切換</label><select aria-label={`${product.name} 品項`} value={selectedPackage.label} onChange={(event) => handlePackageChange(product.id, event.target.value)} className="w-full cursor-pointer rounded-xl border border-[#f3c178]/60 bg-[#5a351d] px-3 py-2.5 text-sm font-bold text-white outline-none transition focus:border-[#ffe0a6] focus:ring-2 focus:ring-[#f3c178]/30">{product.packageOptions.map((option) => <option key={option.label} value={option.label} className="text-black">{option.label}｜{currency(finalPackagePrice(option, product))}</option>)}</select></div>}
                          {product.grindOptions.length > 0 && <select aria-label={`${product.name} 研磨方式`} value={selectedGrind} onChange={(event) => handleGrindChange(product.id, event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-[#f3c178]">{product.grindOptions.map((option) => <option key={option} value={option} className="text-black">{option}</option>)}</select>}
                        </div>
                      )}
                      <div className="col-span-2 flex items-center justify-between border-t border-white/10 pt-2">
                        <span className="text-xs font-bold text-[#ffcfca]">{hasSelectedPackageSale && selectedPackage.salePrice && "限時特價 · "}{product.excludeGlobalDiscount ? "不另享 8.5 折" : "結帳再享 8.5 折"}{product.excludeFreeShipping && " · 不累計免運"}</span>
                        {isSoldOut ? <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white/70">售完</span> : <div className="flex items-center shrink-0 gap-3 rounded-full bg-white/10 p-1"><button type="button" onClick={() => quantity > 0 && updateQuantity(cartId, quantity - 1)} disabled={quantity === 0} className="rounded-full bg-white p-3 text-[#2a1a10] disabled:cursor-not-allowed disabled:opacity-40" aria-label={`減少 ${product.name} 數量`}><Minus className="h-4 w-4" /></button><span className="w-7 text-center font-bold text-white">{quantity}</span><button type="button" onClick={() => quantity > 0 ? updateQuantity(cartId, quantity + 1) : addToCart(product)} className="rounded-full bg-[#f3c178] p-3 text-[#2a1a10]" aria-label={`增加 ${product.name} 數量`}><Plus className="h-4 w-4" /></button></div>}
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="hidden overflow-hidden rounded-[2rem] bg-[#3a2518] shadow-2xl ring-1 ring-white/10 md:block">
              <div className="hidden grid-cols-[180px_1.3fr_0.8fr_0.75fr_0.8fr] gap-5 border-b border-white/10 bg-white/5 px-6 py-4 text-sm font-bold tracking-[0.15em] text-[#dcc7ad] md:grid"><span>圖片</span><span>品項 / 規格</span><span>分類 / 烘焙</span><span>價格</span><span className="text-right">選購</span></div>
              <div className="divide-y divide-white/10">
                {filteredProducts.map((product) => {
                  const selectedPackage = selectedPackages[product.id] || product.packageOptions[0];
                  const selectedGrind = selectedGrinds[product.id] || "不需研磨";
                  const cartId = makeCartId(product.id, selectedPackage.label, selectedGrind);
                  const quantity = getCartQuantity(product.id);
                  const isSoldOut = product.status === "soldout";
                  const productDiscount = discountPercent(product);
                  const selectedFinalPrice = finalPackagePrice(selectedPackage, product);
                  const hasSelectedPackageSale = packageIsOnSale(selectedPackage, product);
                  const hasProductSale = product.packageOptions.some((option) => packageIsOnSale(option, product));
                  return (
                    <article key={product.id} className="grid gap-4 px-4 py-5 transition hover:bg-white/5 md:grid-cols-[180px_1.3fr_0.8fr_0.75fr_0.8fr] md:items-center md:gap-5 md:px-6 md:py-6">
                      <StoreImage sizes="180px" src={product.image} alt={product.name} className="h-40 w-full rounded-2xl bg-white object-contain p-2 shadow-lg md:h-52 md:w-[180px]" />
                      <div>
                        <div className="mb-2 flex flex-wrap gap-2"><span className="inline-flex rounded-full bg-[#f3c178]/10 px-3 py-1 text-xs font-bold text-[#f3c178] md:hidden">{product.category}</span>{hasProductSale && <span className="inline-flex rounded-full bg-[#ffcfca] px-3 py-1 text-xs font-black text-[#8a3d2b]">限時優惠</span>}{isSoldOut && <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-[#8a3d2b]">售完</span>}</div>
                        <h3 className="text-xl font-bold">{product.name}</h3>
                        <p className="mt-1 text-xs text-[#dcc7ad] md:hidden">{product.roast}｜{product.weight}</p>
                        <p className="mt-2 text-sm leading-6 text-[#f3c178]">{product.taste}</p>
                        <div className="mt-3 flex flex-wrap gap-2" aria-label={`${product.name} 風味標籤`}>{flavorTags(product).map((tag) => <span key={tag} className="rounded-full border border-[#f3c178]/40 bg-[#f3c178]/10 px-3 py-1 text-xs font-bold text-[#f6d7a6]">{tag}</span>)}</div>
                        {!product.excludeGlobalDiscount && <p className="mt-3 inline-flex rounded-full bg-[#ffcfca] px-3 py-1 text-xs font-black text-[#5a241d]">8.5 折・結帳自動優惠</p>}
                        <div className="mt-4 hidden rounded-2xl border border-white/10 bg-black/10 p-4 md:block">
                          <p className="mb-3 text-xs font-bold tracking-[0.15em] text-[#dcc7ad]">各品項條列</p>
                          <div className="max-h-52 overflow-y-auto rounded-xl bg-white/5 p-3">
                            <ul className="space-y-2 text-sm text-[#fff1df]">
                              {product.packageOptions.map((option) => (
                                <li key={option.label} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 transition ${selectedPackage.label === option.label ? "bg-[#f3c178] text-[#2a1a10]" : "bg-white/5 hover:bg-white/10"}`} onClick={() => handlePackageChange(product.id, option.label)}>
                                  <span>{option.label}</span><span className="shrink-0 font-bold">{packageIsOnSale(option, product) ? <><span className="mr-2 text-xs opacity-70 line-through">{currency(option.price)}</span><span>優惠 {currency(finalPackagePrice(option, product))}</span></> : currency(option.price)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-3 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-bold tracking-[0.1em] text-[#f3c178]">{product.packageOptions.length > 1 ? `選擇其他咖啡品項（共 ${product.packageOptions.length} 種・點此切換）` : "商品規格"}</label>
                            <select value={selectedPackage.label} onChange={(event) => handlePackageChange(product.id, event.target.value)} className="w-full cursor-pointer rounded-2xl border border-[#f3c178]/60 bg-[#5a351d] px-4 py-3 text-sm font-bold text-white outline-none transition hover:border-[#ffe0a6] focus:border-[#ffe0a6] focus:ring-2 focus:ring-[#f3c178]/30">
                              {product.packageOptions.map((option) => (<option key={option.label} value={option.label} className="text-black">{option.label}｜{packageIsOnSale(option, product) ? `優惠 ${currency(finalPackagePrice(option, product))}` : currency(option.price)}</option>))}
                            </select>
                          </div>
                          {product.grindOptions.length > 0 && (
                            <div>
                              <label className="mb-2 block text-xs font-bold tracking-[0.15em] text-[#dcc7ad]">研磨方式</label>
                              <select value={selectedGrind} onChange={(event) => handleGrindChange(product.id, event.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none transition focus:border-[#f3c178]">
                                {product.grindOptions.map((option) => (<option key={option} value={option} className="text-black">{option}</option>))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="hidden text-sm leading-6 text-[#dcc7ad] md:block">
                        <p className="font-bold text-[#fff8ec]">{product.category}</p>
                        <p className="mt-2">{product.roast}</p>
                        <p className="mt-1">{product.weight}</p>
                        <p className="mt-3 text-xs text-[#f3c178]">產地：{product.origin}</p>
                        <p className="mt-1 text-xs">保存：{product.storage}</p>
                        <p className="mt-1 text-xs">負責廠商：{product.supplierInfo}</p>
                      </div>
                      <div>{hasSelectedPackageSale && <p className="text-sm text-[#dcc7ad] line-through">原價 {currency(selectedPackage.price)}</p>}<p className="text-2xl font-black text-[#f3c178]">{hasSelectedPackageSale && <span className="mr-2 text-sm">優惠價</span>}{currency(selectedFinalPrice)}</p>{hasSelectedPackageSale && <p className="mt-1 text-xs font-black text-[#ffcfca]">{selectedPackage.salePrice ? "限時優惠" : `${productDiscount}% OFF`}</p>}{!product.excludeGlobalDiscount && <p className="mt-1 text-xs font-black text-[#ffcfca]">結帳再享 8.5 折優惠</p>}<p className="mt-1 text-xs text-[#dcc7ad]">{selectedPackage.label}</p>{product.grindOptions.length > 0 && <p className="mt-1 text-xs text-[#dcc7ad]">{selectedGrind}</p>}</div>
                      <div className="flex items-center justify-start gap-3 md:justify-end">
                        {isSoldOut ? (
                          <button type="button" disabled className="inline-flex cursor-not-allowed items-center justify-center rounded-full bg-white/30 px-5 py-3 font-bold text-white/70">售完</button>
                        ) : quantity > 0 ? (
                          <div className="flex w-full items-center justify-between gap-2 rounded-full bg-white/10 p-1 md:w-auto md:justify-start">
                            <button type="button" onClick={() => updateQuantity(cartId, quantity - 1)} className="rounded-full bg-white p-2 text-[#2a1a10]" aria-label={`減少 ${product.name} 數量`}><Minus className="h-4 w-4" /></button>
                            <span className="w-8 text-center font-bold">{quantity}</span>
                            <button type="button" onClick={() => updateQuantity(cartId, quantity + 1)} className="rounded-full bg-[#f3c178] p-2 text-[#2a1a10]" aria-label={`增加 ${product.name} 數量`}><Plus className="h-4 w-4" /></button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => addToCart(product)} className="inline-flex w-full items-center justify-center rounded-full bg-[#f3c178] px-5 py-3 font-bold text-[#2a1a10] transition hover:scale-[1.02] md:w-auto">加入 <Plus className="ml-2 h-4 w-4" /></button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              </div>
            </>
          )}
        </div>
      </section>
      <section className="bg-[#4b2d1a] px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold">關於豆之楓企業社</h2>
            <div className="mt-6 max-w-2xl border-l-2 border-[#f3c178]/70 pl-5 text-lg leading-8 text-[#f8e7cf]"><p>咖啡不只是風味，更是日常裡值得被好好對待的片刻。</p><p className="mt-3 text-base leading-7 text-[#e8d7bf]">我們精選多國產區生豆，以穩定烘焙、專業研磨與真誠服務，讓每一杯都保有乾淨香氣、平衡口感與溫暖回甘。</p></div>
        </div>
      </section>
      <section className="bg-[#efe2cf] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
            <div>
              <p className="text-sm font-bold tracking-[0.3em] text-[#8a603b]">COFFEE REVIEW AWARDS</p>
              <h2 className="mt-3 text-3xl font-bold md:text-5xl">Coffee Review 評鑑榮耀</h2>
              <p className="mt-6 text-lg leading-9 text-[#5c4531]">Coffee Review 是國際知名精品咖啡評測平台，能獲得 90 分以上，代表咖啡在甜感、乾淨度、平衡與層次表現上，已達國際精品等級。</p>
              <p className="mt-5 text-lg leading-9 text-[#5c4531]">豆之楓企業社累積多次 93、94 高分評測肯定，我們不追求過度華麗，而是專注於每一次沖煮都能呈現穩定、耐喝、具有記憶點的風味。</p>
              <p className="mt-5 text-lg leading-9 text-[#5c4531]">希望讓更多人用合理價格，也能接觸真正具有國際精品水準的咖啡體驗。</p>
            </div>
            <CoffeeReviewAwardCard />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#f7efe3] px-6 py-16">
        <div className="relative mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-2xl ring-1 ring-[#dccbb2]">
            <motion.div key={currentSlide.title} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }} className="relative min-h-[420px] overflow-hidden md:min-h-[620px]">
              <StoreImage sizes="100vw" src={currentSlide.image} alt={currentSlide.title} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 px-6 pb-8 pt-24 md:px-10">
                <button type="button" onClick={() => setCurrentInfoSlide((current) => (current === 0 ? infoSlides.length - 1 : current - 1))} className="rounded-full border border-white/30 bg-black/20 px-5 py-3 font-bold text-white backdrop-blur-sm transition hover:bg-white/10">上一張</button>
                <div className="flex gap-2">
                  {infoSlides.map((slide, index) => (
                    <button key={slide.title} type="button" onClick={() => setCurrentInfoSlide(index)} aria-label={`切換到 ${slide.title}`} className={`h-2.5 rounded-full transition-all ${currentInfoSlide === index ? "w-10 bg-white" : "w-2.5 bg-white/40"}`} />
                  ))}
                </div>
                <button type="button" onClick={() => setCurrentInfoSlide((current) => (current === infoSlides.length - 1 ? 0 : current + 1))} className="rounded-full border border-white/30 bg-black/20 px-5 py-3 font-bold text-white backdrop-blur-sm transition hover:bg-white/10">下一張</button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      <section id="grinding-service" className="bg-[#f7efe3] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <p className="text-sm font-bold tracking-[0.3em] text-[#8a603b]">PROFESSIONAL GRINDING</p>
            <h2 className="mt-3 text-3xl font-bold text-[#2a1a10] md:text-5xl">專業研磨服務</h2>
            <p className="mt-4 leading-7 text-[#66513f]">選購咖啡豆時可依沖煮方式選擇原豆或研磨粉。我們使用 Ditting 專業磨豆設備，依義式、手沖、摩卡壺與法壓等需求協助設定研磨粗細。</p>
          </div>
          <div className="grid gap-7 lg:grid-cols-2">
            <article className="overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-[#dccbb2]">
              <StoreImage sizes="(min-width: 768px) 600px, 90vw" src={ditting1203Image} alt="Ditting 1203 專業代客研磨服務" className="h-auto w-full object-cover" />
              <div className="p-6"><h3 className="text-xl font-bold text-[#2a1a10]">依沖煮方式精準研磨</h3><p className="mt-2 leading-7 text-[#66513f]">下單時選擇研磨方式即可，我們會依你的器材需求處理；若不確定，建議選擇原豆以保留最佳新鮮度。</p></div>
            </article>
            <article className="overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-[#dccbb2]">
              <StoreImage sizes="(min-width: 768px) 600px, 90vw" src={ditting804Image} alt="Ditting 804 研磨粗細選擇說明" className="h-auto w-full object-cover" />
              <div className="p-6"><h3 className="text-xl font-bold text-[#2a1a10]">研磨粗細對應建議</h3><p className="mt-2 leading-7 text-[#66513f]">#2.5–3 適合義式與手壓濃縮；#8 適合手沖、美式與冰滴；#9 適合法壓壺與濾泡式沖煮。</p></div>
            </article>
          </div>
          <p className="mt-6 text-center text-sm font-bold text-[#8a603b]">提醒：咖啡豆研磨後無法退換，請依使用器材選擇適合的研磨方式。</p>
        </div>
      </section>

      <section id="cart" className="px-4 py-14 md:px-6 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-[#dccbb2] md:p-10">
            <div className="mb-8 flex items-center justify-between"><div><p className="text-sm font-bold tracking-[0.3em] text-[#8a603b]">CART</p><h2 className="mt-2 text-3xl font-bold">購物車</h2></div><div className="rounded-full bg-[#efe2cf] px-4 py-2 text-sm font-bold text-[#7a4c2b]">{cartCount} 件商品</div></div>
            {cart.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#cdb99e] bg-[#f6efe4] p-8 text-center text-[#66513f]">購物車是空的，<a className="underline" href="#products">前往選購咖啡</a>。</div>
            ) : (
              <div className="space-y-5">
                {cart.map((item) => (
                  <div key={item.cartId} className="grid grid-cols-[72px_1fr] gap-3 rounded-3xl bg-[#f6efe4] p-3 md:grid-cols-[96px_1fr_auto] md:items-center md:gap-4 md:p-4">
                    <StoreImage sizes="96px" src={item.image} alt={item.name} className="h-[72px] w-[72px] rounded-2xl object-cover md:h-24 md:w-24" />
                    <div><h3 className="font-bold">{item.name}</h3><p className="mt-1 text-sm text-[#66513f]">{item.taste}</p><p className="mt-1 text-xs font-bold text-[#8a603b]">{item.packageLabel}</p><p className="mt-1 text-xs text-[#66513f]">{item.grindLabel}</p><div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">{item.originalPrice > item.price && <span className="text-[#66513f] line-through">原價 {currency(item.originalPrice)}</span>}<span className="text-[#66513f]">單價 {currency(item.price)}</span><span className="font-bold text-[#7a4c2b]">小計 {currency(item.price * item.quantity)}</span></div></div>
                    <div className="col-span-2 flex items-center justify-between gap-3 border-t border-[#e8d8c3] pt-3 md:col-auto md:border-0 md:pt-0"><button type="button" onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="rounded-full bg-white p-2 shadow-sm" aria-label="減少數量"><Minus className="h-4 w-4" /></button><span className="w-8 text-center font-bold">{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="rounded-full bg-white p-2 shadow-sm" aria-label="增加數量"><Plus className="h-4 w-4" /></button><button type="button" onClick={() => updateQuantity(item.cartId, 0)} className="rounded-full bg-white p-2 text-[#8a3d2b] shadow-sm" aria-label="移除商品"><Trash2 className="h-4 w-4" /></button></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-[2rem] bg-[#8a603b] p-7 text-white shadow-xl md:p-10">
            <p className="text-sm font-bold tracking-[0.3em] text-[#f3c178]">CHECKOUT</p><h2 className="mt-2 text-3xl font-bold">結帳與取貨</h2>
            <h3 className="mt-6 font-bold">選擇配送或自取</h3>
            <div className="mt-5 grid grid-cols-4 gap-2" aria-label="結帳步驟">
              {[{ label: "商品", done: cart.length > 0 }, { label: "配送", done: Boolean(pickupMethod) }, { label: "資料", done: !invoiceError && hasRecipientDetails && hasDeliveryDetails }, { label: "確認", done: false }].map((step, index) => (
                <div key={step.label} className={`rounded-xl px-2 py-2 text-center text-xs font-bold ${step.done ? "bg-[#f3c178] text-[#2a1a10]" : "bg-white/10 text-[#fff1df]"}`}><span className="mr-1 opacity-70">{index + 1}</span>{step.label}</div>
              ))}
            </div>
            <p className="mt-3 text-sm text-[#fff1df]">{cart.length === 0 ? "先選擇商品加入購物車。" : !hasDeliveryDetails ? "下一步：選擇配送方式與取貨門市／收件地址。" : !hasRecipientDetails ? "下一步：填寫收件人、手機與 Email。" : invoiceError || "資料已備妥，請確認總計後送出訂單。"}</p>
            <div id="checkout-guide" className="mt-5 space-y-5">
            <section className="rounded-2xl bg-[#fff8ed] p-4 text-base leading-7 text-[#402615]">
              <h3 className="flex items-center gap-2 text-lg font-bold"><Tag size={20}/>優惠活動</h3>
              <motion.div className="promo-reveal relative my-3 overflow-hidden rounded-xl bg-[#ffebc8] px-3 py-3 font-bold text-[#873610]"
                viewport={{ once: true, amount: 0.65 }}
                onViewportEnter={({target}) => target.classList.add("promo-play")}>
                <p className="text-xl">{globalDiscountLabel}</p>
                <p className="mt-1 text-lg">折後滿 {currency(freeShippingThreshold)} 免運</p>
              </motion.div>
              {discountExceptions.length > 0 && <p><strong>不另享 8.5 折：</strong>{discountExceptions.join("、")}</p>}
              {shippingExceptions.length > 0 && <p>不累計免運：{shippingExceptions.join("、")}</p>}
              <div className="mt-3 border-t border-[#dac5ac] pt-3">
                <p className="font-bold text-[#a12716]">超商寄件限重 5 公斤</p>
                <p>超過請拆單，或改選順豐快遞。</p>
              </div>
            </section>
            <div className="space-y-3 rounded-2xl bg-[#fff8ed] p-3 text-[#382113]">
              <h3 className="text-lg font-bold">配送方式</h3>
              <p className="text-sm">超商取貨、順豐宅配皆為貨到付款。</p>
              {pickupMethodOptions.map(method => {
                const active = pickupMethod === method;
                const Icon = method === selfPickup ? CalendarCheck : isStorePickup(method) ? Store : Truck;
                const fee = remaining ? shippingFeesByMethod[method] : 0;
                return <button key={method} type="button" aria-pressed={active} onClick={() => handlePickupMethodChange(method)}
                  className={`flex min-h-14 w-full items-center gap-2 rounded-xl border px-3 py-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74340f] ${active ? "bg-[#853b13] border-[#853b13] text-white" : "bg-white border-[#ae8762] hover:bg-[#ffebcc]"}`}>
                  <Icon size={20} className="shrink-0" aria-hidden="true" />
                  <span className="flex-1">{method}</span>
                  <span>{fee ? currency(fee) : "免運"}</span>
                  <span className="grid size-5 shrink-0 place-items-center rounded-full border border-[#956746] bg-white text-[#853b13]">{active && <Check aria-hidden="true" size={15} strokeWidth={3}/>}</span>
                </button>;
              })}
            </div>
              {collecting && <fieldset className="rounded-2xl bg-[#382113]/40 p-4">
                <legend className="font-bold text-[#ffe2ac]">自取付款方式</legend>
                {["取貨時付款", "先轉帳"].map(mode => <label key={mode} className="flex min-h-12 items-center gap-3">
                  <input type="radio" name="pickupPayment" checked={payment === mode} onChange={() => setPayment(mode)} />{mode}
                </label>)}
                <p className="text-sm leading-6">免運費。下單後請透過 LINE（@902evypk）告知訂購姓名，與我們確認時間和地點後再前往。{payment === "先轉帳" && "請等客服確認金額及帳號後再轉帳。"}</p>
              </fieldset>}
            </div>
            <div className="mt-6 space-y-4">
              <div id="contact-fields" className="space-y-3 rounded-2xl bg-[#fff8ed] p-3 text-[#382113]">
                <h3 className="text-lg font-bold">收件人資訊 <span className="text-sm text-[#853b13]">（必填）</span></h3>
                {[
                  ["recipient","收件人姓名","text","name","請填寫真實姓名"],
                  ["phone","手機號碼","tel","tel","例如 0912345678"],
                  ["email","Email","email","email","name@example.com"],
                ].map(([field,label,type,autoComplete,example]) => (
                  <label key={field} className="block font-bold">{label}
                    <input id={`checkout-${field}`} type={type} autoComplete={autoComplete} required placeholder={example}
                      aria-invalid={Boolean(checkoutErrors[field])} value={checkoutForm[field]} onChange={event => handleCheckoutForm(field,event.target.value)}
                      className="mt-1 block w-full rounded-xl border border-[#996d48] bg-white px-3 py-3 text-base font-normal placeholder:text-[#715844] aria-invalid:border-[#a12618]" />
                    {checkoutErrors[field] && <span role="alert" className="text-sm text-[#a12618]">{checkoutErrors[field]}</span>}
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <div className="space-y-4">
                {!collecting && !isStorePickup(pickupMethod) && (
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                    <p className="font-bold text-[#f3c178]">順豐收件地址</p>
                    <p className="mt-1 text-xs leading-6 text-[#fff1df]">順豐快遞貨到付款不需要門市，請填寫可收件地址。訂單會在 Google 表單資料中標示為順豐快遞貨到付款。</p>
                    <input id="checkout-deliveryAddress" type="text" required aria-invalid={Boolean(checkoutErrors.deliveryAddress)} placeholder="收件地址（必填）" value={checkoutForm.deliveryAddress} onChange={(event) => handleCheckoutForm("deliveryAddress", event.target.value)} className={`mt-4 w-full rounded-2xl border bg-white/10 px-4 py-3 text-white placeholder:text-[#e8d7bf] outline-none ${checkoutErrors.deliveryAddress ? "border-[#ffb4a8]" : "border-white/20"}`} />
                    {checkoutErrors.deliveryAddress && <p className="mt-2 text-sm font-bold text-[#ffcfca]">{checkoutErrors.deliveryAddress}</p>}
                  </div>
                )}
                {isStorePickup(pickupMethod) && <div id="store-picker" className="rounded-2xl bg-[#fff8ed] p-3 text-[#382113]">
                  <label htmlFor="checkout-storeSearch" className="flex items-center gap-2 font-bold"><MapPin size={20}/>{pickupMethod}門市</label>
                  <p className="my-2 text-sm text-[#60432c]">{storeDataStatus === "loading" ? "門市資料載入中…" : storeDataStatus === "ready" ? "搜尋後點選門市，自動帶入取貨地址。" : storeDataStatus === "empty" ? "請手動填寫門市名稱、店號與地址。" : "目前使用備用門市清單。"}</p>
                  <input type="search" placeholder="輸入店名、店號或地址" id="checkout-storeSearch" aria-invalid={Boolean(checkoutErrors.pickupStore)} value={storeKeyword} onChange={event => setStoreKeyword(event.target.value)} />
                  {storeKeyword.trim() && <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
                    {!filteredStores.length ? <p className="text-sm">查無門市，請試試其他店名、店號或路名。</p> : filteredStores.map(store => (
                      <button key={store.id} type="button" onClick={() => selectStore(store)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#ae8762] bg-white p-3 text-left hover:bg-[#ffebcc]">
                        <span><strong className="block">{store.name}｜{store.id}</strong><span className="text-sm text-[#60432c]">{store.address}</span></span>
                        <span className="shrink-0 rounded-full bg-[#85401a] px-3 py-2 text-sm font-bold text-white">選取</span>
                      </button>
                    ))}
                  </div>}
                  <label htmlFor="checkout-pickupStore" className="mb-2 mt-4 block text-sm font-bold">取貨門市（必填）</label>
                  <input id="checkout-pickupStore" type="text" required aria-invalid={Boolean(checkoutErrors.pickupStore)} placeholder="門市名稱／店號／地址" value={checkoutForm.pickupStore} onChange={event => handleCheckoutForm("pickupStore", event.target.value)} />
                  {checkoutErrors.pickupStore && <p role="alert" className="mt-2 text-sm font-bold text-[#a12618]">{checkoutErrors.pickupStore}</p>}
                </div>}
                <p className="text-xs leading-6 text-[#fff1df]">購物車與已填資料只會暫存在此裝置的瀏覽器中，送出訂單後會自動清除。</p>
                  <fieldset id="invoice" className="min-w-0 scroll-mt-8 space-y-2.5">
                    <legend className="mb-2 flex items-center gap-2 text-lg font-bold">統一發票<span className="rounded-full bg-[#ffe1b0] px-2 py-0.5 text-xs text-[#683515]">必選</span></legend>
                    <p className="text-sm text-[#fff1df]">收到訂單後，豆之楓會依您填寫的資料開立發票。</p>
                    {invoiceChoices.map(({key,icon:Icon,title,hint}) => (
                      <label key={key} className="block cursor-pointer">
                        <input type="radio" name="invoice" value={key} checked={invoice === key} className="peer sr-only"
                          onChange={() => setCheckoutForm(current => ({ ...current, invoiceType: key, carrierNumber: "", taxId: "", companyTitle: "" }))} />
                        <span className={`flex items-center gap-2.5 rounded-2xl border p-3 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#74340f] ${invoice === key ? "border-[#853b13] bg-[#853b13] text-white ring-2 ring-[#853b13]" : "border-[#ae8762] bg-white text-[#382113] hover:bg-[#ffebcc]"}`}>
                          <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${invoice === key ? "bg-white text-[#853b13]" : "bg-[#ffebce] text-[#853b13]"}`}><Icon aria-hidden="true" size={23}/></span>
                          <span className="flex-1"><span className="block font-bold">{title}</span><span className={`block text-xs leading-5 ${invoice === key ? "text-[#fff4dd]" : "text-[#65462d]"}`}>{hint}</span></span>
                          <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full ${invoice === key ? "bg-white text-[#853b13]" : "border-2 border-[#956746]"}`}>{invoice === key && <Check size={16} strokeWidth={3}/>}</span>
                        </span>
                      </label>
                    ))}
                    {invoice === "company" && <p className="text-sm text-[#ffe2ac]">請在送出訂單前核對 8 碼統一編號與公司抬頭。</p>}
                    {invoicePreview && <p className="text-xs text-[#ffe3bf]">試用版僅供預覽，不會送出訂單或開立發票。</p>}
                    {invoice === "mobile" && <CarrierInput value={checkoutForm.carrierNumber} onChange={code => handleCheckoutForm("carrierNumber", code)} />}
                    {checkoutErrors.invoice && invoiceError && <p id="invoice-error" role="alert" className="font-bold text-[#ffcfca]">{invoiceError}</p>}
                  </fieldset>
                {invoice === "company" && (
                <div className="grid gap-4 md:grid-cols-2"><input type="text" inputMode="numeric" placeholder="統一編號（8 碼）" id="checkout-taxId" aria-describedby="invoice-error" value={checkoutForm.taxId} onChange={(event) => handleCheckoutForm("taxId", event.target.value)} className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-[#e8d7bf] outline-none" /><input type="text" placeholder="公司抬頭" id="checkout-companyTitle" aria-describedby="invoice-error" value={checkoutForm.companyTitle} onChange={(event) => handleCheckoutForm("companyTitle", event.target.value)} className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-[#e8d7bf] outline-none" /></div>
                )}
                <input type="text" placeholder="偏好聯絡帳號（LINE／IG／FB，選填）" value={checkoutForm.socialAccount} onChange={(event) => handleCheckoutForm("socialAccount", event.target.value)} className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-[#e8d7bf] outline-none" />
                <textarea placeholder="訂單備註（選填）" value={checkoutForm.note} onChange={(event) => handleCheckoutForm("note", event.target.value)} rows={4} className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-[#e8d7bf] outline-none" />
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs leading-6 text-[#fff1df]">
                  <p className="font-bold text-[#f3c178]">個資與退換貨提醒</p>
                  <p className="mt-1">{storeLegalInfo.privacy}</p>
                  <p className="mt-2">{storeLegalInfo.returns}</p>
                </div>
              </div>
              <div className="mt-8 border-t border-white/20 pt-5">
                <p className="mb-3">已選購 {cartCount} 件商品</p>
                <PriceSummary {...totals} />
              </div>
            </div>
            {isCheckoutBelowMinimum && <p className="mt-4 rounded-2xl border border-[#ffcfca]/40 bg-[#ffcfca]/10 px-4 py-3 text-sm font-bold leading-6 text-[#ffcfca]">結帳最低消費為 {currency(minimumCheckoutTotal)}，目前還差 {currency(minimumCheckoutTotal - cartTotal)}。</p>}
            <button type="button" onClick={openOrderConfirm} disabled={checkoutDisabled} className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-4 font-bold transition ${checkoutDisabled ? "cursor-not-allowed bg-white/30 text-white/60" : "bg-white text-[#5a341d] hover:scale-[1.02]"}`}>立即下單</button>
            <a href={shopeeUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-white/25 px-6 py-4 font-bold text-white transition hover:bg-white/10">或改到蝦皮商城下單</a>
          </aside>
        </div>
      </section>

      {showOrderConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#fff8ec] p-6 text-[#2a1a10] shadow-2xl md:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#dccbb2] pb-5"><div><p className="text-sm font-bold tracking-[0.3em] text-[#8a603b]">{orderSubmitStatus === "success" ? "ORDER COMPLETE" : "ORDER CONFIRM"}</p><h2 className="mt-2 text-3xl font-bold">{orderSubmitStatus === "success" ? "訂購完成" : "請確認訂單內容"}</h2><p className="mt-2 text-sm leading-6 text-[#66513f]">{orderSubmitStatus === "success" ? "謝謝您的訂購，我們已收到您的咖啡訂單，接下來會用心為您準備每一份香氣。" : "確認商品、收件資料與取貨門市無誤後，再送出訂單。"}</p></div><button type="button" onClick={orderSubmitStatus === "success" ? closeOrderComplete : () => setShowOrderConfirm(false)} className="rounded-full bg-[#efe2cf] px-4 py-2 text-sm font-bold text-[#5a341d]">關閉</button></div>
            <div className="mt-6 space-y-4">{cart.map((item) => (<div key={item.cartId} className="rounded-2xl bg-[#f6efe4] p-4"><div className="flex justify-between gap-4"><div><p className="font-bold">{item.name}</p><p className="mt-1 text-sm text-[#66513f]">{item.packageLabel}</p><p className="mt-1 text-sm text-[#66513f]">{item.grindLabel}</p></div><div className="text-right"><p className="font-bold">{currency(item.price)} × {item.quantity}</p><p className="mt-1 text-sm text-[#8a603b]">{currency(item.price * item.quantity)}</p></div></div></div>))}</div>
            <div className="mt-6 grid gap-4 md:grid-cols-2"><div className="rounded-2xl border border-[#dccbb2] bg-white p-5"><p className="font-bold text-[#8a603b]">收件資料</p><div className="mt-3 space-y-2 text-sm leading-6 text-[#5c4531]"><p>收件人：{checkoutForm.recipient || "尚未填寫"}</p><p>手機：{checkoutForm.phone || "尚未填寫"}</p><p>Email：{checkoutForm.email || "尚未填寫"}</p><p>配送方式：{pickupMethod}</p>{collecting ? <p>付款方式：{payment}</p> : isStorePickup(pickupMethod) ? <p>取貨門市：{checkoutForm.pickupStore || "尚未選擇"}</p> : <p>收件地址：{checkoutForm.deliveryAddress || "尚未填寫"}</p>}<p className="mt-3 rounded-xl bg-[#f6efe4] px-3 py-2 text-xs font-bold text-[#8a603b]">{collecting ? "免運費，下單後請用 LINE 約定自取時間與地點。" : isStorePickup(pickupMethod) ? "超商取貨為貨到付款，取貨時再付款。" : "順豐快遞貨到付款，送達時再付款。"}</p></div></div><div className="rounded-2xl border border-[#dccbb2] bg-white p-5"><p className="font-bold text-[#8a603b]">發票與備註</p><div className="mt-3 space-y-2 text-sm leading-6 text-[#5c4531]"><p>發票方式：{invoiceLabels[invoice]} {checkoutForm.carrierNumber}</p>{invoice === "company" && <><p>統一編號：{checkoutForm.taxId || "無"}</p><p>公司抬頭：{checkoutForm.companyTitle || "無"}</p></>}<p>備註：{checkoutForm.note || "無"}</p><p>其他資訊：{checkoutForm.socialAccount || "無"}</p></div></div></div>
            <div className="mt-6 rounded-2xl bg-[#2a1a10] p-5 text-white"><PriceSummary {...totals} /></div>
            {orderSubmitStatus === "success" && <div className="mt-6 rounded-[2rem] border border-[#b8d8ba] bg-[#e8f5e9] p-6 text-center text-[#2e7d32]"><p className="text-2xl font-black">訂單已順利送出</p><p className="mt-3 text-sm font-bold leading-7">感謝您把今天的咖啡時光交給豆之楓企業社。訂單明細將寄到您的 Email，我們也會同步收到通知並盡快為您安排出貨。</p><p className="mt-3 text-sm leading-7 text-[#3d6b40]">願這份咖啡，在抵達您手中時，剛好成為生活裡最舒服的一段香氣。</p></div>}
            {orderSubmitStatus === "error" && <div className="mt-6 rounded-2xl bg-[#fff0f0] p-4 text-sm font-bold leading-7 text-[#9f2a2a]">訂單送出失敗，請稍後再試，或改用蝦皮商城下單。</div>}
            {orderSubmitStatus === "success" ? (
              <div className="mt-6 flex flex-col items-center gap-3">
                {collecting && <a href={contactLinks[0].url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#18763b] px-6 py-4 font-bold text-white">聯絡 LINE 約定自取時間與地點</a>}
                <button type="button" onClick={closeOrderComplete} className="inline-flex w-full max-w-sm items-center justify-center rounded-full bg-[#8a603b] px-6 py-4 font-bold text-white transition hover:scale-[1.02]">關閉視窗</button>
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" onClick={() => setShowOrderConfirm(false)} className="inline-flex flex-1 items-center justify-center rounded-full border border-[#8a603b]/30 px-6 py-4 font-bold text-[#5a341d]">返回修改</button><button type="button" onClick={submitOrder} disabled={invoicePreview || orderSubmitStatus === "submitting"} className={`inline-flex flex-1 items-center justify-center rounded-full px-6 py-4 font-bold text-white transition ${orderSubmitStatus === "submitting" ? "bg-[#8a603b]/60" : "bg-[#8a603b] hover:scale-[1.02]"}`}>{orderSubmitStatus === "submitting" ? "訂單送出中…" : invoicePreview ? "試用版不送出" : "確認送出訂單"}</button></div>
            )}
          </div>
        </div>
      )}

      <section id="store-info" className="bg-[#fff8ec] px-6 py-16">
        <div className="mx-auto max-w-7xl">
          {orchard && <Coffee className="mb-4 text-[#98592c]" size={36} strokeWidth={1.4} aria-hidden="true" />}
          <p className="text-sm font-bold tracking-[0.3em] text-[#8a603b]">SHOP INFO</p>
          <h2 className="mt-2 text-3xl font-bold text-[#2a1a10]">訂購與店家資訊</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-[#dccbb2] bg-white p-5 text-sm leading-7 text-[#5c4531]">
              <h3 className="font-bold text-[#8a603b]">商家與客服</h3>
              <p className="mt-2">負責廠商：{storeLegalInfo.businessName}</p>
              <p className="mt-1">{storeLegalInfo.customerService}</p>
              <div className="mt-4"><ContactLinks /></div>
            </article>
            <article className="rounded-2xl border border-[#dccbb2] bg-white p-5 text-sm leading-7 text-[#5c4531]">
              <h3 className="font-bold text-[#8a603b]">個資告知</h3>
              <p className="mt-2">{storeLegalInfo.privacy}</p>
            </article>
            <article className="rounded-2xl border border-[#dccbb2] bg-white p-5 text-sm leading-7 text-[#5c4531]">
              <h3 className="font-bold text-[#8a603b]">退換貨與取消訂單</h3>
              <p className="mt-2">{storeLegalInfo.returns}</p>
            </article>
            <article className="rounded-2xl border border-[#dccbb2] bg-white p-5 text-sm leading-7 text-[#5c4531]">
              <h3 className="font-bold text-[#8a603b]">配送與食品標示</h3>
              <p className="mt-2">{storeLegalInfo.shipping}</p>
              <p className="mt-2">{storeLegalInfo.foodNotice}</p>
            </article>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#dccbb2] px-6 py-10 text-center text-sm text-[#66513f]">
        {orchard && (
          <address className="mb-6 flex flex-col items-center gap-2 not-italic leading-6">
            <strong className="text-lg tracking-widest text-[#ffe0b6]">豆之楓企業社</strong>
            <p>統一編號：87489745</p>
            <p>商家地址：新北市新莊區民樂街20巷6號5樓</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="tel:0975539703" className="inline-flex min-h-11 items-center rounded-full border border-[#ffdfaf]/50 px-5 font-bold hover:bg-white/10">
                聯絡電話：0975539703
              </a>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("新北市新莊區民樂街20巷6號5樓")}`}
                target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#ffdfaf] px-5 font-bold hover:bg-white">
                <MapPin size={18} className="text-[#442919]" aria-hidden="true" />
                <span className="text-[#442919]">Google 地圖導航</span>
              </a>
            </div>
            <p className="text-xs">預約自取請於下單後透過 LINE 約定時間與地點。</p>
          </address>
        )}
        <p className="mt-3 leading-7">在那些還沒休息的夜晚，願你手中的咖啡，成為支撐生活的一點光。</p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-bold text-[#8a603b]">
          <a href="#store-info" className="hover:text-[#2a1a10]">個資告知</a>
          <a href="#store-info" className="hover:text-[#2a1a10]">退換貨說明</a>
          <a href="#store-info" className="hover:text-[#2a1a10]">配送付款</a>
        </div>
        <p className="mt-4 text-xs tracking-[0.25em] text-[#8a603b]">© 豆之楓企業社｜精品咖啡豆・咖啡器材・超商 貨運 專屬取貨方案</p>
      </footer>
    </main>
  );
}
