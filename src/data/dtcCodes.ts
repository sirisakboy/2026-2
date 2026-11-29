import { DtcCode } from '../types';

export const DTC_CODES_DATABASE: DtcCode[] = [
  {
    code: 'P0107',
    description: 'วงจรเซ็นเซอร์แรงดันอากาศ MAP ต่ำ (Manifold Absolute Pressure Low)',
    severity: 'High',
    category: 'ระบบไอดีและเซ็นเซอร์',
    commonCauses: ['สายไฟ MAP sensor ขาดหรือช็อตลงกราวด์', 'ขั้วต่อหลวมหรือขึ้นขี้เกลือ', 'ตัวเซ็นเซอร์ MAP เสีย'],
    solution: 'ตรวจวัดแรงดันไฟ 5V ที่ขั้วต่อ และวัดค่าความต้านทานเซ็นเซอร์ หากผิดปกติให้เปลี่ยนเซ็นเซอร์'
  },
  {
    code: 'P0108',
    description: 'วงจรเซ็นเซอร์แรงดันอากาศ MAP สูง (Manifold Absolute Pressure High)',
    severity: 'High',
    category: 'ระบบไอดีและเซ็นเซอร์',
    commonCauses: ['ท่อสุญญากาศไอดีรั่วหรือหลุด', 'สายไฟสัญญาณช็อตเข้าไฟเลี้ยง 5V', 'เซ็นเซอร์ MAP ชำรุด'],
    solution: 'ตรวจสอบท่อไอดีหารอยแตกรั่ว เช็คแรงดันไฟเลี้ยงและสัญญาณด้วยมัลติมิเตอร์'
  },
  {
    code: 'P0112',
    description: 'วงจรเซ็นเซอร์อุณหภูมิไอดี IAT ต่ำ (Intake Air Temp Low Input / High Temp)',
    severity: 'Normal',
    category: 'ระบบไอดีและเซ็นเซอร์',
    commonCauses: ['สายสัญญาณ IAT ช็อตลงกราวด์', 'ตัวเซ็นเซอร์ IAT ช็อตภายใน'],
    solution: 'วัดค่าโอห์มของเซ็นเซอร์อุณหภูมิไอดีเทียบตารางอุณหภูมิ หากช็อตให้เปลี่ยนใหม่'
  },
  {
    code: 'P0113',
    description: 'วงจรเซ็นเซอร์อุณหภูมิไอดี IAT สูง (Intake Air Temp Open Circuit)',
    severity: 'Normal',
    category: 'ระบบไอดีและเซ็นเซอร์',
    commonCauses: ['ปลั๊กเซ็นเซอร์ IAT หลุดหรือหลวม', 'สายไฟขาดใน', 'เซ็นเซอร์ขาดวงจร'],
    solution: 'เสียบปลั๊กให้แน่น ตรวจเช็คสายไฟสัญญาณและขั้วดินของ ECU'
  },
  {
    code: 'P0117',
    description: 'วงจรเซ็นเซอร์อุณหภูมิน้ำหล่อเย็น/น้ำมันเครื่อง ECT/EOT ต่ำ (ECT Low Input)',
    severity: 'High',
    category: 'ระบบระบายความร้อน & เครื่องยนต์',
    commonCauses: ['สายสัญญาณ ECT ช็อตลงกราวด์', 'เซ็นเซอร์ ECT ชำรุด', 'เครื่องยนต์ร้อนจัดผิดปกติ'],
    solution: 'ตรวจสอบสายไฟเซ็นเซอร์ ECT และเช็คน้ำหล่อเย็นในหม้อน้ำและพัดลมระบายความร้อน'
  },
  {
    code: 'P0118',
    description: 'วงจรเซ็นเซอร์อุณหภูมิน้ำหล่อเย็น/น้ำมันเครื่อง ECT/EOT สูง (ECT Open Circuit)',
    severity: 'High',
    category: 'ระบบระบายความร้อน & เครื่องยนต์',
    commonCauses: ['ปลั๊ก ECT หลุด', 'สายไฟขาด', 'เซ็นเซอร์ ECT ขาดวงจร'],
    solution: 'เสียบปลั๊กเซ็นเซอร์ให้สนิท หรือเปลี่ยนตัววัดอุณหภูมิ ECT'
  },
  {
    code: 'P0122',
    description: 'วงจรเซ็นเซอร์ตำแหน่งลิ้นเร่ง TPS ต่ำ (Throttle Position Low)',
    severity: 'Critical',
    category: 'ระบบลิ้นเร่ง & คันเร่งไฟฟ้า',
    commonCauses: ['สายสัญญาณ TPS ขาดหรือช็อตลงกราวด์', 'ตัวเรือนลิ้นเร่งหลวม', 'เซ็นเซอร์ TPS สึกหรอ'],
    solution: 'วัดแรงดันไฟขาออก TPS ปิดคันเร่งควรได้ ~0.5V บิดสุด ~4.2V หากไม่ได้ให้ตั้งหรือเปลี่ยนเซ็นเซอร์'
  },
  {
    code: 'P0123',
    description: 'วงจรเซ็นเซอร์ตำแหน่งลิ้นเร่ง TPS สูง (Throttle Position High)',
    severity: 'Critical',
    category: 'ระบบลิ้นเร่ง & คันเร่งไฟฟ้า',
    commonCauses: ['สายไฟ TPS ช็อตเข้าไฟ 5V', 'สายดินเซ็นเซอร์ขาด', 'เซ็นเซอร์ชำรุด'],
    solution: 'ตรวจเช็คสายกราวด์ของชุดเซ็นเซอร์และรีเซ็ตค่า TPS ด้วยเครื่องสแกน OBD'
  },
  {
    code: 'P0131',
    description: 'เซ็นเซอร์ออกซิเจน O2 ตรวจพบส่วนผสมบางเกินไป หรือแรงดันต่ำ (O2 Sensor Low)',
    severity: 'Normal',
    category: 'ระบบไอเสีย & ควบคุมมลพิษ',
    commonCauses: ['ท่อไอเสียรั่วก่อนถึงตัวเซ็นเซอร์', 'หัวฉีดตัน จ่ายน้ำมันบาง', 'แรงดันปั๊มติ๊กตก', 'O2 sensor เสีย'],
    solution: 'วัดแรงดันน้ำมันเบนซิน (~3.0 bar) ทำความสะอาดหัวฉีด และเช็ครอยรั่วคอท่อไอเสีย'
  },
  {
    code: 'P0132',
    description: 'เซ็นเซอร์ออกซิเจน O2 ตรวจพบส่วนผสมหนาเกินไป หรือแรงดันสูง (O2 Sensor High)',
    severity: 'Normal',
    category: 'ระบบไอเสีย & ควบคุมมลพิษ',
    commonCauses: ['หัวฉีดรั่วหรือหยด', 'กรองอากาศตัน', 'สายไฟ O2 ช็อต'],
    solution: 'เปลี่ยนไส้กรองอากาศ ตรวจสอบการฉีดละอองของหัวฉีด'
  },
  {
    code: 'P0219',
    description: 'สภาวะรอบเครื่องยนต์สูงเกินพิกัด (Engine Overspeed Condition)',
    severity: 'Critical',
    category: 'ความปลอดภัยเครื่องยนต์',
    commonCauses: ['เบิ้ลเครื่องเกียร์ว่างเกินรอบตัด', 'เชนจ์เกียร์ต่ำที่ความเร็วสูงมาก'],
    solution: 'ตรวจสอบความเสียหายของชุดวาล์ว โซ่ราวลิ้น และกระเดื่องวาล์ว ลบโค้ดและทดสอบขับขี่'
  },
  {
    code: 'P0335',
    description: 'วงจรเซ็นเซอร์ตำแหน่งเพลาข้อเหวี่ยง CKP ผิดปกติ (Crankshaft Position Sensor)',
    severity: 'Critical',
    category: 'ระบบจุดระเบิด & จังหวะเครื่องยนต์',
    commonCauses: ['ปลั๊ก CKP หลวม', 'แถบแม่เหล็กที่จานไฟสกปรกหรือมีเศษเหล็กเกาะ', 'ขดลวดพัลเซอร์ขาด'],
    solution: 'ทำความสะอาดจานไฟและเซ็นเซอร์พัลเซอร์ วัดค่าความต้านทานขดลวด (~100-300 โอห์ม)'
  },
  {
    code: 'P0351',
    description: 'วงจรคอยล์จุดระเบิดหลักผิดปกติ (Ignition Coil Primary Circuit)',
    severity: 'Critical',
    category: 'ระบบจุดระเบิด',
    commonCauses: ['สายคอยล์หัวเทียนหลวม', 'คอยล์จุดระเบิดรั่วหรือขาด', 'ทรานซิสเตอร์ขับคอยล์ใน ECU เสีย'],
    solution: 'ตรวจสอบขั้วสายไฟคอยล์จุดระเบิด วัดค่าความต้านทานขดลวดปฐมภูมิและทุติยภูมิ'
  },
  {
    code: 'P0500',
    description: 'เซ็นเซอร์ความเร็วรถยนต์ขัดข้อง (Vehicle Speed Sensor Malfunction)',
    severity: 'Normal',
    category: 'ระบบเรือนไมล์ & ความเร็ว',
    commonCauses: ['สายเซ็นเซอร์ความเร็วที่ล้อหรือสเตอร์หน้าขาด', 'เฟืองไมล์รูด', 'ปลั๊กหลวม'],
    solution: 'ตรวจดูปลั๊กเซ็นเซอร์ความเร็วที่ชุดเกียร์หรือดุมล้อ หมุนล้อและวัดสัญญาณพัลส์'
  }
];

export function findDtcCode(query: string): DtcCode | undefined {
  const clean = query.trim().toUpperCase();
  return DTC_CODES_DATABASE.find(d => d.code === clean);
}

export function searchDtcCodes(query: string): DtcCode[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return DTC_CODES_DATABASE;
  return DTC_CODES_DATABASE.filter(d =>
    d.code.toLowerCase().includes(clean) ||
    d.description.toLowerCase().includes(clean) ||
    (d.category && d.category.toLowerCase().includes(clean))
  );
}
