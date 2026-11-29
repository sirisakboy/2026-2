import { AppActionCommand, ChatMessage, ScreenRoute } from '../types';
import { getStoredProducts, updateProductPriceByName, saveProducts, getPriceSummaryForAi } from '../data/productPrices';

export interface MechanicResponse {
  text: string;
  actionCommand?: AppActionCommand;
}

export async function askMechanic(
  userPrompt: string,
  _history: ChatMessage[] = []
): Promise<MechanicResponse> {
  const q = userPrompt.toLowerCase().trim();
  const products = getStoredProducts();

  // 1. Direct price asking: "ปะยาง กี่บาท / เท่าไหร่"
  if (q.includes('ปะยาง')) {
    const product = products.find(p => p.name.includes('ปะยาง'));
    const retail = product?.retailPrice || 50;
    const installed = product?.installedPrice || 50;
    return {
      text: `บริการ **ปะยาง** (ปะสตรีม / ตัวหนอน) ราคาอยู่ที่ **${retail} บาท** ครับ (ค่าบริการพร้อมปะ ${installed} บาท) 🛠️`,
      actionCommand: { type: 'NAVIGATE', destination: 'product_price', label: 'ดูตารางราคา' }
    };
  }

  // 2. Direct price asking: "เปลี่ยนลูกปืนแผงคอ / ลูกปืนแผงคอ กี่บาท"
  if (q.includes('ลูกปืนแผงคอ') || q.includes('ถ้วยคอ') || q.includes('แผงคอ')) {
    const product = products.find(p => p.name.includes('ลูกปืนแผงคอ'));
    const retail = product?.retailPrice || 180;
    const installed = product?.installedPrice || 280;
    return {
      text: `ค่าบริการ **เปลี่ยนลูกปืนแผงคอ** (ชุดถ้วยคอ + ลูกปืนเต้าคอ):\n• ราคาเฉพาะอะไหล่: **${retail} บาท**\n• ราคาพร้อมถอดติดตั้งตั้งคอให้อย่างดี: **${installed} บาท** ครับ 🛵`,
      actionCommand: { type: 'NAVIGATE', destination: 'product_price', label: 'ดูรายการสินค้า' }
    };
  }

  // 3. Asking about Ball Bearing (ลูกปืน)
  const bearingMatch = q.match(/6[23]0[0-5]/);
  if (bearingMatch || q.includes('ลูกปืน')) {
    const code = bearingMatch ? bearingMatch[0] : '6201';
    const product = products.find(p => p.name.includes(code));
    const retail = product?.retailPrice || 50;
    const installed = product?.installedPrice || 150;
    return {
      text: `ลูกปืน Ball Bearing เบอร์ **${code}**:\n• ราคาขายปลีก: **${retail} บาท**/ตลับ\n• ค่าแรงพร้อมอัดเปลี่ยนลูกปืนล้อ: **${installed} บาท** (คิดราคาต่อคู่/ต่อครั้งครับ) ⚙️`,
      actionCommand: { type: 'NAVIGATE', destination: 'product_price', label: 'ดูตารางราคา' }
    };
  }

  // 4. Edit price command: e.g. "แก้ราคาปะยาง เป็น 60"
  if (q.includes('แก้ราคา') || q.includes('เปลี่ยนราคา') || q.includes('ปรับราคา')) {
    const priceNumMatch = q.match(/\d+/);
    if (priceNumMatch) {
      const priceNum = parseFloat(priceNumMatch[0]);
      const cleanKeyword = q.replace(/แก้ราคา|เปลี่ยนราคา|ปรับราคา|เป็น|บาท/g, '').trim();
      const matched = products.find(p => p.name.toLowerCase().includes(cleanKeyword) || cleanKeyword.includes(p.name.toLowerCase()));
      if (matched) {
        const ok = updateProductPriceByName(matched.name, priceNum);
        if (ok) {
          return {
            text: `ได้ทำการแก้ไขราคา **${matched.name}** เป็น **${priceNum} บาท** เรียบร้อยแล้วครับ! ✅`,
            actionCommand: {
              type: 'PRICE_UPDATED',
              label: 'แก้ไขราคาสำเร็จ',
              payload: { productName: matched.name, price: priceNum }
            }
          };
        }
      }
    }
  }

  // 5. Delete product command
  if (q.includes('ลบสินค้า') || q.includes('ลบรายการ')) {
    const targetName = q.replace(/ลบสินค้า|ลบรายการ/g, '').trim();
    if (targetName) {
      const matchedIndex = products.findIndex(p => p.name.toLowerCase().includes(targetName));
      if (matchedIndex >= 0) {
        const removed = products.splice(matchedIndex, 1)[0];
        saveProducts(products);
        return {
          text: `ได้ทำการลบรายการ **${removed.name}** ออกจากฐานข้อมูลสินค้าเรียบร้อยแล้วครับ 🗑️`,
          actionCommand: {
            type: 'PRICE_DELETED',
            label: 'ลบรายการสำเร็จ',
            payload: { productName: removed.name }
          }
        };
      }
    }
  }

  // 6. Radio Controls
  if (q.includes('เปิดเพลง') || q.includes('เปิดวิทยุ') || q.includes('ฟังวิทยุ') || q.includes('เล่นวิทยุ')) {
    return {
      text: 'เปิดวิทยุช่างออนไลน์เรียบร้อยครับ! กำลังเล่นคลื่นเพลงสบายๆ ระหว่างซ่อมรถครับผม 📻',
      actionCommand: { type: 'RADIO_CONTROL', label: 'เล่นวิทยุ', payload: { play: true } }
    };
  }

  if (q.includes('ปิดเพลง') || q.includes('ปิดวิทยุ') || q.includes('หยุดวิทยุ') || q.includes('หยุดเพลง')) {
    return {
      text: 'หยุดการเล่นวิทยุเรียบร้อยครับผม 🔇',
      actionCommand: { type: 'RADIO_CONTROL', label: 'หยุดวิทยุ', payload: { play: false } }
    };
  }

  if (q.includes('วิทยุ') || q.includes('คลื่น') || q.includes('สถานี')) {
    return {
      text: 'เปิดหน้าสถานีวิทยุช่าง FM สดให้แล้วครับ คุณสามารถสแกนคลื่นและฟังเพลงคลายเครียดตอนซ่อมรถได้เลยครับ 📻',
      actionCommand: { type: 'NAVIGATE', destination: 'radio_scanner', label: 'เปิดวิทยุ' }
    };
  }

  // 7. Navigation intents
  if (q.includes('ราคา') || q.includes('สินค้า') || q.includes('อะไหล่') || q.includes('ค่าแรง') || q.includes('ตารางราคา')) {
    return {
      text: 'เปิดหน้ารายการสินค้า อะไหล่ และตารางราคาช่างให้แล้วครับ! คุณสามารถค้นหา ดูราคาต้นทุน ขายปลีก พร้อมติดตั้ง หรือสั่งผมแก้ไขราคาได้ทันทีครับ 📋',
      actionCommand: { type: 'NAVIGATE', destination: 'product_price', label: 'เปิดตารางราคา' }
    };
  }

  if (q.includes('น้ำมันเครื่อง') || q.includes('ถ่ายน้ำมัน') || q.includes('เช็คไมล์') || q.includes('เตือน')) {
    return {
      text: 'เปิดระบบแจ้งเตือนการเปลี่ยนถ่ายน้ำมันเครื่อง & เซอร์วิสให้แล้วครับ! คุณสามารถเช็คเลขไมล์คงเหลือและรอบเปลี่ยนถัดไปได้ทันทีครับ 🛢️',
      actionCommand: { type: 'NAVIGATE', destination: 'service_reminder', label: 'แจ้งเตือนถ่ายน้ำมัน' }
    };
  }

  if (q.includes('คู่มือ') || q.includes('manual') || q.includes('wave') || q.includes('pcx') || q.includes('click')) {
    return {
      text: 'เปิดหน้าคลังคู่มือซ่อมบำรุงรถจักรยานยนต์ให้เรียบร้อยครับ! มีทั้งสเต็ปการผ่าเครื่อง ตั้งวาล์ว และไดอะแกรมละเอียดพร้อมซูมครับ 📖',
      actionCommand: { type: 'NAVIGATE', destination: 'manual_viewer', label: 'เปิดคู่มือซ่อม' }
    };
  }

  if (q.includes('คำนวณ') || q.includes('กำลังอัด') || q.includes('ความตึงโซ่') || q.includes('cc') || q.includes('ซีซี') || q.includes('นมหนู')) {
    return {
      text: 'เปิดเครื่องคิดเลขช่างให้แล้วครับ! สามารถคำนวณกำลังอัดเครื่องยนต์ (CR), ซีซีลูกสูบ, ความตึงโซ่ และสูตรจูนนมหนูคาร์บูได้ทันทีครับ 🧮',
      actionCommand: { type: 'NAVIGATE', destination: 'calculator', label: 'เปิดเครื่องคิดเลข' }
    };
  }

  if (q.includes('โค้ด') || q.includes('dtc') || q.includes('ไฟโชว์') || q.includes('ไฟเครื่อง') || q.includes('กระพริบ') || q.includes('สแกน')) {
    return {
      text: 'เปิดระบบกล้องสแกนรหัสข้อผิดพลาด DTC และตารางวิเคราะห์ไฟกระพริบ MIL ให้แล้วครับ พร้อมวิธีแก้ไขทีละจุด 📷',
      actionCommand: { type: 'NAVIGATE', destination: 'camera_scanner', label: 'สแกนรหัสโค้ด' }
    };
  }

  if (q.includes('ไดอะแกรม') || q.includes('motorindy') || q.includes('blow by') || q.includes('สายไฟ') || q.includes('cdi') || q.includes('แผ่นชาร์จ') || q.includes('พิน')) {
    return {
      text: 'เปิดคลังไดอะแกรมช่างและผังระบบไฟ MotorIndy (fb.com/motorindy) ให้แล้วครับ! มีทั้งผังไอแคร้ง Blow-by Gas, กล่อง CDI 5-6 พิน, และระบบไฟ ECU ครบครัน ⚡',
      actionCommand: { type: 'NAVIGATE', destination: 'pinout_library', label: 'เปิดไดอะแกรม' }
    };
  }

  if (q.includes('ทำสี') || q.includes('พ่นสี') || q.includes('2k') || q.includes('ผสมสี') || q.includes('แล็กเกอร์') || q.includes('เคลียร์')) {
    return {
      text: 'เปิดคู่มือการทำสีมอเตอร์ไซค์ 2K และเครื่องคำนวณอัตราส่วนผสมสีให้แล้วครับ! สูตร 4:1, 2:1 และคำแนะนำการพ่นรองพื้นเคลียร์โค้ทครบถ้วนครับ 🎨',
      actionCommand: { type: 'NAVIGATE', destination: 'paint_mixing', label: 'คู่มือผสมสี 2K' }
    };
  }

  if (q.includes('ทีวี') || q.includes('ดูทีวี') || q.includes('ถ่ายทอด') || q.includes('ข่าว')) {
    return {
      text: 'เปิดทีวีออนไลน์สำหรับเปิดดูในอู่ให้เรียบร้อยครับผม! 📺',
      actionCommand: { type: 'NAVIGATE', destination: 'online_tv', label: 'เปิดทีวีออนไลน์' }
    };
  }

  if (q.includes('หนัง') || q.includes('ดูหนัง') || q.includes('movie') || q.includes('ภาพยนตร์')) {
    return {
      text: 'เปิดหน้าหนังออนไลน์ Movie911HD ให้แล้วครับผม! 🎬',
      actionCommand: { type: 'NAVIGATE', destination: 'movie_online', label: 'เปิดหนังออนไลน์' }
    };
  }

  if (q.includes('sql') || q.includes('ฐานข้อมูล') || q.includes('คลาวด์') || q.includes('database')) {
    return {
      text: 'เปิดหน้าระบบจัดการฐานข้อมูล SQL Cloud Database (MySQL / PostgreSQL) ให้แล้วครับ! ☁️',
      actionCommand: { type: 'NAVIGATE', destination: 'cloud_sql', label: 'เปิด Cloud SQL' }
    };
  }

  // Default response
  return {
    text: 'สวัสดีครับ! ช่างบอย AI สายช่างประจำแอปยินดีให้บริการครับ 🔧\n\nคุณสามารถถามราคาสินค้า สเปกเครื่อง หรือสั่งการแอปได้โดยตรง เช่น:\n• "ปะยาง กี่บาท"\n• "เปลี่ยนลูกปืนแผงคอ กี่บาท"\n• "น้ำมันเครื่อง 4T ฮอนด้า 0.8L ขายเท่าไหร่"\n• "แก้ราคาปะยาง เป็น 60 บาท"\n• "เปิดวิทยุเพลง"\n• "เปิดคู่มือซ่อมบำรุง"',
    actionCommand: { type: 'NAVIGATE', destination: 'product_price', label: 'ดูตารางราคา' }
  };
}
