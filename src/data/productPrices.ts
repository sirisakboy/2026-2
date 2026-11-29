import { ProductPrice } from '../types';

export const INITIAL_PRODUCTS: ProductPrice[] = [
  // 1. น้ำมันเครื่อง
  { id: 1, category: 'น้ำมันเครื่อง', name: 'น้ำมันเครื่อง Honda 4T 0.8L 10W-30', costPrice: 95, retailPrice: 130, installedPrice: 150, note: 'เกรดมาตรฐานรถหัวฉีดทั่วไป' },
  { id: 2, category: 'น้ำมันเครื่อง', name: 'น้ำมันเครื่อง Castrol Power1 10W-40 0.8L', costPrice: 135, retailPrice: 170, installedPrice: 190, note: 'สูตรสังเคราะห์แท้ กึ่งสังเคราะห์พรีเมียม' },
  { id: 3, category: 'น้ำมันเครื่อง', name: 'น้ำมันเครื่อง Motul 3000 Plus 10W-40 0.8L', costPrice: 150, retailPrice: 190, installedPrice: 220, note: 'เกรดช่างโมดิฟาย ทนความร้อนสูง' },
  { id: 4, category: 'น้ำมันเครื่อง', name: 'น้ำมันเฟืองท้าย Honda Scooter 120ml', costPrice: 35, retailPrice: 50, installedPrice: 60, note: 'สำหรับออโตเมติกทุกรุ่น' },
  { id: 5, category: 'น้ำมันเครื่อง', name: 'น้ำมันโช้คอัพหน้า Motul Fork Oil 1L', costPrice: 280, retailPrice: 360, installedPrice: 450, note: 'พร้อมเซ็ตน้ำมันโช้คหน้า 2 ข้าง' },

  // 2. ระบบเบรก
  { id: 6, category: 'ระบบเบรก', name: 'ผ้าดิสเบรกหน้า Wave 110i / 125i (แท้)', costPrice: 140, retailPrice: 200, installedPrice: 250, note: 'ผ้าเบรกศูนย์ เบรกหนึบ ไม่กินจาน' },
  { id: 7, category: 'ระบบเบรก', name: 'ผ้าดรัมเบรกหลัง Wave / Dream (แท้)', costPrice: 110, retailPrice: 160, installedPrice: 200, note: 'รวมสปริงดรัมเบรก' },
  { id: 8, category: 'ระบบเบรก', name: 'ผ้าเบรกหน้า Click 125i / 150i (แท้)', costPrice: 160, retailPrice: 220, installedPrice: 280, note: 'รุ่นคอมบายเบรก' },
  { id: 9, category: 'ระบบเบรก', name: 'น้ำมันเบรก DOT4 ATE 0.5L', costPrice: 120, retailPrice: 160, installedPrice: 200, note: 'ไล่น้ำมันเบรกหน้า-หลัง' },
  { id: 10, category: 'ระบบเบรก', name: 'ปั๊มเบรกบนฐานกลม Wave / Sonic', costPrice: 220, retailPrice: 320, installedPrice: 400, note: 'งานเทียบเกรด 10A' },

  // 3. ระบบส่งกำลัง / สเตอร์ / โซ่ / สายพาน
  { id: 11, category: 'ระบบส่งกำลัง', name: 'ชุดโซ่สเตอร์ DID 428D Wave 110i (14-36T)', costPrice: 320, retailPrice: 420, installedPrice: 500, note: 'ชุดยอดนิยม ทนทาน วิ่งลื่น' },
  { id: 12, category: 'ระบบส่งกำลัง', name: 'ชุดโซ่สเตอร์ พระอาทิตย์ Jomthai 428-106L', costPrice: 350, retailPrice: 460, installedPrice: 550, note: 'เหล็กคาร์บอนสูง ชุบแข็ง' },
  { id: 13, category: 'ระบบส่งกำลัง', name: 'สายพานขับ Click 125i (Bando แท้)', costPrice: 280, retailPrice: 380, installedPrice: 450, note: 'ระยะเปลี่ยน 20,000 กม.' },
  { id: 14, category: 'ระบบส่งกำลัง', name: 'เม็ดตุ้มถ่วงน้ำหนัก Click 125i / PCX (ชุด 6 เม็ด)', costPrice: 120, retailPrice: 180, installedPrice: 240, note: 'น้ำหนักเดิมศูนย์ 15 กรัม' },
  { id: 15, category: 'ระบบส่งกำลัง', name: 'ผ้าคลัตช์ก้อนชุด 3 ก้อน Click / PCX', costPrice: 380, retailPrice: 520, installedPrice: 650, note: 'แก้อาการออกตัวสั่น' },

  // 4. ระบบไฟ / หัวเทียน / แบตเตอรี่
  { id: 16, category: 'ระบบไฟ', name: 'หัวเทียน NGK CPR6EA-9 (Wave 110i แท้)', costPrice: 75, retailPrice: 110, installedPrice: 130, note: 'หัวเทียนนิเกิลมาตรฐาน' },
  { id: 17, category: 'ระบบไฟ', name: 'หัวเทียน NGK Iridium CPR7EAIX-9', costPrice: 290, retailPrice: 380, installedPrice: 420, note: 'จุดระเบิดคม รถอัตราเร่งดีขึ้น' },
  { id: 18, category: 'ระบบไฟ', name: 'แบตเตอรี่แห้ง FB 12V 5Ah (FTZ5S)', costPrice: 390, retailPrice: 520, installedPrice: 580, note: 'ใส่ Wave, Click, Scoopy-i' },
  { id: 19, category: 'ระบบไฟ', name: 'แบตเตอรี่แห้ง Yuasa 12V 5Ah (YTZ5S)', costPrice: 440, retailPrice: 590, installedPrice: 650, note: 'แบรนด์ติดรถมาตรฐานญี่ปุ่น' },
  { id: 20, category: 'ระบบไฟ', name: 'หลอดไฟหน้า Osram LED T19 แสงขาว', costPrice: 150, retailPrice: 220, installedPrice: 260, note: 'ประหยัดไฟ สว่าง ไม่แยงตา' },

  // 5. ยาง & ล้อ & ค่าแรงบริการ
  { id: 21, category: 'ยางและช่วงล่าง', name: 'ยางนอกหน้า Deestone 70/90-17 D977', costPrice: 260, retailPrice: 340, installedPrice: 400, note: 'ยางลายยอดนิยม รีดน้ำดี' },
  { id: 22, category: 'ยางและช่วงล่าง', name: 'ยางใน Camel 2.25/2.50-17', costPrice: 65, retailPrice: 100, installedPrice: 130, note: 'ยางธรรมชาติ ยืดหยุ่นดี' },
  { id: 23, category: 'ยางและช่วงล่าง', name: 'ปะยางสตรีมร้อน / ปะแทงไหม (ต่อแผล)', costPrice: 15, retailPrice: 50, installedPrice: 60, note: 'บริการด่วน 10 นาที' },
  { id: 24, category: 'ยางและช่วงล่าง', name: 'ลูกปืนแผงคอชุดบน-ล่าง Wave ทุกรุ่น', costPrice: 160, retailPrice: 240, installedPrice: 380, note: 'รวมค่าแรงอัดลูกปืนและตั้งคอ' },
  { id: 25, category: 'ยางและช่วงล่าง', name: 'ลูกปืนล้อ 6301 2RS (KOYO แท้ญี่ปุ่น)', costPrice: 45, retailPrice: 75, installedPrice: 120, note: 'ฝายางกันน้ำ ซ้าย-ขวา' }
];

const STORAGE_KEY = 'motorboy_product_prices_v1';

export function getStoredProducts(): ProductPrice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return INITIAL_PRODUCTS;
}

export function saveProducts(products: ProductPrice[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (e) {}
}

export function updateProductPriceByName(name: string, newPrice: number): boolean {
  const products = getStoredProducts();
  const match = products.find(p => p.name.toLowerCase().includes(name.toLowerCase()));
  if (match) {
    match.retailPrice = newPrice;
    match.installedPrice = Math.round(newPrice * 1.25);
    match.lastUpdated = new Date().toISOString();
    saveProducts(products);
    return true;
  }
  return false;
}

export function getPriceSummaryForAi(): string {
  const products = getStoredProducts();
  return products.map(p => `- ${p.name} (${p.category}): ราคาอะไหล่ ${p.retailPrice} บ., รวมค่าแรงติดตั้ง ${p.installedPrice} บ. (${p.note || ''})`).join('\n');
}
