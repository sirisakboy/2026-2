import { TechnicalDiagramItem } from '../types';

export const TECHNICAL_DIAGRAMS: TechnicalDiagramItem[] = [
  // MotorIndy Special Highlights
  {
    id: 'motorindy_blowby',
    title: 'ไดอะแกรมแรงดันสะสม Blow-by Gas & ระบบระบายไอแคร้ง (MotorIndy)',
    category: 'MotorIndy ไดอะแกรม',
    description: 'หลักการทำงานและทิศทางการไหลเวียนของแรงดันสะสมใต้ลูกสูบ ระบบท่อไอแคร้งสู่หม้อกรองอากาศเพื่อลดแรงต้านข้อเหวี่ยงและระบายความร้อนแคร้งเครื่องยนต์',
    imageUrl: '/diagrams/motorindy_blowby_diagram_1788612106836.jpg',
    downloadName: 'motorindy_blowby_diagram.jpg',
    tags: ['MotorIndy', 'เครื่องยนต์', 'แรงดันแคร้ง', 'Blow-by', 'ฝาสูบ'],
    details: [
      { pinNumber: 1, wireColor: 'ท่อแรงดัน', functionTh: 'ท่อระบายไอน้ำมันเครื่องจากฝาครอบวาล์ว' },
      { pinNumber: 2, wireColor: 'วันเวย์วาล์ว', functionTh: 'วาล์วกักแรงดันทางเดียว ป้องกันอากาศย้อนกลับ' },
      { pinNumber: 3, wireColor: 'กล่องดักไอ', functionTh: 'ถังพักดักไอน้ำมันเครื่องแยกหยดน้ำมัน' }
    ]
  },
  {
    id: 'motorindy_ecu_wiring',
    title: 'ไดอะแกรมระบบสายไฟกล่อง ECU & เซ็นเซอร์หัวฉีด (MotorIndy)',
    category: 'MotorIndy ไดอะแกรม',
    description: 'แผนผังวงจรเชื่อมต่อเซ็นเซอร์หลัก: CKP, TPS, MAP, IAT, ECT, หัวฉีด, คอยล์จุดระเบิด และปั๊มน้ำมันเชื้อเพลิง สำหรับรถมอเตอร์ไซค์ระบบหัวฉีด PGM-FI',
    imageUrl: '/diagrams/motorindy_ecu_wiring_1788612122251.jpg',
    downloadName: 'motorindy_ecu_wiring.jpg',
    tags: ['ECU Pinout', 'PGM-FI', 'เซ็นเซอร์', 'สายไฟ', 'หัวฉีด'],
    details: [
      { pinNumber: 1, wireColor: 'ดำ/น้ำเงิน', functionTh: 'ไฟเลี้ยงกล่อง ECU +12V ผ่านสวิตช์กุญแจ' },
      { pinNumber: 2, wireColor: 'เขียว', functionTh: 'กราวด์หลักเครื่องยนต์ (Main Ground)' },
      { pinNumber: 3, wireColor: 'ชมพู/ขาว', functionTh: 'สัญญาณควบคุมหัวฉีดสูบ 1 (กราวด์สวิตช์)' },
      { pinNumber: 4, wireColor: 'เหลือง/น้ำเงิน', functionTh: 'สัญญาณพัลเซอร์คอยล์ CKP+' }
    ]
  },
  {
    id: 'motorindy_ignition_cdi',
    title: 'วงจรระบบจุดระเบิด CDI AC และ DC (MotorIndy Ignition Diagram)',
    category: 'MotorIndy ไดอะแกรม',
    description: 'เปรียบเทียบหลักการทำงานระบบไฟ AC CDI (ไฟชาร์จจากจานไฟขดสตาร์ท) กับ DC CDI (ไฟเลี้ยงจากแบตเตอรี่ 12V ตรง) ทิศทางกระแสและการจุดประกายไฟหัวเทียน',
    imageUrl: '/diagrams/motorindy_ignition_cdi_1788612138206.jpg',
    downloadName: 'motorindy_ignition_cdi.jpg',
    tags: ['CDI', 'ระบบจุดระเบิด', 'AC vs DC', 'คอยล์ใต้ถัง', 'พัลเซอร์'],
    details: [
      { pinNumber: 1, wireColor: 'ดำ/แดง', functionTh: 'ไฟชาร์จจากมัดข้าวต้ม (Exciter Coil ~50-80V AC)' },
      { pinNumber: 2, wireColor: 'น้ำเงิน/เหลือง', functionTh: 'สัญญาณจังหวะจุดระเบิดจากพัลเซอร์คอยล์' },
      { pinNumber: 3, wireColor: 'ดำ/เหลือง', functionTh: 'ไฟแรงสูงส่งต่อไปยังคอยล์ใต้ถัง (Primary)' },
      { pinNumber: 4, wireColor: 'เขียว', functionTh: 'สายดินตัวถัง (Ground)' }
    ]
  },
  {
    id: 'cdi_5pin_ac',
    title: 'CDI 5 ขา AC (รถสตาร์ทเท้าทั่วไป Wave 100 / Dream / Smash)',
    category: 'CDI Pinout',
    description: 'ตำแหน่งขาและรหัสสีสายไฟกล่องไฟ AC 5 ขา ใช้ไฟจากมัดสตาร์ทโดยตรง สตาร์ทติดได้แม้ไม่มีแบตเตอรี่',
    imageUrl: '/diagrams/cdi_5pin_ac_1786046574754.jpg',
    downloadName: 'cdi_5pin_ac.jpg',
    tags: ['5 Pin', 'AC CDI', 'Wave 100', 'Dream', 'กล่องเดิม'],
    details: [
      { pinNumber: 1, wireColor: 'ดำ/เหลือง', functionTh: 'ไปคอยล์จุดระเบิดใต้ถัง' },
      { pinNumber: 2, wireColor: 'น้ำเงิน/เหลือง', functionTh: 'สัญญาณพัลเซอร์คอยล์ (+)' },
      { pinNumber: 3, wireColor: 'ดำ/ขาว', functionTh: 'สายดับเครื่องยนต์ (ต่อลงกราวด์เมื่อปิดกุญแจ)' },
      { pinNumber: 4, wireColor: 'เขียว', functionTh: 'กราวด์ (ต่อลงโครงรถ)' },
      { pinNumber: 5, wireColor: 'ดำ/แดง', functionTh: 'ไฟมัดข้าวต้มจ่ายไฟเข้ากล่อง' }
    ]
  },
  {
    id: 'cdi_6pin_dc',
    title: 'CDI 6 ขา DC (Wave 125R / Sonic / Raider / กล่องส้มแต่ง)',
    category: 'CDI Pinout',
    description: 'ขาและฟังก์ชันกล่องจุดระเบิดระบบ DC ไฟนิ่ง เสถียรในรอบสูง อาศัยไฟ 12V เลี้ยงกล่องจากแบตเตอรี่',
    imageUrl: '/diagrams/cdi_6pin_dc_1786046562280.jpg',
    downloadName: 'cdi_6pin_dc.jpg',
    tags: ['6 Pin', 'DC CDI', 'Wave 125R', 'Sonic', 'กล่องส้ม'],
    details: [
      { pinNumber: 1, wireColor: 'ดำ/เหลือง', functionTh: 'สัญญาณไฟขับคอยล์จุดระเบิด' },
      { pinNumber: 2, wireColor: 'ดำ/แดง หรือ ดำ', functionTh: 'ไฟเลี้ยงกล่อง +12V DC หลังสวิตช์กุญแจ' },
      { pinNumber: 3, wireColor: 'น้ำเงิน/เหลือง', functionTh: 'สัญญาณพัลเซอร์คอยล์ (+)' },
      { pinNumber: 4, wireColor: 'เขียว/ขาว', functionTh: 'สัญญาณพัลเซอร์คอยล์ (-)' },
      { pinNumber: 5, wireColor: 'เขียว', functionTh: 'กราวด์หลักกล่อง' }
    ]
  },
  {
    id: 'regulator_4wire',
    title: 'แผ่นชาร์จไฟ 4 สาย (Regulator / Rectifier 4-Wire)',
    category: 'แผ่นชาร์จไฟ',
    description: 'ตัวควบคุมและแปลงแรงดันไฟ AC จากมัดไฟล้อแม่เหล็กเป็นไฟกระแสตรง DC 12V ชาร์จลงแบตเตอรี่และคุมไฟหน้า',
    imageUrl: '/diagrams/regulator_4wire_1786046591955.jpg',
    downloadName: 'regulator_4wire.jpg',
    tags: ['แผ่นชาร์จ', '4 สาย', 'ไฟชาร์จ', 'Wave', 'Rectifier'],
    details: [
      { pinNumber: 1, wireColor: 'ขาว', functionTh: 'ไฟชาร์จ AC เข้าจากมัดไฟเพื่อแปลงเป็น DC' },
      { pinNumber: 2, wireColor: 'เหลือง', functionTh: 'ไฟแสงสว่าง AC คุมแรงดันไฟหน้าไม่ให้หลอดขาด' },
      { pinNumber: 3, wireColor: 'แดง', functionTh: 'ไฟ DC ชาร์จออก +14V ไปยังขั้วบวกแบตเตอรี่' },
      { pinNumber: 4, wireColor: 'เขียว', functionTh: 'กราวด์ต่อลงโครงรถ (Ground)' }
    ]
  },
  {
    id: 'regulator_5wire_honda',
    title: 'แผ่นชาร์จไฟ 5 สาย Honda (Regulator 5-Wire with Sensor Wire)',
    category: 'แผ่นชาร์จไฟ',
    description: 'แผ่นชาร์จ 5 สายที่มีสายไฟตรวจจับแรงดันแบตเตอรี่ (Sensing Wire) เพื่อการชาร์จที่แม่นยำ ป้องกันแบตเตอรี่บวมหรือไฟเกิน',
    imageUrl: '/diagrams/regulator_5wire_honda_1786046604058.jpg',
    downloadName: 'regulator_5wire_honda.jpg',
    tags: ['แผ่นชาร์จ', '5 สาย', 'Honda CBR', 'Phantom', 'ไฟเกิน'],
    details: [
      { pinNumber: 1, wireColor: 'ขาว', functionTh: 'ไฟชาร์จ AC สลับ 1' },
      { pinNumber: 2, wireColor: 'เหลือง', functionTh: 'ไฟชาร์จ AC สลับ 2' },
      { pinNumber: 3, wireColor: 'แดง', functionTh: 'ไฟออกชาร์จ +12V แบตเตอรี่' },
      { pinNumber: 4, wireColor: 'ดำ', functionTh: 'สายตรวจจับแรงดันไฟกุญแจ (Voltage Sensing)' },
      { pinNumber: 5, wireColor: 'เขียว', functionTh: 'กราวด์ (Ground)' }
    ]
  }
];
